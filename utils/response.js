exports.response = (res, status, message, data = {}) => {
  return res.status(status).json({
    message,
    data: data,
  });
};

exports.errorResponse = (res, status, message, errorDetails) => {
  return res.status(status).json({
    message,
    error: Array.isArray(errorDetails) ? errorDetails : [errorDetails],
  });
};
