const { ref } = require("joi");
const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const AutoIncrement = require("mongoose-sequence")(mongoose);

const userSchema = new mongoose.Schema(
  {
    userId: { type: Number, unique: true },
    name: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    access: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Access",
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    deleted_at: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.plugin(AutoIncrement, { inc_field: "userId" });
userSchema.plugin(mongoosePaginate);

userSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
  },
});

module.exports = mongoose.model("User", userSchema);
