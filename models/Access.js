const { ref } = require("joi");
const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");

const accessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    permission: {
      type: Array,
      required: true,
      default: [],
    },
    deleted_at: { type: Date, default: null },
  },
  { timestamps: true }
);

accessSchema.plugin(mongoosePaginate);

accessSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
  },
});

module.exports = mongoose.model("Access", accessSchema);
