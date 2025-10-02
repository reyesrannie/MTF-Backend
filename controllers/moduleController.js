const Module = require("../models/Module");
const Subject = require("../models/Subject");
const { createModuleSchema } = require("../schema/modelSchema");

const { paramsSchema } = require("../schema/paramsSchema");

const paginateData = require("../utils/paginate");

exports.getAllModule = async (req, res) => {
  try {
    const { value, error } = paramsSchema.validate(req.query);
    if (error) return res.status(400).json({ error: error.details[0].message });

    let filter = {};

    if (value.status === "active") {
      filter.deleted_at = null;
    } else {
      filter.deleted_at = { $ne: null };
    }

    if (value.search) {
      filter.$or = [
        { name: new RegExp(value.search, "i") },
        { title: new RegExp(value.search, "i") },
      ];
    }

    if (value.subject) {
      filter.subject = value.subject;
    }

    const result = await paginateData(
      Module,
      filter,
      value,
      "subject",
      "-__v",
      {
        name: 1,
      }
    );

    if (result?.data?.length === 0) {
      return res.status(404).json({ message: "No Module found" });
    }

    res.json({
      message: "Module retrieved successfully",
      result,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createModule = async (req, res) => {
  try {
    const { value, error } = createModuleSchema.validate(req.body);
    if (error)
      return res.status(400).json({ message: error.details[0].message });

    const subjectExists = await Subject.findById(value.subject);
    if (!subjectExists)
      return res.status(400).json({ message: "Subject not found" });

    const existing = await Module.findOne({
      subject: value.subject,
      $or: [{ name: value.name }, { title: value.title }],
    });
    if (existing)
      return res.status(400).json({
        message:
          existing.name === value.name
            ? "Name already exists for this subject"
            : "Title already exists for this subject",
      });

    const newModule = await Module.create(value);

    res
      .status(201)
      .json({ message: "Module created successfully", data: newModule });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateModule = async (req, res) => {
  const { id } = req.params;
  const { name, title } = req.body;

  try {
    const updateModule = await Module.findByIdAndUpdate(
      id,
      { name, title },
      { new: true, runValidators: true }
    );
    if (!updateModule) {
      return res.status(404).json({ message: "Module not found" });
    }

    return res.status(200).json({
      message: "Module updated successfully",
      result: updateModule,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
