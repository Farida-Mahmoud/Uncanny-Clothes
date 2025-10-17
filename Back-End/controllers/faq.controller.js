const faqService = require('../services/faq.Service');
const catchAsync = require('../utilities/catch-async.utility');

exports.getFaqs = catchAsync(async (req, res) => {
  const faqs = await faqService.getFaqs();
  res.json(faqs);
});

exports.getFaqById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const faqs = await faqService.getFaqs();
  const faq = faqs.find(f => String(f._id) === String(id));
  if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found' });
  res.json(faq);
});

exports.createFaq = catchAsync(async (req, res) => {
  const faq = await faqService.createFaq(req.body);
  res.status(201).json(faq);
});

exports.updateFaq = catchAsync(async (req, res) => {
  const { id } = req.params;
  const faq = await faqService.updateFaq(id, req.body);
  res.json(faq);
});

exports.deleteFaq = catchAsync(async (req, res) => {
  const { id } = req.params;
  await faqService.deleteFaq(id);
  res.status(204).end();
});
