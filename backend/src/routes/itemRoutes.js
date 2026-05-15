import express from 'express';
import { getItems, getItem, createItem, updateItem, deleteItem, getMyItems } from '../controllers/itemController.js';
import { authenticate } from '../middleware/auth.js';
import { apiLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validation.js';
import { itemSchema, searchSchema } from '../utils/validation.js';

const router = express.Router();

router.get('/', apiLimiter, validate(searchSchema), getItems);
router.get('/:id', apiLimiter, getItem);
router.post('/', authenticate, validate(itemSchema), createItem);
router.put('/:id', authenticate, validate(itemSchema), updateItem);
router.delete('/:id', authenticate, deleteItem);
router.get('/user/my-items', authenticate, getMyItems);

export default router;