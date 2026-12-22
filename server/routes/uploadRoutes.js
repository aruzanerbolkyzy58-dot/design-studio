const express = require('express');
const { uploadImage } = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');
const uploadController = require('../controllers/uploadController');

const router = express.Router();

router.post('/', requireAuth, uploadImage.single('image'), uploadController.uploadFile);

module.exports = router;
