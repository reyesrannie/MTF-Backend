const upload = require("../middlewares/upload");
const Lesson = require("../models/Lesson");
const Module = require("../models/Module");
const fs = require("fs");
const path = require("path");
const { createLessonSchema } = require("../schema/modelSchema");

const { paramsSchema } = require("../schema/paramsSchema");

const paginateData = require("../utils/paginate");

exports.getAllLesson = async (req, res) => {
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
        { description: new RegExp(value.search, "i") },
      ];
    }

    if (value.module) {
      filter.module = value.module;
    }

    const result = await paginateData(Lesson, filter, value, null, "-__v", {
      createdAt: -1,
    });

    if (result?.data?.length === 0) {
      return res.status(404).json({ message: "No Lesson found" });
    }

    res.json({
      message: "Lesson retrieved successfully",
      result,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createLesson = async (req, res) => {
  try {
    const value = req.validatedLesson;

    const moduleExist = await Module.findById(value.module);
    if (!moduleExist) {
      return res.status(400).json({ message: "Module not found" });
    }

    const existing = await Lesson.findOne({
      module: value.module,
      title: value.title,
    });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Title already exists for this module" });
    }

    const saveFile = (file, folder) => {
      if (file.alreadyExists) {
        return file.existingPath.replace(/\\/g, "/");
      }

      const dir = `uploads/${folder}`;
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const filePath = path.join(dir, file.filename);

      if (file.buffer) {
        fs.writeFileSync(filePath, file.buffer);
      } else if (file.path) {
        fs.copyFileSync(file.path, filePath);
      }

      return filePath.replace(/\\/g, "/");
    };

    value.content = value.content.map((c, cIndex) => ({
      ...c,
      component: c.component.map((comp, compIndex) => {
        const fileImage = req.files?.find(
          (f) =>
            f.fieldname === `content[${cIndex}][component][${compIndex}][image]`
        );
        const fileVideo = req.files?.find(
          (f) =>
            f.fieldname === `content[${cIndex}][component][${compIndex}][video]`
        );

        return {
          ...comp,
          image: fileImage ? saveFile(fileImage, "images") : comp.image || null,
          video: fileVideo ? saveFile(fileVideo, "videos") : comp.video || null,
        };
      }),
    }));

    const newLesson = await Lesson.create(value);

    res.status(201).json({
      message: "Lesson created successfully",
      data: newLesson,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateLesson = async (req, res) => {
  const { id } = req.params;
  const value = req.validatedLesson; // validated payload

  try {
    const lesson = await Lesson.findById(id);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    if (value.module) {
      const moduleExist = await Module.findById(value.module);
      if (!moduleExist) {
        return res.status(400).json({ message: "Module not found" });
      }
    }

    const saveFile = (file, folder) => {
      if (file.alreadyExists) return file.existingPath.replace(/\\/g, "/");

      const dir = `uploads/${folder}`;
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const filePath = path.join(dir, file.filename);

      if (file.buffer) fs.writeFileSync(filePath, file.buffer);
      else if (file.path) fs.copyFileSync(file.path, filePath);

      return filePath.replace(/\\/g, "/");
    };

    if (value.content) {
      const updatedContent = value.content.map((c, cIndex) => {
        const existingContent = lesson.content[cIndex] || {};
        return {
          ...existingContent,
          topic: c.topic || existingContent.topic,
          component: c.component.map((comp, compIndex) => {
            const existingComp =
              (existingContent.component &&
                existingContent.component[compIndex]) ||
              {};
            const fileImage = req.files?.find(
              (f) =>
                f.fieldname ===
                `content[${cIndex}][component][${compIndex}][image]`
            );
            const fileVideo = req.files?.find(
              (f) =>
                f.fieldname ===
                `content[${cIndex}][component][${compIndex}][video]`
            );

            return {
              ...existingComp,
              ...comp,
              image: fileImage
                ? saveFile(fileImage, "images")
                : comp.image || existingComp.image || null,
              video: fileVideo
                ? saveFile(fileVideo, "videos")
                : comp.video || existingComp.video || null,
            };
          }),
        };
      });

      value.content = updatedContent;
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(
      id,
      { ...value },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: "Lesson updated successfully",
      data: updatedLesson,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
