const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");

const moduleSchema = new mongoose.Schema(
  {
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    deleted_at: { type: Date, default: null },
  },
  { timestamps: true }
);
moduleSchema.plugin(mongoosePaginate);

moduleSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
  },
});

module.exports = mongoose.model("Module", moduleSchema);
