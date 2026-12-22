import {
  createContactMessage,
  listAdminMessages,
  getAdminMessageById,
  updateMessageStatus,
  deleteMessage,
} from '../services/contact.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleSubmitContact = asyncHandler(async (req, res) => {
  await createContactMessage(req.body);
  res.status(201).json({
    success: true,
    message: 'Your message has been received.',
  });
});

export const handleListAdminMessages = asyncHandler(async (req, res) => {
  const result = await listAdminMessages(req.query);
  res.status(200).json({ success: true, ...result });
});

export const handleGetAdminMessage = asyncHandler(async (req, res) => {
  const message = await getAdminMessageById(req.params.id);
  res.status(200).json({ success: true, message });
});

export const handleUpdateMessageStatus = asyncHandler(async (req, res) => {
  const message = await updateMessageStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, message });
});

export const handleDeleteMessage = asyncHandler(async (req, res) => {
  const result = await deleteMessage(req.params.id);
  res.status(200).json({ success: true, ...result });
});
