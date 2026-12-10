const rateLimit = require('express-rate-limit');

// Brute-force protection for the admin login.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Demasiados intentos. Probá de nuevo en 15 minutos.' },
});

// Generous global limit for the API.
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Demasiadas solicitudes, esperá un momento.' },
});

module.exports = { loginLimiter, apiLimiter };
