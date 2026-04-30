const express = require('express');
const router = express.Router();
const { 
  getMessageHistory, 
  sendMessage, 
  updateMessage,
  deleteMessage,
  getMessageTemplates,
  createMessageGroup,
  clearMessageHistory,
  getMessageStats,
  createMessageTemplate,
  getMessageGroups,
  deleteMessageGroup,
  deleteMessageTemplate,
  updateMessageTemplate,
  updateMessageGroup,
  getDivisions
} = require('../controllers/messageController');

// Debug handler checking
const checkHandlers = (handlers) => {
  Object.entries(handlers).forEach(([key, value]) => {
    if (typeof value !== 'function') {
      console.error(`ERROR: Handler ${key} is not a function! (Type: ${typeof value})`);
    }
  });
};

checkHandlers({ 
  getMessageHistory, sendMessage, updateMessage, deleteMessage, 
  getMessageTemplates, createMessageTemplate, updateMessageTemplate, deleteMessageTemplate,
  getMessageGroups, getDivisions, createMessageGroup, updateMessageGroup, deleteMessageGroup,
  getMessageStats, clearMessageHistory 
});


router.get('/history', getMessageHistory);
router.post('/', sendMessage);
router.put('/:id', updateMessage);
router.delete('/:id', deleteMessage);

router.get('/templates', getMessageTemplates);
router.post('/templates', createMessageTemplate);
router.put('/templates/:id', updateMessageTemplate);
router.delete('/templates/:id', deleteMessageTemplate);

router.get('/groups', getMessageGroups);
router.get('/divisions', getDivisions);
router.post('/groups', createMessageGroup);
router.put('/groups/:id', updateMessageGroup);
router.delete('/groups/:id', deleteMessageGroup);

router.get('/stats', getMessageStats);
router.delete('/clear', clearMessageHistory);

module.exports = router;
