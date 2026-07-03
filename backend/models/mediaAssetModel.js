const mongoose = require("mongoose");
const { Schema } = mongoose;


const MediaAssetSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, index: true },
    mimeType: { type: String, required: true, trim: true },
    size: { type: Number, min: 0 },
    originalName: { type: String, trim: true },
    title: { type: String, trim: true },
    alt: { type: String, trim: true },
    usage: {
      type: [String],
      enum: ["categories", "products", "banners", "other"],
      default: ["other"],
      index: true,
    },
    tags: { type: [String], default: [] },
    kind: {
      type: String,
      enum: ["image", "video", "gif", "embed", "other"],
      default: "other",
      index: true,
    },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

MediaAssetSchema.set("toJSON", { virtuals: true, versionKey: false });
MediaAssetSchema.set("toObject", { virtuals: true });

const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", MediaAssetSchema);

module.exports = MediaAsset;
