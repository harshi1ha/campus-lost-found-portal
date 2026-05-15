import { User } from '../models/User.js';
import { Item } from '../models/Item.js';
import { Contact } from '../models/Contact.js';
import { logSecurityEvent } from '../utils/logger.js';

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

export const getAllItems = async (req, res, next) => {
  try {
    const items = await Item.find().populate('postedBy', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

export const getAllContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find()
      .populate('item', 'title')
      .populate('sender receiver', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: contacts.length, contacts });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const { action, reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot modify your own account through admin panel' });
    }

    switch (action) {
      case 'suspend':
        user.isActive = false;
        break;
      case 'activate':
        user.isActive = true;
        user.failedLoginAttempts = 0;
        user.lockUntil = undefined;
        break;
      case 'delete':
        await user.deleteOne();
        logSecurityEvent('ADMIN_DELETED_USER', { adminId: req.user.id, targetUser: user._id, reason: reason || 'No reason provided' });
        return res.status(200).json({ success: true, message: 'User deleted successfully' });
      default:
        return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    await user.save();
    logSecurityEvent('ADMIN_UPDATED_USER', { adminId: req.user.id, targetUser: user._id, action, reason: reason || 'No reason provided' });

    res.status(200).json({ success: true, message: `User ${action}d successfully`, user });
  } catch (error) {
    next(error);
  }
};

export const moderateItem = async (req, res, next) => {
  try {
    const { action } = req.body;
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    switch (action) {
      case 'approve':
        item.isApproved = true;
        break;
      case 'reject':
        item.isApproved = false;
        break;
      case 'delete':
        await item.deleteOne();
        return res.status(200).json({ success: true, message: 'Item deleted successfully' });
      default:
        return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    await item.save();
    logSecurityEvent('ADMIN_MODERATED_ITEM', { adminId: req.user.id, itemId: item._id, action });

    res.status(200).json({ success: true, message: `Item ${action}d successfully`, item });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalItems = await Item.countDocuments();
    const activeItems = await Item.countDocuments({ status: 'active' });
    const totalContacts = await Contact.countDocuments();
    const pendingContacts = await Contact.countDocuments({ status: 'pending' });

    const recentItems = await Item.find().sort({ createdAt: -1 }).limit(5).populate('postedBy', 'name');
    const recentContacts = await Contact.find().sort({ createdAt: -1 }).limit(5).populate('item', 'title').populate('sender', 'name');

    res.status(200).json({
      success: true,
      stats: {
        users: { total: totalUsers, active: activeUsers },
        items: { total: totalItems, active: activeItems },
        contacts: { total: totalContacts, pending: pendingContacts }
      },
      recentActivity: { items: recentItems, contacts: recentContacts }
    });
  } catch (error) {
    next(error);
  }
};