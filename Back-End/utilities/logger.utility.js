const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '../logs');
const logFile = path.join(logsDir, 'app.log');

// Ensure logs directory exists
try {
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
} catch (e) {
  console.error('Failed to create logs directory:', e);
}

// Basic logger function
function log(message, level = 'info') {
  const logMsg = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}\n`;

  // Write to console
  console.log(logMsg);

  // Append to file
  fs.appendFile(logFile, logMsg, (err) => {
    if (err) console.error('Error writing log:', err);
  });
}

module.exports = {
  info: (msg) => log(msg, 'info'),
  warn: (msg) => log(msg, 'warn'),
  error: (msg) => log(msg, 'error'),
};
