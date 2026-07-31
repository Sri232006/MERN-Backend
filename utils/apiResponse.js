/**
 * Standardized API response helpers matching the frontend integration contract.
 */

const successResponse = (res, data = {}, message = "Request completed successfully", statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  });
};

const paginatedResponse = (res, data = [], pagination = {}, message = "Request completed successfully") => {
  return res.status(200).json({
    success: true,
    data,
    pagination,
    message,
  });
};

const errorResponse = (res, message = "Something went wrong", code = "SERVER_ERROR", statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
};

module.exports = { successResponse, paginatedResponse, errorResponse };
