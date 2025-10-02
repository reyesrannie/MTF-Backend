const Joi = require("joi");

exports.createAccessSchema = Joi.object({
  name: Joi.string().required(),
  permission: Joi.array().items(Joi.string()).default([]),
});

exports.createSubjectSchema = Joi.object({
  name: Joi.string().required(),
  accessCode: Joi.string().required(),
});

const objectId = Joi.string()
  .regex(/^[0-9a-fA-F]{24}$/)
  .required()
  .messages({
    "string.pattern.base": "Must be a valid ObjectId",
    "string.empty": "This field is required",
  });

exports.createModuleSchema = Joi.object({
  subject: objectId,
  name: Joi.string().required(),
  title: Joi.string().required(),
});

exports.createLessonSchema = Joi.object({
  module: objectId,
  title: Joi.string().required(),
  description: Joi.string().required(),
  content: Joi.array()
    .items(
      Joi.object({
        topic: Joi.string().required(),
        component: Joi.array()
          .items(
            Joi.object({
              name: Joi.string().required(),
              definition: Joi.string().required(),
              image: Joi.string().allow("", null),
              video: Joi.string().allow("", null),
            })
          )
          .min(1)
          .required(),
      })
    )
    .min(1)
    .default([]),
});
