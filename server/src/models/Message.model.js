import mongoose from 'mongoose';
import { MESSAGE_STATUSES } from '../validators/common.validator.js';

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: MESSAGE_STATUSES,
      default: 'unread',
      required: true,
    },
  },
  { timestamps: true }
);

messageSchema.index({ status: 1, createdAt: -1 });
messageSchema.index({ createdAt: -1 });

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
