const asyncHandler = require('../utils/asyncHandler');
const requestService = require('../services/requestService');

const createRequest = asyncHandler(async (req, res) => {
  const created = await requestService.createRequest(req.body || {});
  res.status(201).json(created);
});

const getRequests = asyncHandler(async (req, res) => {
  const result = await requestService.listRequests({ status: req.query.status });
  res.json(result);
});

const updateRequestStatus = asyncHandler(async (req, res) => {
  const updated = await requestService.updateRequestStatus(req.params.id, req.body?.status);
  res.json(updated);
});

const deleteRequest = asyncHandler(async (req, res) => {
  const result = await requestService.deleteRequest(req.params.id);
  res.json(result);
});

module.exports = {
  createRequest,
  getRequests,
  updateRequestStatus,
  deleteRequest,
};
