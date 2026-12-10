const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

/** Requires a valid "Authorization: Bearer <jwt>" header. */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'No autorizado' });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return res.status(401).json({ message: 'Sesión vencida o inválida' });
  }
}

module.exports = { requireAuth };
