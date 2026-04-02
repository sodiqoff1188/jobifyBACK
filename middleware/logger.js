// middleware/logger.js

// Agar models va middleware papkalari bir xil darajada bo'lsa:
const SiteLog = require("../models/SiteLog"); 

/**
 * createLog - Harakatlarni bazaga yozish uchun yordamchi funksiya
 */
const createLog = async (req, action, details = "", userId = null, userRole = null, userEmail = null) => {
  try {
    await SiteLog.create({
      userId,
      userEmail,
      userRole,
      action,
      details,
      // IP manzilini aniqlash (Proxy yoki Localhost holatlari uchun)
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
  } catch (error) {
    // Log yozishda xato bo'lsa, asosiy jarayon (masalan login) to'xtab qolmasligi uchun
    // faqat konsolga xato chiqaramiz
    console.error("SiteLog yozishda xatolik:", error.message);
  }
};

module.exports = { createLog };