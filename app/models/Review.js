import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    imageUrl: { type: String, required: true, trim: true, maxlength: 2048 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, required: true, trim: true, maxlength: 1200 },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

ReviewSchema.index({ status: 1, createdAt: -1 });

const Review = mongoose.models.Review || mongoose.model("Review", ReviewSchema);
export default Review;
