const cors = require('cors');

const parseAllowed = (val) => {
  if (!val) return [];
  return val.split(',').map(s => s.trim()).filter(Boolean);
};

const allowedOrigins = parseAllowed(process.env.ALLOWED_ORIGINS);

const corsOptions = {
  origin: function (origin, cb) {
    // Allow non-browser requests or same-origin with no Origin header
    if (!origin) return cb(null, true);
    if (allowedOrigins.length === 0) {
      // If no env configured, allow all origins (development default)
      return cb(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return cb(null, true);
    }
    return cb(new Error('CORS policy: origin not allowed'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
};

module.exports = cors(corsOptions);