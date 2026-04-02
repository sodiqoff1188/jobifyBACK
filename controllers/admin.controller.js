const { Admin, SiteLog, Job, Talent, CompanyModel, JobApplication } = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const { createLog } = require("../middleware/logger");

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "access_secret_key";
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "refresh_secret_key";

/* ========================================================================== */
/* 1. DASHBOARD STATISTICS */
/* ========================================================================== */

const getDashboardStats = async (req, res) => {
  try {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const talentsCount = Talent ? await Talent.count() : 0;
    const companiesCount = CompanyModel ? await CompanyModel.count() : 0;
    const jobsCount = Job ? await Job.count() : 0;

    const appsCount = JobApplication ? await JobApplication.count({
      where: { createdAt: { [Op.gte]: todayStart } }
    }) : 0;

    const todayJobs = Job ? await Job.count({
      where: { createdAt: { [Op.gte]: todayStart } }
    }) : 0;

    const recentLogins = SiteLog ? await SiteLog.count({
      where: {
        action: { [Op.iLike]: '%LOGIN_SUCCESS%' },
        createdAt: { [Op.gte]: twentyFourHoursAgo }
      }
    }) : 0;

    const failedLogins = SiteLog ? await SiteLog.findAll({
      where: {
        action: { [Op.iLike]: '%LOGIN_FAILED%' },
        createdAt: { [Op.gte]: twentyFourHoursAgo }
      },
      limit: 5,
      order: [['createdAt', 'DESC']]
    }) : [];

    const recentAuditLogs = SiteLog ? await SiteLog.findAll({
      where: {
        action: { [Op.notILike]: '%LOGIN%' }
      },
      limit: 15,
      order: [['createdAt', 'DESC']]
    }) : [];

    res.status(200).json({
      success: true,
      summary: {
        totalTalents: talentsCount,
        totalCompanies: companiesCount,
        totalActiveJobs: jobsCount,
        loginsIn24h: recentLogins
      },
      todayActivity: {
        newJobsPosted: todayJobs,
        newApplicationsReceived: appsCount
      },
      auditLogs: recentAuditLogs,
      securityAlerts: {
        recentFailedAttempts: failedLogins,
        isSystemSecure: failedLogins.length < 10
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Tizim statistikasini yuklashda xatolik",
      error: error.message
    });
  }
};

/* ========================================================================== */
/* 2. AUTH */
/* ========================================================================== */

const register = async (req, res) => {
  try {
    const { fullname, email, password } = req.body;

    const exist = await Admin.findOne({ where: { email } });
    if (exist) {
      return res.status(400).json({ success: false, message: "Email mavjud" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const profileimg_url = req.file ? (req.file.location || req.file.path) : null;

    const admin = await Admin.create({
      fullname,
      email,
      password: hashedPassword,
      profileimg_url
    });

    await createLog(req, "ADMIN_REGISTER", `Admin yaratildi: ${email}`, admin.id, "admin", email);

    res.status(201).json({
      success: true,
      message: "Admin yaratildi",
      admin
    });

  } catch (error) {
    res.status(500).json({ message: "Register xatolik" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      await createLog(req, "LOGIN_FAILED", "Email topilmadi", null, "admin", email);
      return res.status(404).json({ message: "Admin topilmadi" });
    }

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) {
      await createLog(req, "LOGIN_FAILED", "Noto'g'ri parol", admin.id, "admin", email);
      return res.status(401).json({ message: "Parol noto‘g‘ri" });
    }

    const accessToken = jwt.sign({ id: admin.id, role: admin.role }, ACCESS_SECRET, { expiresIn: "1h" });
    const refreshToken = jwt.sign({ id: admin.id, role: admin.role }, REFRESH_SECRET, { expiresIn: "7d" });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    await createLog(req, "LOGIN_SUCCESS", "Admin kirdi", admin.id, "admin", admin.email);

    res.json({
      success: true,
      accessToken,
      admin: {
        id: admin.id,
        fullname: admin.fullname,
        email: admin.email
      }
    });

  } catch (error) {
    res.status(500).json({ message: "Login xatolik" });
  }
};

/* ========================================================================== */
/* 3. CRUD */
/* ========================================================================== */

const getAll = async (req, res) => {
  try {
    const admins = await Admin.findAll({
      attributes: { exclude: ["password"] },
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(admins);
  } catch {
    res.status(500).json({ message: "Xatolik" });
  }
};

const getById = async (req, res) => {
  try {
    const admin = await Admin.findByPk(req.params.id, {
      attributes: { exclude: ["password"] }
    });
    if (!admin) return res.status(404).json({ message: "Topilmadi" });
    res.status(200).json(admin);
  } catch {
    res.status(500).json({ message: "Xatolik" });
  }
};

const update = async (req, res) => {
  try {
    const admin = await Admin.findByPk(req.params.id);
    if (!admin) return res.status(404).json({ message: "Topilmadi" });

    let updatedData = { ...req.body };

    if (updatedData.password) {
      updatedData.password = await bcrypt.hash(updatedData.password, 12);
    }

    if (req.file) {
      updatedData.profileimg_url = req.file.location || req.file.path;
    }

    await admin.update(updatedData);

    res.status(200).json({ success: true, admin });
  } catch {
    res.status(500).json({ message: "Update xatolik" });
  }
};

const deleteAdmin = async (req, res) => {
  try {
    const admin = await Admin.findByPk(req.params.id);
    if (!admin) return res.status(404).json({ message: "Topilmadi" });

    await admin.destroy();
    res.status(200).json({ message: "O'chirildi" });
  } catch {
    res.status(500).json({ message: "Delete xatolik" });
  }
};

/* ========================================================================== */
/* 4. SESSION */
/* ========================================================================== */

const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: "Token yo'q" });

    jwt.verify(refreshToken, REFRESH_SECRET, (err, decoded) => {
      if (err) return res.status(403).json({ message: "Yaroqsiz token" });

      const newAccessToken = jwt.sign(
        { id: decoded.id, role: decoded.role },
        ACCESS_SECRET,
        { expiresIn: "1h" }
      );

      res.json({ accessToken: newAccessToken });
    });
  } catch {
    res.status(500).json({ message: "Refresh xatolik" });
  }
};

const logout = async (req, res) => {
  try {
    res.clearCookie("refreshToken");
    res.json({ message: "Chiqildi" });
  } catch {
    res.status(500).json({ message: "Logout xatolik" });
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getAll,
  getById,
  update,
  deleteAdmin,
  getDashboardStats
};