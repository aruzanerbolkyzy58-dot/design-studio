const express = require('express');
const requestController = require('../controllers/requestController');
const { requireAuth } = require('../middleware/auth');
const { requestRateLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.post('/', requestRateLimiter, requestController.createRequest);
router.get('/', requireAuth, requestController.getRequests);
router.patch('/:id', requireAuth, requestController.updateRequestStatus);
router.delete('/:id', requireAuth, requestController.deleteRequest);

module.exports = router;
