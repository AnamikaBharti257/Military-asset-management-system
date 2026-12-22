import { AppError } from "../utils/AppError.js";


export const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const message = result.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    return next(new AppError(message, 400));
  }
  if (source === "body") req.body = result.data;
  else req.validatedQuery = result.data; // req.query can be read-only in newer Express
  next();
};