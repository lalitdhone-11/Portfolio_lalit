import mongoose from 'mongoose';
import { SKILL_CATEGORIES } from '../validators/common.validator.js';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    icon: { type: String, trim: true, default: 'code' },
    category: {
      type: String,
      required: true,
      enum: SKILL_CATEGORIES,
    },
    description: { type: String, trim: true, default: '' },
    experienceLevel: { type: String, trim: true, default: '' },
    displayOrder: { type: Number, default: 0, min: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

skillSchema.index({ category: 1, displayOrder: 1 });

export const Skill = mongoose.models.Skill || mongoose.model('Skill', skillSchema);
