const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");

const lessonSchema = new mongoose.Schema(
  {
    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    content: [
      {
        topic: { type: String, required: true },
        component: [
          {
            name: { type: String, required: true },
            definition: { type: String, required: true },
            image: { type: String },
            video: { type: String },
          },
        ],
      },
    ],
    deleted_at: { type: Date, default: null },
  },
  { timestamps: true }
);
lessonSchema.plugin(mongoosePaginate);

lessonSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
  },
});

module.exports = mongoose.model("Lesson", lessonSchema);
