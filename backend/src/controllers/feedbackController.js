const feedbackService = require("../services/feedbackService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const submit = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.submitFeedback(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Feedback submitted successfully",
    data: feedback,
  });
});

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await feedbackService.listFeedback({
    query: req.query,
  });
  return sendSuccess(res, {
    message: "Feedback retrieved successfully",
    data: items,
    pagination,
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.updateFeedbackStatus(
    req.params.id,
    req.body.status,
    req.user
  );
  return sendSuccess(res, {
    message: "Feedback status updated successfully",
    data: feedback,
  });
});

const remove = asyncHandler(async (req, res) => {
  const result = await feedbackService.deleteFeedback(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Feedback deleted successfully",
    data: result,
  });
});

module.exports = {
  submit,
  list,
  updateStatus,
  remove,
};
