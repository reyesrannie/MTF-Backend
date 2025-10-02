const { createLessonSchema } = require("../schema/modelSchema");

const parseNestedFields = (obj) => {
  const result = {};
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;

    const value = obj[key];
    const path = key.replace(/\]/g, "").split("[");

    let current = result;
    for (let i = 0; i < path.length; i++) {
      const p = path[i];

      if (i === path.length - 1) {
        current[p] = value;
      } else {
        if (!current[p]) {
          current[p] = /^\d+$/.test(path[i + 1]) ? [] : {};
        }
        current = current[p];
      }
    }
  }
  return result;
};

module.exports = function validateLessonBody(req, res, next) {
  try {
    const bodyData = parseNestedFields(req.body);
    const { value, error } = createLessonSchema.validate(bodyData);

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    req.validatedLesson = value; // save validated data for later
    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
