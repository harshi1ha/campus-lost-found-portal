import express from 'express';
import { createContact, getReceivedContacts, getSentContacts, updateContactStatus } from '../controllers/contactController.js';
import { authenticate } from '../middleware/auth.js';
import { strictLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validation.js';
import { contactSchema } from '../utils/validation.js';

const router = express.Router();

router.post('/', authenticate, strictLimiter, validate(contactSchema), createContact);
router.get('/received', authenticate, getReceivedContacts);
router.get('/sent', authenticate, getSentContacts);
router.put('/:id', authenticate, updateContactStatus);

export default router;