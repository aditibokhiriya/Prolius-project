const RecognitionIssue = require('../models/RecognitionIssue');

// @desc    Get all recognition issues/events
// @route   GET /api/earned-recognition/issues
const getRecognitionIssues = async (req, res) => {
  try {
    const issues = await RecognitionIssue.find().sort({ plannedDate: -1 });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single recognition issue by ID
// @route   GET /api/earned-recognition/issues/:id
const getRecognitionIssueById = async (req, res) => {
  try {
    const issue = await RecognitionIssue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Report a new recognition issue
// @route   POST /api/earned-recognition/issues
const reportRecognitionIssue = async (req, res) => {
  try {
    const issue = await RecognitionIssue.create(req.body);
    res.status(201).json(issue);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update recognition issue
// @route   PUT /api/earned-recognition/issues/:id
const updateRecognitionIssue = async (req, res) => {
  try {
    const issue = await RecognitionIssue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    const updated = await RecognitionIssue.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete recognition issue
// @route   DELETE /api/earned-recognition/issues/:id
const deleteRecognitionIssue = async (req, res) => {
  try {
    const issue = await RecognitionIssue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    await RecognitionIssue.findByIdAndDelete(req.params.id);
    res.json({ message: 'Issue deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getRecognitionIssues,
  getRecognitionIssueById,
  reportRecognitionIssue,
  updateRecognitionIssue,
  deleteRecognitionIssue
};
