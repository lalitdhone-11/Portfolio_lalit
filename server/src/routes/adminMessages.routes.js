import { Router } from 'express';
import {
  handleListAdminMessages,
  handleGetAdminMessage,
  handleUpdateMessageStatus,
  handleDeleteMessage,
} from '../controllers/contact.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  adminMessagesQuerySchema,
  messageStatusUpdateSchema,
} from '../validators/phase5.validator.js';

const router = Router();

router.get('/', validate(adminMessagesQuerySchema, 'query'), handleListAdminMessages);
router.get('/:id', handleGetAdminMessage);
router.patch('/:id/status', validate(messageStatusUpdateSchema, 'body'), handleUpdateMessageStatus);
router.delete('/:id', handleDeleteMessage);

export default router;
