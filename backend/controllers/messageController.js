const Message = require('../models/Message');
const MessageGroup = require('../models/MessageGroup');
const MessageTemplate = require('../models/MessageTemplate');
const Vehicle = require('../models/Vehicle');

// @desc    Get message history
// @route   GET /api/messages/history
const getMessageHistory = async (req, res) => {
  try {
    const messages = await Message.find()
      .populate('sender', 'username email')
      .sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get message statistics
// @route   GET /api/messages/stats
const getMessageStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.setHours(0,0,0,0));
    const startOfYesterday = new Date(new Date(startOfToday).setDate(startOfToday.getDate() - 1));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const stats = {
      today: await Message.countDocuments({ createdAt: { $gte: startOfToday } }),
      yesterday: await Message.countDocuments({ createdAt: { $gte: startOfYesterday, $lt: startOfToday } }),
      thisMonth: await Message.countDocuments({ createdAt: { $gte: startOfMonth } }),
      lastMonth: await Message.countDocuments({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
      thisYear: await Message.countDocuments({ createdAt: { $gte: startOfYear } }),
      allTime: await Message.countDocuments({})
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a new message
// @route   POST /api/messages
const sendMessage = async (req, res) => {
  try {
    const { title, content, sender, isPrivate, recipients, recipientCount, templateName, createdAt } = req.body;
    const message = await Message.create({
      title,
      content,
      sender,
      isPrivate,
      recipients,
      recipientCount: recipientCount || (Array.isArray(recipients) ? recipients.length : 1),
      templateName: templateName || 'No template/template deleted',
      status: 'Sent',
      createdAt: createdAt || new Date()
    });
    res.status(201).json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a message
// @route   PUT /api/messages/:id
const updateMessage = async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!message) return res.status(404).json({ message: 'Message not found' });
    res.json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a single message
// @route   DELETE /api/messages/:id
const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @desc    Get all message templates
// @route   GET /api/messages/templates
const getMessageTemplates = async (req, res) => {
  try {
    const templates = await MessageTemplate.find().populate('targetGroup', 'name').sort({ createdAt: -1 });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new message template
// @route   POST /api/messages/templates
const createMessageTemplate = async (req, res) => {
  try {
    const { title, content, category, createdBy, targetGroup, templateType, priority, questions } = req.body;
    const template = await MessageTemplate.create({ 
      title, content, category, createdBy, targetGroup, templateType, priority, questions 
    });
    res.status(201).json(template);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a message template
// @route   PUT /api/messages/templates/:id
const updateMessageTemplate = async (req, res) => {
  try {
    const { title, content, category, targetGroup, templateType, priority, questions } = req.body;
    const oldTemplate = await MessageTemplate.findById(req.params.id);
    
    const template = await MessageTemplate.findByIdAndUpdate(
      req.params.id,
      { title, content, category, targetGroup, templateType, priority, questions },
      { new: true }
    );
    if (!template) return res.status(404).json({ message: 'Template not found' });

    // Cascade update to message history
    if (oldTemplate && oldTemplate.title !== title) {
      await Message.updateMany({ templateName: oldTemplate.title }, { templateName: title });
    }

    res.json(template);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A template with this name already exists. Please choose a different name.' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all message groups
// @route   GET /api/messages/groups
const getMessageGroups = async (req, res) => {
  try {
    const groups = await MessageGroup.find().populate('members', 'username email role').sort({ name: 1 });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new message group
// @route   POST /api/messages/groups
const createMessageGroup = async (req, res) => {
  try {
    const { name, description, createdBy, members } = req.body;
    const group = await MessageGroup.create({ name, description, createdBy, members });
    res.status(201).json(group);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a message group
// @route   PUT /api/messages/groups/:id
const updateMessageGroup = async (req, res) => {
  try {
    const { name, description, members } = req.body;
    const oldGroup = await MessageGroup.findById(req.params.id);

    const group = await MessageGroup.findByIdAndUpdate(
      req.params.id,
      { name, description, members },
      { new: true }
    ).populate('members', 'username email role');
    if (!group) return res.status(404).json({ message: 'Group not found' });

    // Cascade update to message history
    if (oldGroup && oldGroup.name !== name) {
      await Message.updateMany({ recipients: oldGroup.name }, { recipients: name });
    }

    res.json(group);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A group with this name already exists. Please choose a different name.' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a message group
// @route   DELETE /api/messages/groups/:id
const deleteMessageGroup = async (req, res) => {
  try {
    const group = await MessageGroup.findByIdAndDelete(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a message template
// @route   DELETE /api/messages/templates/:id
const deleteMessageTemplate = async (req, res) => {
  try {
    const template = await MessageTemplate.findByIdAndDelete(req.params.id);
    if (!template) return res.status(404).json({ message: 'Template not found' });
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Discard/Delete all messages
// @route   DELETE /api/messages/clear
const clearMessageHistory = async (req, res) => {
  try {
    await Message.deleteMany({});
    res.json({ message: 'All messages cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all unique divisions (regions)
// @route   GET /api/messages/divisions
const getDivisions = async (req, res) => {
  try {
    const divisions = await Vehicle.distinct('region');
    res.json(divisions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMessageHistory,
  getMessageStats,
  sendMessage,
  updateMessage,
  deleteMessage,
  getMessageTemplates,
  createMessageTemplate,
  getMessageGroups,
  createMessageGroup,
  deleteMessageGroup,
  deleteMessageTemplate,
  clearMessageHistory,
  updateMessageTemplate,
  updateMessageGroup,
  getDivisions
};
