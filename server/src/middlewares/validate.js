const { validationResult } = require('express-validator');

/** Runs after express-validator chains and returns 422 with the errors. */
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  return res.status(422).json({
    message: 'Datos inválidos',
    errors: result.array().map((err) => ({
      field: err.path,
      message: err.msg === 'Invalid value' ? 'Hay un dato inválido, revisalo y probá de nuevo' : err.msg,
    })),
  });
}

module.exports = { validate };
