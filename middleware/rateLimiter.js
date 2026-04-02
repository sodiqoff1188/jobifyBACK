const rateLimit = require("express-rate-limit");

// Login uchun: 1 minutda 5 ta urinish (test uchun)
const loginLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 soat emas, 1 minut qildik 🕒
  max: 5, 
  handler: (req, res) => {
    res.status(429).json({
      message: "Ko'p urinish! 1 minutdan keyin qayta urining.",
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Register uchun: 2 minutda 3 ta urinish (test uchun)
const registerLimiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 10 minut emas, 2 minut qildik
  max: 3,
  handler: (req, res) => {
    res.status(429).json({
      message: "Register cheklovi! 2 minut kuting.",
    });
  },
});

module.exports = { loginLimiter, registerLimiter };