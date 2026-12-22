import mongoose from 'mongoose';
import { Message } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendContactNotificationEmail } from './email.service.js';

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid message ID');
  }
}

function serializeMessage(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    subject: doc.subject,
    message: doc.message,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function createContactMessage(payload, { notify = sendContactNotificationEmail } = {}) {
  // Basic honeypot spam check: silently accept without saving or emailing spam submissions
  if (payload.website && payload.website.trim().length > 0) {
    return { accepted: true, spamFiltered: true };
  }

  // MongoDB persistence is the primary operation
  const created = await Message.create({
    name: payload.name,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
    status: 'unread',
  });

  // Trigger email notification only after successful DB persistence; never fail submission on email error
  try {
    await notify({
      id: String(created._id),
      name: created.name,
      email: created.email,
      subject: created.subject,
      message: created.message,
      createdAt: created.createdAt,
    });
  } catch {
    console.error('[email] Notification handler threw unexpectedly after saving message.');
  }

  return {
    accepted: true,
    id: String(created._id),
  };
}

export async function listAdminMessages({ status, page, limit }) {
  const filter = {};
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Message.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Message.countDocuments(filter),
  ]);

  return {
    messages: docs.map(serializeMessage),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getAdminMessageById(id) {
  assertValidObjectId(id);
  const doc = await Message.findById(id).lean();
  if (!doc) throw new ApiError(404, 'Message not found');
  return serializeMessage(doc);
}

export async function updateMessageStatus(id, status) {
  assertValidObjectId(id);
  const updated = await Message.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) throw new ApiError(404, 'Message not found');
  return serializeMessage(updated);
}

export async function deleteMessage(id) {
  assertValidObjectId(id);
  const deleted = await Message.findByIdAndDelete(id).lean();
  if (!deleted) throw new ApiError(404, 'Message not found');
  return { id: String(deleted._id), deleted: true };
}
