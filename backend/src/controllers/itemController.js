import { Item } from '../models/Item.js';
import { sanitizeInput } from '../utils/sanitizer.js';
import { logSecurityEvent } from '../utils/logger.js';

export const getItems = async (req, res, next) => {
  try {
    const { q, category, type, page = 1, limit = 10 } = req.query;

    const query = { status: 'active', isApproved: true };

    if (q && q.trim()) {
      const escapedQuery = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { title: { $regex: escapedQuery, $options: 'i' } },
        { description: { $regex: escapedQuery, $options: 'i' } }
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (type && type !== 'all') {
      query.type = type;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const items = await Item.find(query)
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Item.countDocuments(query);

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      items
    });
  } catch (error) {
    next(error);
  }
};

export const getItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('postedBy', 'name email');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    Item.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } }).exec();

    res.status(200).json({ success: true, item });
  } catch (error) {
    next(error);
  }
};

export const createItem = async (req, res, next) => {
  try {
    const { title, description, category, type, location, date, contactInfo, imageUrl } = req.body;

    const sanitizedTitle = sanitizeInput(title);
    const sanitizedDescription = sanitizeInput(description);
    const sanitizedLocation = sanitizeInput(location);
    const sanitizedContact = contactInfo ? sanitizeInput(contactInfo) : undefined;

    const item = await Item.create({
      title: sanitizedTitle,
      description: sanitizedDescription,
      category,
      type,
      location: sanitizedLocation,
      date: new Date(date),
      contactInfo: sanitizedContact,
      imageUrl: imageUrl || undefined,
      postedBy: req.user.id
    });

    res.status(201).json({ success: true, message: 'Item posted successfully', item });
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (req, res, next) => {
  try {
    let item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      logSecurityEvent('UNAUTHORIZED_ITEM_UPDATE', { userId: req.user.id, itemId: item._id, ip: req.ip });
      return res.status(403).json({ success: false, message: 'Not authorized to update this item' });
    }

    const updates = {};
    if (req.body.title) updates.title = sanitizeInput(req.body.title);
    if (req.body.description) updates.description = sanitizeInput(req.body.description);
    if (req.body.location) updates.location = sanitizeInput(req.body.location);
    if (req.body.contactInfo) updates.contactInfo = sanitizeInput(req.body.contactInfo);
    if (req.body.category) updates.category = req.body.category;
    if (req.body.type) updates.type = req.body.type;
    if (req.body.date) updates.date = new Date(req.body.date);
    if (req.body.status) updates.status = req.body.status;

    item = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate('postedBy', 'name email');

    res.status(200).json({ success: true, message: 'Item updated successfully', item });
  } catch (error) {
    next(error);
  }
};

export const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      logSecurityEvent('UNAUTHORIZED_ITEM_DELETE', { userId: req.user.id, itemId: item._id, ip: req.ip });
      return res.status(403).json({ success: false, message: 'Not authorized to delete this item' });
    }

    await item.deleteOne();

    res.status(200).json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ postedBy: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};