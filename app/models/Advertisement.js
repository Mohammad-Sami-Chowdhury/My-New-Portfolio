import mongoose from "mongoose";

const AdvertisementSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    startAt: {
      type: Date,
      required: true,
    },
    endAt: {
      type: Date,
      required: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

AdvertisementSchema.index({ enabled: 1, startAt: 1, endAt: 1 });

const Advertisement =
  mongoose.models.Advertisement ||
  mongoose.model("Advertisement", AdvertisementSchema);

export default Advertisement;
