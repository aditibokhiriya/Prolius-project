const express = require('express');
const router = express.Router();
const AssetPlanningComment = require('../models/AssetPlanningComment');

// GET comments for an asset
router.get('/:assetId/comments', async (req, res) => {
  try {
    const comments = await AssetPlanningComment.find({ assetId: req.params.assetId }).sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new comment
router.post('/:assetId/comments', async (req, res) => {
  try {
    const { comment, fileName, fileUrl, createdBy } = req.body;
    const newComment = await AssetPlanningComment.create({
      assetId: req.params.assetId,
      comment,
      fileName,
      fileUrl,
      createdBy: createdBy || 'System User',
    });
    res.status(201).json(newComment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE comment
router.delete('/comments/:commentId', async (req, res) => {
  try {
    await AssetPlanningComment.findByIdAndDelete(req.params.commentId);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
