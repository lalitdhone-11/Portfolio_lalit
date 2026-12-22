import mongoose from 'mongoose';
import { Project } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { slugSchema } from '../validators/common.validator.js';

function assertValidObjectId(id, label = 'project ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
}

function serializeAdminProject(doc) {
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary,
    description: doc.description,
    thumbnail: doc.thumbnail,
    gallery: doc.gallery || [],
    technologies: doc.technologies || [],
    category: doc.category,
    problemStatement: doc.problemStatement || '',
    solution: doc.solution || '',
    features: doc.features || [],
    architecture: doc.architecture || { summary: '', layers: [] },
    challenges: doc.challenges || [],
    githubUrl: doc.githubUrl || '',
    liveDemoUrl: doc.liveDemoUrl || '',
    status: doc.status,
    featured: Boolean(doc.featured),
    displayOrder: doc.displayOrder ?? 0,
    publicationStatus: doc.publicationStatus,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function serializePublicProjectSummary(doc) {
  return {
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary,
    thumbnail: doc.thumbnail,
    technologies: doc.technologies || [],
    category: doc.category,
    githubUrl: doc.githubUrl || '',
    liveDemoUrl: doc.liveDemoUrl || '',
    status: doc.status,
    featured: Boolean(doc.featured),
    displayOrder: doc.displayOrder ?? 0,
    updatedAt: doc.updatedAt,
  };
}

function serializePublicProjectDetail(doc) {
  return {
    ...serializePublicProjectSummary(doc),
    description: doc.description || '',
    gallery: doc.gallery || [],
    problemStatement: doc.problemStatement || '',
    solution: doc.solution || '',
    features: doc.features || [],
    architecture: doc.architecture || { summary: '', layers: [] },
    challenges: doc.challenges || [],
  };
}

export async function listAdminProjects({ category, publicationStatus, featured, page, limit }) {
  const filter = {};
  if (category) filter.category = category;
  if (publicationStatus) filter.publicationStatus = publicationStatus;
  if (typeof featured === 'boolean') filter.featured = featured;

  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Project.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return {
    projects: docs.map(serializeAdminProject),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getAdminProjectById(id) {
  assertValidObjectId(id);
  const doc = await Project.findById(id).lean();
  if (!doc) throw new ApiError(404, 'Project not found');
  return serializeAdminProject(doc);
}

export async function createProject(payload) {
  const existing = await Project.findOne({ slug: payload.slug }).select('_id').lean();
  if (existing) {
    throw new ApiError(409, `A project with slug "${payload.slug}" already exists`);
  }

  try {
    const doc = await Project.create(payload);
    return serializeAdminProject(doc.toObject());
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, `A project with slug "${payload.slug}" already exists`);
    }
    throw err;
  }
}

export async function updateProject(id, payload) {
  assertValidObjectId(id);

  const duplicate = await Project.findOne({
    slug: payload.slug,
    _id: { $ne: id },
  })
    .select('_id')
    .lean();
  if (duplicate) {
    throw new ApiError(409, `A project with slug "${payload.slug}" already exists`);
  }

  const safeUpdate = {
    title: payload.title,
    slug: payload.slug,
    summary: payload.summary,
    description: payload.description,
    thumbnail: payload.thumbnail,
    gallery: payload.gallery,
    technologies: payload.technologies,
    category: payload.category,
    problemStatement: payload.problemStatement,
    solution: payload.solution,
    features: payload.features,
    architecture: payload.architecture,
    challenges: payload.challenges,
    githubUrl: payload.githubUrl,
    liveDemoUrl: payload.liveDemoUrl,
    status: payload.status,
    featured: payload.featured,
    displayOrder: payload.displayOrder,
    publicationStatus: payload.publicationStatus,
  };

  try {
    const updated = await Project.findByIdAndUpdate(
      id,
      { $set: safeUpdate },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) throw new ApiError(404, 'Project not found');
    return serializeAdminProject(updated);
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, `A project with slug "${payload.slug}" already exists`);
    }
    throw err;
  }
}

export async function deleteProject(id) {
  assertValidObjectId(id);
  const deleted = await Project.findByIdAndDelete(id).lean();
  if (!deleted) throw new ApiError(404, 'Project not found');
  return { id: String(deleted._id), deleted: true };
}

export async function setProjectPublication(id, publicationStatus) {
  assertValidObjectId(id);
  const updated = await Project.findByIdAndUpdate(
    id,
    { $set: { publicationStatus } },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) throw new ApiError(404, 'Project not found');
  return serializeAdminProject(updated);
}

export async function setProjectFeatured(id, featured) {
  assertValidObjectId(id);
  const updated = await Project.findByIdAndUpdate(
    id,
    { $set: { featured } },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) throw new ApiError(404, 'Project not found');
  return serializeAdminProject(updated);
}

export async function reorderProjects(items) {
  const ops = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { displayOrder: item.displayOrder } },
    },
  }));

  await Project.bulkWrite(ops);
  const docs = await Project.find({}).sort({ displayOrder: 1, createdAt: -1 }).lean();
  return docs.map(serializeAdminProject);
}

export async function listPublicProjects({ category, featured, page, limit }) {
  const filter = { publicationStatus: 'published' };
  if (category) filter.category = category;
  if (typeof featured === 'boolean') filter.featured = featured;

  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Project.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return {
    projects: docs.map(serializePublicProjectSummary),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getPublicProjectBySlug(rawSlug) {
  const parsed = slugSchema.safeParse(rawSlug);
  if (!parsed.success) {
    throw new ApiError(404, 'Project not found');
  }

  const doc = await Project.findOne({
    slug: parsed.data,
    publicationStatus: 'published',
  }).lean();

  if (!doc) {
    throw new ApiError(404, 'Project not found');
  }

  return serializePublicProjectDetail(doc);
}
