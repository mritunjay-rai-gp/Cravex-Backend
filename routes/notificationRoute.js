const express = require('express')
const router = express.Router()
const {getNotifications,markAsRead,clearAll} = require('../controllers/notificationController');
const {auth} = require('../middlewares/auth');
const upload = require('../middlewares/upload');
router.get("/", auth, getNotifications);
router.post("/read", auth, markAsRead);
router.delete("/clear", auth, clearAll);
module.exports = router;