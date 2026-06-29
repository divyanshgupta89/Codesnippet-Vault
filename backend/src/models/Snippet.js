const mongoose = require("mongoose");

const versionSchema = new mongoose.Schema(
  {
    title: String,
    code: String,
    language: String,
    category: String,
    changedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [140, "Version note cannot exceed 140 characters"],
    },
  },
  { _id: false }
);

const snippetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
      maxlength: [90, "Title cannot exceed 90 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"],
      default: "",
    },
    code: {
      type: String,
      required: [true, "Code is required"],
      minlength: [3, "Code must be at least 3 characters"],
      maxlength: [20000, "Code cannot exceed 20000 characters"],
    },
    language: {
      type: String,
      required: [true, "Language is required"],
      trim: true,
      lowercase: true,
      enum: [
        "javascript",
        "typescript",
        "react",
        "node",
        "python",
        "java",
        "cpp",
        "c",
        "html",
        "css",
        "sql",
        "shell",
        "other",
      ],
      default: "javascript",
      index: true,
    },
    category: {
      type: String,
      trim: true,
      maxlength: [40, "Category cannot exceed 40 characters"],
      default: "general",
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (tags) => tags.length <= 10,
        message: "Maximum 10 tags allowed",
      },
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: [300, "Source URL cannot exceed 300 characters"],
    },
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },
    shareId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    copyCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastCopiedAt: Date,
    versions: {
      type: [versionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

snippetSchema.index(
  { title: "text", code: "text", description: "text", tags: "text" },
  { default_language: "none", language_override: "textSearchLanguage" }
);
snippetSchema.index({ user: 1, updatedAt: -1 });
snippetSchema.index({ user: 1, isPinned: -1, updatedAt: -1 });

snippetSchema.pre("validate", function cleanTags(next) {
  if (Array.isArray(this.tags)) {
    this.tags = [...new Set(this.tags.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))].slice(0, 10);
  }
  if (this.category) this.category = String(this.category).trim().toLowerCase();
  next();
});

module.exports = mongoose.model("Snippet", snippetSchema);
