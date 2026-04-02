const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Ruxsat berilmagan, token topilmadi" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Diqqat: req.user ga saqlash universalroq
    req.user = decoded; 
    next();
  } catch (error) {
    res.status(401).json({ message: "Token yaroqsiz yoki muddati tugagan" });
  }
};

// Mana bu funksiya sizda yetishmayotgan edi:
const adminOnly = (req, res, next) => {
  // Token ichidagi role 'admin' ekanligini tekshiramiz
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.status(403).json({ message: "Ushbu amal uchun sizda ruxsat yo'q (Faqat Admin)" });
  }
};

// Ikkalasini ham eksport qilamiz
module.exports = { protect, adminOnly };