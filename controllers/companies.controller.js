const { CompanyModel, Notification } = require("../models"); // 🚀 Notification qo'shildi
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const bot = require("../utils/telegram");
const { createLog } = require("../middleware/logger");
const sendEmail = require("../utils/sendEmail"); // Nodemailer funksiyasi

// Maxfiy kalitlar (Bular .env faylingizda bo'lishi shart)
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || "access_secret_key";
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "refresh_secret_key";

/* ==========================================================================
   YORDAMCHI FUNKSIYALAR
   ========================================================================== */
const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();
const codeExpireTime = () => new Date(Date.now() + 10 * 60 * 1000); // 10 minut

/* ==========================================================================
   1. REGISTRATSIYA (OTP YUBORISH BILAN)
   ========================================================================== */
const register = async (req, res) => {
  try {
    const { email, password, ...rest } = req.body;
    
    // Email mavjudligini tekshirish
    const exists = await CompanyModel.findOne({ where: { email } });
    if (exists) {
      return res.status(400).json({ success: false, message: "Email allaqachon ro'yxatdan o'tgan" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const otpCode = generateCode();
    const profileimg_url = req.file ? (req.file.location || req.file.path) : null;

    // Kompaniyani yaratish (Tasdiqlanmagan holatda)
    const company = await CompanyModel.create({
      email,
      password: hashedPassword,
      ...rest,
      profileimg_url,
      email_code: otpCode,
      email_code_expire: codeExpireTime(),
      is_verified: false,
    });

    // 🚀 QO'SHILDI: Tizim ichki xabarnomasi
    await Notification.create({
      company_id: company.id,
      title: "Xush kelibsiz!",
      message: "Workify platformasiga xush kelibsiz! Iltimos, profilingizni faollashtirish uchun emailingizga yuborilgan kodni kiriting.",
      type: "SYSTEM"
    });

    // Log yaratish
    await createLog(req, "COMPANY_REGISTER_INIT", "Yangi kompaniya ro'yxatdan o'tdi (OTP yuborildi)", company.id, "company", email);

    // Emailga kod yuborish
    try {
      await sendEmail({
        email: company.email,
        subject: "Workify - Kompaniya hisobini faollashtirish kodi",
        code: otpCode
      });
    } catch (mailError) {
      console.error("EMAIL_SEND_ERROR:", mailError);
    }

    res.status(201).json({ 
      success: true, 
      message: "Kompaniya yaratildi. Emailingizga tasdiqlash kodi yuborildi",
      email: company.email 
    });
  } catch (error) {
    console.error("COMPANY_REGISTER_CRASH:", error);
    res.status(500).json({ success: false, message: "Serverda xatolik yuz berdi" });
  }
};

/* ==========================================================================
   2. OTP TASDIQLASH (VERIFY) VA TOKEN BERISH
   ========================================================================== */
const checkVerifyCode = async (req, res) => {
  try {
    const { email, code } = req.body;
    const company = await CompanyModel.findOne({ where: { email } });

    // Kodni va muddatini tekshirish
    if (!company || String(company.email_code) !== String(code) || new Date() > company.email_code_expire) {
      await createLog(req, "VERIFY_FAILED", "Noto'g'ri yoki eskirgan kod", company?.id, "company", email);
      return res.status(400).json({ success: false, message: "Kod noto‘g‘ri yoki amal qilish muddati tugagan" });
    }

    // Profilni faollashtirish
    await company.update({
      is_verified: true,
      email_code: null,
      email_code_expire: null,
    });

    // 🚀 QO'SHILDI: Muvaffaqiyatli tasdiqlash xabarnomasi
    await Notification.create({
      company_id: company.id,
      title: "Hisob faollashtirildi",
      message: "Email manzilingiz muvaffaqiyatli tasdiqlandi. Endi siz e'lonlar joylashingiz va nomzodlarni qidirishingiz mumkin.",
      type: "SUCCESS"
    });

    // JWT Tokenlarni yaratish
    const accessToken = jwt.sign({ id: company.id, role: 'company' }, ACCESS_SECRET, { expiresIn: "1h" });
    const refreshToken = jwt.sign({ id: company.id, role: 'company' }, REFRESH_SECRET, { expiresIn: "7d" });

    // Refresh tokenni secure cookie-ga joylash
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    await createLog(req, "VERIFY_SUCCESS", "Email muvaffaqiyatli tasdiqlandi", company.id, "company", email);

    res.json({ 
      success: true, 
      message: "Email tasdiqlandi va profil faollashtirildi",
      accessToken,
      company: {
        id: company.id,
        company_name: company.company_name,
        email: company.email
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Serverda xatolik" });
  }
};

/* ==========================================================================
   3. LOGIN (TASDIQLANGANLIKNI TEKSHIRISH BILAN)
   ========================================================================== */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const company = await CompanyModel.findOne({ where: { email } });
    
    if (!company) {
      return res.status(404).json({ success: false, message: "Email topilmadi" });
    }

    // Email tasdiqlanmagan bo'lsa kirishni taqiqlash
    if (!company.is_verified) {
      return res.status(403).json({ 
        success: false, 
        message: "Hisobingiz hali tasdiqlanmagan. Iltimos, emailingizni tekshiring." 
      });
    }

    const valid = await bcrypt.compare(password, company.password);
    if (!valid) {
      await createLog(req, "LOGIN_FAILED", "Noto'g'ri parol", company.id, "company", email);
      return res.status(401).json({ success: false, message: "Parol noto‘g‘ri" });
    }

    // Tokenlar
    const accessToken = jwt.sign({ id: company.id, role: 'company' }, ACCESS_SECRET, { expiresIn: "1h" });
    const refreshToken = jwt.sign({ id: company.id, role: 'company' }, REFRESH_SECRET, { expiresIn: "7d" });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    await createLog(req, "LOGIN_SUCCESS", "Kompaniya tizimga kirdi", company.id, "company", email);
    
    res.json({ 
      success: true, 
      accessToken, 
      company: {
        id: company.id,
        company_name: company.company_name,
        email: company.email
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Login jarayonida xatolik" });
  }
};

/* ==========================================================================
   4. TELEGRAM ORQALI KOD YUBORISH (Ixtiyoriy)
   ========================================================================== */
const sendVerifyCode = async (req, res) => {
  try {
    const { email } = req.body;
    const company = await CompanyModel.findOne({ where: { email } });
    
    if (!company) return res.status(404).json({ message: "Kompaniya topilmadi" });
    if (!company.telegram_id) return res.status(400).json({ message: "Avval botdan ro'yxatdan o'ting" });

    const code = generateCode();
    await company.update({
      email_code: code,
      email_code_expire: codeExpireTime(),
    });

    await bot.telegram.sendMessage(company.telegram_id, `Workify | Tasdiqlash kodi: ${code}`);
    res.json({ success: true, message: "Kod Telegram botingizga yuborildi" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ==========================================================================
   5. CRUD OPERATSIYALARI
   ========================================================================== */
const getAll = async (req, res) => {
  try {
    const companies = await CompanyModel.findAll({
      attributes: { exclude: ["password", "email_code", "email_code_expire"] }
    });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: "Xatolik" });
  }
};

const getById = async (req, res) => {
  try {
    const company = await CompanyModel.findByPk(req.params.id, {
      attributes: { exclude: ["password", "email_code", "email_code_expire"] }
    });
    if (!company) return res.status(404).json({ message: "Topilmadi" });
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: "Xatolik" });
  }
};

const update = async (req, res) => {
  try {
    const company = await CompanyModel.findByPk(req.params.id);
    if (!company) return res.status(404).json({ message: "Topilmadi" });

    let data = { ...req.body };
    if (data.password) data.password = await bcrypt.hash(data.password, 12);
    if (req.file) data.profileimg_url = req.file.location || req.file.path;

    await company.update(data);
    res.json({ success: true, message: "Yangilandi", company });
  } catch (error) {
    res.status(500).json({ message: "Xatolik" });
  }
};

const deleteCompanyModel = async (req, res) => {
  try {
    const company = await CompanyModel.findByPk(req.params.id);
    if (!company) return res.status(404).json({ message: "Topilmadi" });
    await company.destroy();
    res.json({ success: true, message: "O'chirildi" });
  } catch (error) {
    res.status(500).json({ message: "Xatolik" });
  }
};

/* ==========================================================================
   6. LOGOUT
   ========================================================================== */
const logout = async (req, res) => {
  res.clearCookie("refreshToken");
  res.status(200).json({ success: true, message: "Tizimdan chiqildi" });
};

/* ==========================================================================
   4. PASSWORD RESET - KOD YUBORISH
   ========================================================================== */
const sendResetCode = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Email kiritilmadi" });

    const company = await CompanyModel.findOne({ where: { email } });
    if (!company) {
      return res.status(404).json({ success: false, message: "Ushbu email bilan kompaniya topilmadi" });
    }

    const code = generateCode();
    const expireTime = codeExpireTime(); // 10 minut amal qilish muddati

    await company.update({
      email_code: code,
      email_code_expire: expireTime,
    });

    // Audit Log
    await createLog(req, "RESET_PASSWORD_REQUEST", "Parolni tiklash kodi yuborildi", company.id, "company", email);

    // Emailga yuborish
    try {
      await sendEmail({
        email: company.email,
        subject: "Workify | Parolni tiklash kodi",
        code: code
      });
    } catch (mailError) {
      console.error("RESET_EMAIL_ERROR:", mailError);
    }

    res.json({ 
      success: true, 
      message: "Parolni tiklash kodi emailingizga yuborildi." 
    });
  } catch (error) {
    console.error("SEND_RESET_CODE_ERROR:", error);
    res.status(500).json({ success: false, message: "Serverda xatolik" });
  }
};

/* ==========================================================================
   5. PASSWORD RESET - TASDIQLASH VA YANGILASH
   ========================================================================== */
const confirmResetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    const company = await CompanyModel.findOne({ where: { email } });

    // Kodni va vaqtini tekshirish
    if (!company || String(company.email_code) !== String(code) || new Date() > company.email_code_expire) {
      await createLog(req, "RESET_PASSWORD_FAILED", "Noto'g'ri yoki eskirgan tiklash kodi", company?.id, "company", email);
      return res.status(400).json({ success: false, message: "Kod noto‘g‘ri yoki muddati o'tgan" });
    }

    // Parolni xesh qilish va saqlash
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await company.update({
      password: hashedPassword,
      email_code: null,
      email_code_expire: null,
    });

    // 🚀 QO'SHILDI: Parol yangilangani haqida xavfsizlik bildirishnomasi
    await Notification.create({
      company_id: company.id,
      title: "Parol yangilandi",
      message: "Profilingiz xavfsizligi uchun parolingiz muvaffaqiyatli o'zgartirildi.",
      type: "SECURITY"
    });

    await createLog(req, "RESET_PASSWORD_SUCCESS", "Parol muvaffaqiyatli yangilandi", company.id, "company", email);

    res.json({ success: true, message: "Parol muvaffaqiyatli yangilandi. Endi login qilishingiz mumkin." });
  } catch (error) {
    console.error("CONFIRM_RESET_ERROR:", error);
    res.status(500).json({ success: false, message: "Serverda xatolik" });
  }
};

module.exports = {
  register,
  sendVerifyCode,
  checkVerifyCode,
  login,
  getAll,
  getById,
  update,
  deleteCompanyModel,
  logout,
  sendResetCode,
  confirmResetPassword,
};