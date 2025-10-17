const faqService = require('../services/faq.Service');
const catchAsync = require('../utilities/catch-async.utility');
const AppError = require('../utilities/error.utility');

// GET /api/settings
exports.getSettings = catchAsync(async (req, res) => {
  const settings = {
    appName: process.env.APP_NAME || 'E-Commerce',
    currency: process.env.CURRENCY || 'USD',
    supportEmail: process.env.SUPPORT_EMAIL || null,
  };
  res.json({ success: true, data: settings });
});

exports.getFAQs = catchAsync(async (req, res) => {
  const faqs = await faqService.getFaqs();
  res.json({ success: true, data: faqs });
});

exports.createFAQ = catchAsync(async (req, res, next) => {
  const { question, answer } = req.body;
  if (!question || !answer) return next(new AppError('Question and answer are required', 400));
  const faq = await faqService.createFaq({ question, answer });
  res.status(201).json({ success: true, data: faq });
});

// PUT /api/settings
exports.updateSettings = catchAsync(async (req, res) => {
  const updates = req.body || {};
  const settings = {
    appName: updates.appName || process.env.APP_NAME || 'E-Commerce',
    currency: updates.currency || process.env.CURRENCY || 'USD',
    supportEmail: updates.supportEmail || process.env.SUPPORT_EMAIL || null,
  };
  res.json({ success: true, message: 'Settings updated', data: settings });
});

exports.updateFAQ = catchAsync(async (req, res, next) => {
  const faq = await faqService.updateFaq(req.params.id, req.body);
  if (!faq) return next(new AppError('FAQ not found', 404));
  res.json({ success: true, data: faq });
});

exports.deleteFAQ = catchAsync(async (req, res) => {
  await faqService.deleteFaq(req.params.id);
  res.json({ success: true, message: 'FAQ deleted' });
});
