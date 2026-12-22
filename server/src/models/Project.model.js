import mongoose from 'mongoose';
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  PROJECT_PUBLICATION_STATUSES,
  SLUG_REGEX,
} from '../validators/common.validator.js';

const galleryItemSubSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const architectureLayerSubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    detail: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const challengeSubSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    detail: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and single hyphens only'],
    },
    summary: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    thumbnail: { type: String, trim: true, default: '' },
    gallery: { type: [galleryItemSubSchema], default: [] },
    technologies: { type: [String], default: [] },
    category: {
      type: String,
      required: true,
      enum: PROJECT_CATEGORIES,
    },
    problemStatement: { type: String, trim: true, default: '' },
    solution: { type: String, trim: true, default: '' },
    features: { type: [String], default: [] },
    architecture: {
      summary: { type: String, trim: true, default: '' },
      layers: { type: [architectureLayerSubSchema], default: [] },
    },
    challenges: { type: [challengeSubSchema], default: [] },
    githubUrl: { type: String, trim: true, default: '' },
    liveDemoUrl: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: 'Completed',
      required: true,
    },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0, min: 0 },
    publicationStatus: {
      type: String,
      enum: PROJECT_PUBLICATION_STATUSES,
      default: 'draft',
      required: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({ publicationStatus: 1, displayOrder: 1 });
projectSchema.index({ featured: 1, publicationStatus: 1 });

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
