const express = require('express');
const projectController = require('../controllers/projectController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', projectController.getProjects);
router.get('/:slug', projectController.getProjectBySlug);
router.post('/', requireAuth, projectController.createProject);
router.put('/:id', requireAuth, projectController.updateProject);
router.delete('/:id', requireAuth, projectController.deleteProject);

module.exports = router;
