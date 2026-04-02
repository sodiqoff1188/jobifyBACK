const { Talent, Notification } = require("../models"); // 🚀 Notification qo'shildi
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const { createLog } = require("../middleware/logger");
const sendEmail = require("../utils/sendEmail"); 

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key";

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();
const codeExpireTime = () => new Date(Date.now() + 10 * 60 * 1000);

/* ======================= 1. REGISTER & VERIFY ======================= */

const register = async (req, res) => {
  try {
    const { email, password, ...rest } = req.body;
    
    const exists = await Talent.findOne({ where: { email } });
    if (exists) return res.status(400).json({ success: false, message: "Email allaqachon mavjud" });

    const hashedPassword = await bcrypt.hash(password, 12);
    const code = generateCode();
    const image = req.file ? (req.file.location || req.file.path) : null;

    const talent = await Talent.create({
      ...rest,
      email,
      password: hashedPassword,
      image,
      email_code: code,
      email_code_expire: codeExpireTime(),
      is_verified: false,
    });

    // 🚀 QO'SHILDI: Xush kelibsiz bildirishnomasi
    await Notification.create({
      talent_id: talent.id,
      title: "Workify-ga xush kelibsiz!",
      message: "Profilingiz muvaffaqiyatli yaratildi. Iltimos, barcha imkoniyatlardan foydalanish uchun emailingizni tasdiqlang.",
      type: "SYSTEM"
    });

    await createLog(req, "TALENT_REGISTER", "Yangi talent ro'yxatdan o'tdi", talent.id, "talent", email);

    try {
      await sendEmail({ email, subject: "Workify | Tasdiqlash kodi", code });
    } catch (err) { console.error("Mail error:", err); }

    res.status(201).json({ success: true, message: "Emailingizga tasdiqlash kodi yuborildi", email });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc Qayta tasdiqlash kodini yuborish
const sendVerifyCode = async (req, res) => {
  try {
    const { email } = req.body;
    const talent = await Talent.findOne({ where: { email } });
    if (!talent) return res.status(404).json({ success: false, message: "Email topilmadi" });

    const code = generateCode();
    await talent.update({
      email_code: code,
      email_code_expire: codeExpireTime(),
    }, { silent: true });

    await sendEmail({ email, subject: "Tasdiqlash kodi", code });
    res.json({ success: true, message: "Verification code sent to email" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const checkVerifyCode = async (req, res) => {
  try {
    const { email, code } = req.body;
    const talent = await Talent.findOne({ where: { email } });

    if (!talent || String(talent.email_code) !== String(code) || new Date() > talent.email_code_expire) {
      return res.status(400).json({ success: false, message: "Kod noto‘g‘ri yoki muddati o'tgan" });
    }

    res.json({ success: true, message: "Code is valid" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc Emailni to'liq tasdiqlash va profilni aktiv qilish
const confirmVerifyEmail = async (req, res) => {
  try {
    const { email, password } = req.body;
    const talent = await Talent.findOne({ where: { email } });
    if (!talent) return res.status(404).json({ success: false, message: "Email topilmadi" });

    const valid = await bcrypt.compare(password, talent.password);
    if (!valid) return res.status(401).json({ success: false, message: "Invalid password" });

    await talent.update({
      is_verified: true,
      email_code: null,
      email_code_expire: null,
    }, { silent: true });

    // 🚀 QO'SHILDI: Profil faollashgani haqida bildirishnoma
    await Notification.create({
      talent_id: talent.id,
      title: "Profil faollashtirildi",
      message: "Tabriklaymiz! Emailingiz tasdiqlandi. Endi siz o'zingizga mos vakansiyalarga ariza topshirishingiz mumkin.",
      type: "SUCCESS"
    });

    res.json({ success: true, message: "Email successfully verified" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ======================= 2. LOGIN & AUTH ======================= */

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const talent = await Talent.findOne({ where: { email } });

    if (!talent) return res.status(404).json({ success: false, message: "Email topilmadi" });
    if (!talent.is_verified) return res.status(403).json({ success: false, message: "Email not verified" });

    const valid = await bcrypt.compare(password, talent.password);
    if (!valid) return res.status(401).json({ success: false, message: "Invalid password" });

    const token = jwt.sign({ id: talent.id, role: "talent" }, JWT_SECRET, { expiresIn: "7d" });

    await createLog(req, "LOGIN_SUCCESS", "Talent tizimga kirdi", talent.id, "talent", email);

    const { password: _, email_code: __, ...talentData } = talent.toJSON();
    res.json({ success: true, token, talent: talentData });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ======================= 3. PASSWORD RESET ======================= */

const sendResetCode = async (req, res) => {
  try {
    const { email } = req.body;
    const talent = await Talent.findOne({ where: { email } });
    if (!talent) return res.status(404).json({ success: false, message: "Email topilmadi" });

    const code = generateCode();
    await talent.update({ email_code: code, email_code_expire: codeExpireTime() }, { silent: true });

    await sendEmail({ email, subject: "Parolni tiklash", code });
    res.json({ success: true, message: "Reset code sent to email" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const checkResetCode = async (req, res) => {
  try {
    const { email, code } = req.body;
    const talent = await Talent.findOne({ where: { email } });
    if (!talent || String(talent.email_code) !== String(code) || new Date() > talent.email_code_expire) {
      return res.status(400).json({ success: false, message: "Invalid or expired code" });
    }
    res.json({ success: true, message: "Reset code is valid" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const confirmResetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const talent = await Talent.findOne({ where: { email } });
    if (!talent) return res.status(404).json({ success: false, message: "Email topilmadi" });

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await talent.update({
      password: hashedPassword,
      email_code: null,
      email_code_expire: null,
    }, { silent: true });

    // 🚀 QO'SHILDI: Parol o'zgargani haqida xavfsizlik bildirishnomasi
    await Notification.create({
      talent_id: talent.id,
      title: "Parol yangilandi",
      message: "Profilingiz paroli muvaffaqiyatli o'zgartirildi. Agar buni siz qilmagan bo'lsangiz, darhol qo'llab-quvvatlash xizmatiga murojaat qiling.",
      type: "SECURITY"
    });

    res.json({ success: true, message: "Password successfully updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ======================= 4. GET & SEARCH ======================= */

const getAll = async (req, res) => {
  try {
    const talents = await Talent.findAll({
      attributes: { exclude: ["password", "email_code", "email_code_expire"] }
    });
    res.json(talents);
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getById = async (req, res) => {
  try {
    const talent = await Talent.findByPk(req.params.id, {
      attributes: { exclude: ["password", "email_code", "email_code_expire"] }
    });
    if (!talent) return res.status(404).json({ success: false, message: "Talent not found" });
    res.json(talent);
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const search = async (req, res) => {
  try {
    const { query } = req.query;
    const talents = await Talent.findAll({
      where: {
        [Op.or]: [
          { first_name: { [Op.iLike]: `%${query}%` } },
          { last_name: { [Op.iLike]: `%${query}%` } },
          { email: { [Op.iLike]: `%${query}%` } },
          { city: { [Op.iLike]: `%${query}%` } }
        ]
      },
      attributes: { exclude: ["password", "email_code"] }
    });
    res.json(talents);
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ======================= 5. UPDATE & DELETE ======================= */

const update = async (req, res) => {
  try {
    const talent = await Talent.findByPk(req.params.id);
    if (!talent) return res.status(404).json({ success: false, message: "Talent not found" });

    let data = { ...req.body };
    if (data.password) data.password = await bcrypt.hash(data.password, 12);
    if (req.file) data.image = req.file.location || req.file.path;

    await talent.update(data, { silent: true });
    
    const updatedTalent = await Talent.findByPk(req.params.id, {
        attributes: { exclude: ["password", "email_code"] }
    });

    res.json({ success: true, message: "Ma'lumotlar muvaffaqiyatli yangilandi", talent: updatedTalent });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const deleteTalent = async (req, res) => {
  try {
    const talent = await Talent.findByPk(req.params.id);
    if (!talent) return res.status(404).json({ success: false, message: "Talent not found" });
    
    await createLog(req, "TALENT_DELETE", "Talent tizimdan o'chirildi", talent.id, "talent", talent.email);
    await talent.destroy();
    
    res.json({ success: true, message: "Talent tizimdan o'chirildi" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  register,
  sendVerifyCode,
  checkVerifyCode,
  confirmVerifyEmail,
  login,
  sendResetCode,
  checkResetCode,
  confirmResetPassword,
  getAll,
  getById,
  search,
  update,
  deleteTalent
};