const Access = require("../models/Access");

const { paramsSchema } = require("../schema/paramsSchema");
const { createAccessSchema } = require("../schema/modelSchema");

const paginateData = require("../utils/paginate");

exports.getAllAccess = async (req, res) => {
  try {
    const { value, error } = paramsSchema.validate(req.query);
    if (error)
      return res.status(400).json({ message: error.details[0].message });

    let filter = {};
    if (value.status === "active") {
      filter.deleted_at = null;
    } else {
      filter.deleted_at = { $ne: null };
    }

    if (value.search) {
      filter.name = new RegExp(value.search, "i");
    }

    const result = await paginateData(Access, filter, value, "", "-__v", {
      createdAt: -1,
    });
    if (result?.data?.length === 0) {
      return res.status(404).json({ message: "No access found" });
    }
    res.json({
      message: "Access retrieved successfully",
      result,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createAccess = async (req, res) => {
  try {
    const { value, error } = createAccessSchema.validate(req.body);
    if (error)
      return res.status(400).json({ message: error.details[0].message });

    const existing = await Access.findOne({ name: value.name });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Access with this name already exists" });
    }

    const newAccess = new Access({
      name: value.name,
      permission: value.permission,
    });

    await newAccess.save();

    res.status(201).json({
      message: "Access created successfully",
      data: newAccess,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateAccess = async (req, res) => {
  const { id } = req.params;
  const { name, permission } = req.body;

  try {
    const updateAccess = await Access.findByIdAndUpdate(
      id,
      { name, permission },
      { new: true, runValidators: true }
    );
    if (!updateAccess) {
      return res.status(404).json({ message: "Access not found" });
    }

    return res.status(200).json({
      message: "Access updated successfully",
      result: updateAccess,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.archive = async (req, res) => {
  const { id } = req.params;

  try {
    const access = await Access.findById(id);
    if (!access) {
      return res.status(404).json({ message: "Access not found" });
    }

    if (!access.deleted_at) {
      access.deleted_at = new Date();
      await access.save();
      return res.json({
        message: "Access archived successfully",
      });
    } else {
      access.deleted_at = null;
      await access.save();
      return res.json({ message: "Access restored successfully" });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
