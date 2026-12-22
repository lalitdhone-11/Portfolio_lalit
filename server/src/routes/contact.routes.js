import { Router } from 'express';
import { handleSubmitContact } from '../controllers/contact.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { contactSubmitSchema } from '../validators/phase5.validator.js';

export function createContactRouter(contactLimiter) {
  const router = Router();

  router.post('/', contactLimiter, validate(contactSubmitSchema, 'body'), handleSubmitContact);

  return router;
}
