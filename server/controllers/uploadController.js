const AppError = require('../utils/AppError');

function uploadFile(req, res, next) {
  if (!req.file) {
    return next(new AppError('Файл изображения не передан', 400));
  }
  return res.status(201).json({
    path: `/uploads/${req.file.filename}`,
  });
}

module.exports = { uploadFile };
