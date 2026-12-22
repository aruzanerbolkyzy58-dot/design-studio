const rateLimit = require('express-rate-limit');

/**
 * Ограничение частоты отправки заявок: не более 5 запросов в минуту с одного IP.
 */
const requestRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Слишком много заявок с вашего IP. Пожалуйста, подождите минуту и попробуйте снова.',
    });
  },
});

module.exports = { requestRateLimiter };
