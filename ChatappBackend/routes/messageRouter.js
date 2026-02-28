const express = require('express')
const router = express.Router();
const messageController = require('../controller/messageController')
const identifier = require('../middlewares/identifiers')
// const identifier = require('../middlewares/identifiers')

router.use(identifier)

router.get('/display-users-sidebar', messageController.getUsersForSidebar)
router.get('/:id',messageController.getMessages)


module.exports = router;