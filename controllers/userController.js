const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Access = require("../models/Access");

const { paramsSchema } = require("../schema/paramsSchema");
const paginateData = require("../utils/paginate");

exports.getAllUsers = async (req, res) => {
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
        { email: new RegExp(value.search, "i") },
        { userId: new RegExp(value.search, "i") },
      ];
    }

    const result = await paginateData(
      User,
      filter,
      value,
      { path: "access", select: "name permission " },
      "-password -__v",
      { createdAt: -1 }
    );

    if (result?.data?.length === 0) {
      return res.status(404).json({ message: "No User found" });
    }

    res.json({
      message: "Users retrieved successfully",
      result,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, access } = req.body;

  try {
    if (access) {
      const accessExists = await Access.findById(access);
      if (!accessExists) {
        return res.status(400).json({ error: "Access not found" });
      }
    }

    const updateUser = await User.findByIdAndUpdate(
      id,
      { name, email, access },
      { new: true, runValidators: true }
    );

    if (!updateUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User updated successfully",
      result: updateUser,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.change_password = async (req, res) => {
  const { id } = req.params;
  const { old_password, password } = req.body;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(old_password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    const isSamePassword = await bcrypt.compare(password, user.password);
    if (isSamePassword) {
      return res
        .status(400)
        .json({ message: "New password must be different from old password" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.reset_password = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const defaultPassword = user.username;
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    user.password = hashedPassword;
    await user.save();

    res.json({
      message: "Password has been reset ",
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.archive = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.deleted_at) {
      user.deleted_at = new Date();
      await user.save();
      return res.json({
        message: "User archived successfully",
        deleted_at: user.deleted_at,
      });
    } else {
      user.deleted_at = null;
      await user.save();
      return res.json({ message: "User restored successfully" });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
