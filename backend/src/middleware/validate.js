const AppError = require("../utils/AppError");

function validate(schema, source = "body") {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || source,
        message: issue.message,
      }));
      return next(new AppError("Validation failed", 400, errors));
    }

    req[source] = parsed.data;
    return next();
  };
}

module.exports = validate;
