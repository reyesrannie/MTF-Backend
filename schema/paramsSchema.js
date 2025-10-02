const Joi = require("joi");

const paramsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1).optional(),
  per_page: Joi.number().integer().min(1).default(10).optional(),
  status: Joi.string().valid("active", "inactive").required(),
  search: Joi.string().allow(""),
  subject: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .optional(),
  module: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .optional(),
  pagination: Joi.string()
    .valid("none", "default")
    .default("default")
    .optional(),
});

module.exports = {
  paramsSchema,
};
