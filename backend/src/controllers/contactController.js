import { Contact } from '../models/Contact.js';
import { Item } from '../models/Item.js';
import { sanitizeInput } from '../utils/sanitizer.js';
import { logSecurityEvent } from '../utils/logger.js';

export const createContact = async (req, res, next) => {
  try {
    const { itemId, message } = req.body;

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.postedBy.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot contact yourself about your own item' });
    }

    const sanitizedMessage = sanitizeInput(message);

    const existingContact = await Contact.findOne({ item: itemId, sender: req.user.id });
    if (existingContact) {
      return res.status(400).json({ success: false, message: 'You have already sent a contact request for this item' });
    }

    const contact = await Contact.create({
      item: itemId,
      sender: req.user.id,
      receiver: item.postedBy,
      message: sanitizedMessage
    });

    await contact.populate('item sender receiver', 'name email title');

    res.status(201).json({ success: true, message: 'Contact request sent successfully', contact });
  } catch (error) {
    next(error);
  }
};

export const getReceivedContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find({ receiver: req.user.id })
      .populate('item', 'title type category')
      .populate('sender', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: contacts.length, contacts });
  } catch (error) {
    next(error);
  }
};

export const getSentContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find({ sender: req.user.id })
      .populate('item', 'title type category')
      .populate('receiver', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: contacts.length, contacts });
  } catch (error) {
    next(error);
  }
};

export const updateContactStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact request not found' });
    }

    if (contact.receiver.toString() !== req.user.id) {
      logSecurityEvent('UNAUTHORIZED_CONTACT_UPDATE', { userId: req.user.id, contactId: contact._id, ip: req.ip });
      return res.status(403).json({ success: false, message: 'Not authorized to update this contact request' });
    }

    contact.status = status;
    await contact.save();

    res.status(200).json({ success: true, message: `Contact request ${status}`, contact });
  } catch (error) {
    next(error);
  }
};