const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    accessCode: {
      type: String,
      required: true,
      unique: true,
    },
    deleted_at: { type: Date, default: null },
  },
  { timestamps: true }
);

subjectSchema.plugin(mongoosePaginate);

subjectSchema.virtual("modules", {
  ref: "Module",
  localField: "_id",
  foreignField: "subject",
});

subjectSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
  },
});

module.exports = mongoose.model("Subject", subjectSchema);
