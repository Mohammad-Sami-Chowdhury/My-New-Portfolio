import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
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
    },

    category: {
      type: String,
      default: "Project",
      trim: true,
    },

    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    seoTitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 180,
    },

    seoDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: 320,
    },

    seoKeywords: {
      type: [String],
      default: [],
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20000,
    },

    techStack: {
      type: [String],
      default: [],
    },

    coverImage: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
      alt: {
        type: String,
        default: "",
      },
    },

    liveUrl: {
      type: String,
      default: "",
      trim: true,
    },

    githubUrl: {
      type: String,
      default: "",
      trim: true,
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

    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ status: 1, publishedAt: -1 });
ProjectSchema.index({ category: 1, status: 1 });
ProjectSchema.index({ featured: -1, publishedAt: -1 });

const Project =
  mongoose.models.Project ||
  mongoose.model("Project", ProjectSchema);

export default Project;
