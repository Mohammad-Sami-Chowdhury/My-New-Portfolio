import mongoose from "mongoose";

const PageViewSchema = new mongoose.Schema(
  {
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    source: {
      type: String,
      enum: ["direct", "search", "social", "referral"],
      default: "direct",
      index: true,
    },
    referrerHost: {
      type: String,
      default: "",
      maxlength: 180,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "page_views",
  }
);

PageViewSchema.index({ createdAt: -1 });
PageViewSchema.index({ path: 1, createdAt: -1 });
PageViewSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 34560000, name: "page_views_retention" }
);

const PageView =
  mongoose.models.PageView ||
  mongoose.model("PageView", PageViewSchema, "page_views");

export default PageView;
