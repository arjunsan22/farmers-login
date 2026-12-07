const express = require('express');
const chatController = require('../controllers/chatController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { chatMessageSchema } = require('../validators/userStep3Validator');

const router = express.Router();

router.use(protectUser);

router.get('/', chatController.getChats);
router.post('/order/:orderId', chatController.getOrCreateChatForOrder);
router.get('/:chatId', chatController.getChatById);
router.post('/:chatId/message', validate(chatMessageSchema), chatController.postMessage);

module.exports = router;
