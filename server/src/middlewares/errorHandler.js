// eslint-disable-next-line no-unused-vars
function notFound(req, res, next) {
  res.status(404).json({ message: 'Ruta no encontrada' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({ message: 'Origen no permitido' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identificador inválido' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON inválido' });
  }

  console.error('[error]', err);
  const status = err.status || 500;
  return res.status(status).json({
    message: status === 500 ? 'Error interno del servidor' : err.message,
  });
}

module.exports = { notFound, errorHandler };
