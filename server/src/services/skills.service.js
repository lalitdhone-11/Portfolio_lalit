import mongoose from 'mongoose';
import { Skill } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid skill ID');
  }
}

function serializeAdminSkill(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    icon: doc.icon || 'code',
    category: doc.category,
    description: doc.description || '',
    experienceLevel: doc.experienceLevel || '',
    displayOrder: doc.displayOrder ?? 0,
    isVisible: Boolean(doc.isVisible),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function serializePublicSkill(doc) {
  return {
    name: doc.name,
    icon: doc.icon || 'code',
    category: doc.category,
    description: doc.description || '',
    experienceLevel: doc.experienceLevel || '',
    displayOrder: doc.displayOrder ?? 0,
  };
}

export async function listAdminSkills({ category, isVisible } = {}) {
  const filter = {};
  if (category) filter.category = category;
  if (typeof isVisible === 'boolean') filter.isVisible = isVisible;

  const docs = await Skill.find(filter)
    .sort({ category: 1, displayOrder: 1, name: 1 })
    .lean();
  return docs.map(serializeAdminSkill);
}

export async function listPublicSkills() {
  const docs = await Skill.find({ isVisible: true })
    .sort({ category: 1, displayOrder: 1, name: 1 })
    .lean();
  return docs.map(serializePublicSkill);
}

export async function createSkill(payload) {
  const doc = await Skill.create({
    name: payload.name,
    icon: payload.icon,
    category: payload.category,
    description: payload.description,
    experienceLevel: payload.experienceLevel,
    displayOrder: payload.displayOrder,
    isVisible: payload.isVisible,
  });
  return serializeAdminSkill(doc.toObject());
}

export async function updateSkill(id, payload) {
  assertValidObjectId(id);

  const safeUpdate = {
    name: payload.name,
    icon: payload.icon,
    category: payload.category,
    description: payload.description,
    experienceLevel: payload.experienceLevel,
    displayOrder: payload.displayOrder,
    isVisible: payload.isVisible,
  };

  const updated = await Skill.findByIdAndUpdate(
    id,
    { $set: safeUpdate },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) throw new ApiError(404, 'Skill not found');
  return serializeAdminSkill(updated);
}

export async function deleteSkill(id) {
  assertValidObjectId(id);
  const deleted = await Skill.findByIdAndDelete(id).lean();
  if (!deleted) throw new ApiError(404, 'Skill not found');
  return { id: String(deleted._id), deleted: true };
}

export async function reorderSkills(items) {
  const ops = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { displayOrder: item.displayOrder } },
    },
  }));

  await Skill.bulkWrite(ops);
  const docs = await Skill.find({})
    .sort({ category: 1, displayOrder: 1, name: 1 })
    .lean();
  return docs.map(serializeAdminSkill);
}
