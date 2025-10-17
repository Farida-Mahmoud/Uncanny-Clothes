const fs = require('fs');
const path = require('path');
const AppError = require('../utilities/error.utility');

const LOG_FILE = path.join(__dirname, '..', 'logs', 'app.log');

exports.listLogs = async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(2000, Number(req.query.limit) || 500));
    if (!fs.existsSync(LOG_FILE)) return res.json({ success: true, data: [] });

    const raw = fs.readFileSync(LOG_FILE, 'utf8');
    const lines = raw.split(/\r?\n/);

    // Attach index (0-based from top of file)
    const items = lines
      .map((text, index) => ({ index, text }))
      .filter(x => x.text && x.text.trim().length > 0);

    // Return last N entries (most recent at bottom of file)
    const slice = items.slice(-limit);
    res.json({ success: true, data: slice });
  } catch (e) {
    next(e);
  }
};

exports.deleteLogByIndex = async (req, res, next) => {
  try {
    const idx = Number(req.params.index);
    if (!Number.isInteger(idx) || idx < 0) return next(new AppError('Invalid index', 400));
    if (!fs.existsSync(LOG_FILE)) return next(new AppError('Log file not found', 404));

    const raw = fs.readFileSync(LOG_FILE, 'utf8');
    const lines = raw.split(/\r?\n/);
    if (idx >= lines.length) return next(new AppError('Index out of bounds', 400));

    // Remove line at index and write back
    lines.splice(idx, 1);
    const finalText = lines.join('\n');
    fs.writeFileSync(LOG_FILE, finalText);

    res.json({ success: true });
  } catch (e) {
    next(e);
  }
};
