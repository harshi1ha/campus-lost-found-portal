import express from 'express';
import { getAllUsers, getAllItems, getAllContacts, updateUserStatus, moderateItem, getStats } from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { apiLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validation.js';
import { adminActionSchema } from '../utils/validation.js';

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', apiLimiter, getAllUsers);
router.get('/items', apiLimiter, getAllItems);
router.get('/contacts', apiLimiter, getAllContacts);
router.put('/users/:id', validate(adminActionSchema), updateUserStatus);
router.put('/items/:id', moderateItem);

export default router;