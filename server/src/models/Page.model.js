import mongoose from 'mongoose';
import {
  PAGE_KEYS,
  PAGE_PUBLICATION_STATUSES,
  SECTION_TYPES,
} from '../validators/common.validator.js';

const seoSubSchema = new mongoose.Schema(
  {
    metaTitle: { type: String, trim: true, default: '' },
    metaDescription: { type: String, trim: true, default: '' },
    ogImage: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const pageSectionSubSchema = new mongoose.Schema(
  {
    sectionKey: { type: String, required: true, trim: true },
    sectionType: { type: String, required: true, enum: SECTION_TYPES },
    label: { type: String, required: true, trim: true },
    order: { type: Number, required: true, min: 0 },
    isVisible: { type: Boolean, default: true },
    content: { type: mongoose.Schema.Types.Mixed, required: true, default: {} },
  },
  { _id: false }
);

const pageSnapshotSubSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    seo: { type: seoSubSchema, default: () => ({}) },
    sections: { type: [pageSectionSubSchema], default: [] },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const pageSchema = new mongoose.Schema(
  {
    pageKey: {
      type: String,
      required: true,
      unique: true,
      enum: PAGE_KEYS,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    draft: {
      type: pageSnapshotSubSchema,
      required: true,
    },
    published: {
      type: pageSnapshotSubSchema,
      default: null,
    },
    publicationStatus: {
      type: String,
      enum: PAGE_PUBLICATION_STATUSES,
      default: 'draft',
      required: true,
    },
    publishedVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export const Page = mongoose.models.Page || mongoose.model('Page', pageSchema);
