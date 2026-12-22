const express = require('express');
const studioController = require('../controllers/studioController');
const projectController = require('../controllers/projectController');

const router = express.Router();

router.get('/categories', projectController.getCategories);
router.get('/studio', studioController.getStudioInfo);

module.exports = router;
