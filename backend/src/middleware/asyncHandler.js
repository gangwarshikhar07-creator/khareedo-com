/**
 * Wraps async Express route handlers so rejected promises automatically
 * flow into the global error middleware without repetitive try/catch blocks.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
