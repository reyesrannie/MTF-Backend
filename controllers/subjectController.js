const Subject = require("../models/Subject");

const { createSubjectSchema } = require("../schema/modelSchema");
const { paramsSchema } = require("../schema/paramsSchema");

const paginateData = require("../utils/paginate");

exports.getAllSubject = async (req, res) => {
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
      filter.$or = [{ name: new RegExp(value.search, "i") }];
    }

    const result = await paginateData(
      Subject,
      filter,
      value,
      "modules",
      "-__v",
      {
        createdAt: -1,
      }
    );

    if (result?.data?.length === 0) {
      return res.status(404).json({ message: "No Subject found" });
    }

    res.json({
      message: "Subject retrieved successfully",
      result,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createSubject = async (req, res) => {
  try {
    const { value, error } = createSubjectSchema.validate(req.body);
    if (error)
      return res.status(400).json({ message: error.details[0].message });

    const existing = await Subject.findOne({ accessCode: value.accessCode });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Subject with this subject code already exists" });
    }

    const newSubject = new Subject({
      name: value.name,
      accessCode: value.accessCode,
    });

    await newSubject.save();

    res.status(201).json({
      message: "Subject created successfully",
      data: newSubject,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateSubject = async (req, res) => {
  const { id } = req.params;
  const { name, accessCode } = req.body;

  try {
    const updateSubject = await Subject.findByIdAndUpdate(
      id,
      { name, accessCode },
      { new: true, runValidators: true }
    );
    if (!updateSubject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    return res.status(200).json({
      message: "Subject updated successfully",
      result: updateSubject,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.archive = async (req, res) => {
  const { id } = req.params;

  try {
    const subject = await Subject.findById(id);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    if (!subject.deleted_at) {
      subject.deleted_at = new Date();
      await subject.save();
      return res.json({
        message: "Subject archived successfully",
      });
    } else {
      subject.deleted_at = null;
      await subject.save();
      return res.json({ message: "Subject restored successfully" });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
