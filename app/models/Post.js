
import mongoose from "mongoose";

const PostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },

    excerpt: {
      type: String,
      required: true,
      maxlength: 300,
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    coverImage: {
      url: {
        type: String,
        default: "",
        maxlength: 2000,
      },
      publicId: {
        type: String,
        default: "",
      },
      alt: {
        type: String,
        default: "",
        maxlength: 180,
      },
    },

    category: {
      type: [String],
      required: true,
      default: [],
      validate: {
        validator: (value) => value.join(", ").length <= 500,
        message: "Category must not exceed 500 characters.",
      },
    },

    tags: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    featured: {
      type: Boolean,
      default: false,
    },

    readingTime: {
      type: Number,
      default: 1,
    },

    seoTitle: {
      type: String,
      default: "",
      maxlength: 180,
    },

    seoDescription: {
      type: String,
      default: "",
      maxlength: 300,
    },

    seoKeywords: {
      type: [String],
      default: [],
      validate: {
        validator: (value) => value.join(", ").length <= 1500,
        message: "SEO keywords must not exceed 1500 characters.",
      },
    },

    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

PostSchema.index({ status: 1, publishedAt: -1 });
PostSchema.index({ category: 1, status: 1 });

const Post =
  mongoose.models.Post ||
  mongoose.model("Post", PostSchema);

export default Post;
