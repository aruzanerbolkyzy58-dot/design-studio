const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const login = asyncHandler(async (req, res) => {
  const result = await authService.loginAdmin(req.body || {});
  res.json(result);
});

const me = asyncHandler(async (req, res) => {
  res.json({ admin: req.admin });
});

module.exports = { login, me };
