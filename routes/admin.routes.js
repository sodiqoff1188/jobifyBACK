const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const upload = require("../middleware/upload");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { loginLimiter, registerLimiter } = require("../middleware/rateLimiter");

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin boshqaruvi, autentifikatsiya va statistika API
 */

/* ======================= 1. AUTHENTICATION ======================= */

/**
 * @swagger
 * /api/admin/register:
 *   post:
 *     summary: Yangi admin ro'yxatdan o'tkazish
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - fullname
 *               - email
 *               - password
 *             properties:
 *               fullname:
 *                 type: string
 *                 example: "Ali Sodiqov"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "admin@workify.uz"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "admin12345"
 *               profileimg:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Admin muvaffaqiyatli yaratildi
 *       400:
 *         description: Email allaqachon mavjud yoki ma'lumotlar xato
 */
router.post(
    "/register",
    registerLimiter,
    upload.single("profileimg"),
    adminController.register
);

/**
 * @swagger
 * /api/admin/login:
 *   post:
 *     summary: Admin login (To'g'ridan-to'g'ri kirish)
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: "admin@workify.uz"
 *               password:
 *                 type: string
 *                 example: "admin12345"
 *     responses:
 *       200:
 *         description: Login muvaffaqiyatli, accessToken qaytariladi
 *       401:
 *         description: Parol noto'g'ri
 *       404:
 *         description: Admin topilmadi
 */
router.post("/login", loginLimiter, adminController.login);

/**
 * @swagger
 * /api/admin/refresh:
 *   get:
 *     summary: Access tokenni yangilash (Refresh Token orqali)
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Yangi accessToken berildi
 *       401:
 *         description: Refresh token topilmadi
 */
router.get("/refresh", adminController.refresh);

/**
 * @swagger
 * /api/admin/logout:
 *   post:
 *     summary: Tizimdan chiqish (Cookie-ni tozalash)
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Muvaffaqiyatli chiqildi
 */
router.post("/logout", adminController.logout);


/* ======================= 2. DASHBOARD & STATS ======================= */

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Dashboard uchun barcha statistika va audit loglar
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistika ma'lumotlari
 *       403:
 *         description: Faqat adminlar uchun ruxsat berilgan
 */
router.get("/stats", protect, adminOnly, adminController.getDashboardStats);


/* ======================= 3. ADMIN CRUD ======================= */

/**
 * @swagger
 * /api/admin:
 *   get:
 *     summary: Barcha adminlar ro'yxatini olish
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Adminlar ro'yxati
 */
router.get("/", protect, adminOnly, adminController.getAll);

/**
 * @swagger
 * /api/admin/{id}:
 *   get:
 *     summary: Adminni ID orqali olish
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Admin ma'lumotlari
 *       404:
 *         description: Admin topilmadi
 */
router.get("/:id", protect, adminOnly, adminController.getById);

/**
 * @swagger
 * /api/admin/{id}:
 *   put:
 *     summary: Admin ma'lumotlarini tahrirlash
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               fullname:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               profileimg:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Admin muvaffaqiyatli yangilandi
 */
router.put(
    "/:id",
    protect,
    adminOnly,
    upload.single("profileimg"),
    adminController.update
);

/**
 * @swagger
 * /api/admin/{id}:
 *   delete:
 *     summary: Adminni tizimdan o'chirish
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Admin o'chirildi
 */
router.delete("/:id", protect, adminOnly, adminController.deleteAdmin);

module.exports = router;