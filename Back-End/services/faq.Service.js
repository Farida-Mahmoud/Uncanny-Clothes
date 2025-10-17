const Faq = require('../models/faq.model');
const AppError = require('../utilities/error.utility');
const logger = require('../utilities/logger.utility');

class FaqService {
  async createFaq(data) {
    const faq = new Faq(data);
    await faq.save();
    logger.info(`FAQ created: ${faq.question}`);
    return faq;
  }

  async getFaqs() {
    return await Faq.find().sort({ order: 1 });
  }

  async updateFaq(id, data) {
    const faq = await Faq.findByIdAndUpdate(id, data, { new: true });
    if (!faq) throw new AppError('FAQ not found', 404);
    logger.info(`FAQ updated: ${id}`);
    return faq;
  }

  async deleteFaq(id) {
    const faq = await Faq.findByIdAndDelete(id);
    if (!faq) throw new AppError('FAQ not found', 404);
    logger.info(`FAQ deleted: ${id}`);
    return faq;
  }
}

module.exports = new FaqService();
