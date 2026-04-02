const express = require("express");
const router = express.Router();
const companyController = require("../controllers/companies.controller");
const upload = require("../middleware/upload");

/**
 * @swagger
 * tags:
 *   name: Company
 *   description: Kompaniyalarni boshqarish, autentifikatsiya va profil operatsiyalari
 */

/* ==========================================================================
   1. AUTHENTICATION & VERIFICATION
   ========================================================================== */

/**
 * @swagger
 * /api/company/register:
 *   post:
 *     summary: Yangi kompaniya ro'yxatdan o'tkazish (Rasm bilan)
 *     tags: [Company]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - company_name
 *             properties:
 *               company_name:
 *                 type: string
 *                 example: "Global Tech LLC"
 *               email:
 *                 type: string
 *                 example: "hr@globaltech.uz"
 *               password:
 *                 type: string
 *                 example: "StrongPass123!"
 *               phone:
 *                 type: string
 *                 example: "+998901234567"
 *               website:
 *                 type: string
 *                 example: "https://tech.uz"
 *               industry:
 *                 type: string
 *                 example: "IT & Software"
 *               country:
 *                 type: string
 *                 example: "Uzbekistan"
 *               city:
 *                 type: string
 *                 example: "Tashkent"
 *               about_company:
 *                 type: string
 *                 example: "Leading IT company in Central Asia"
 *               profileimg:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Kompaniya yaratildi, emailga OTP yuborildi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Kompaniya yaratildi. Emailingizga tasdiqlash kodi yuborildi"
 *                 email:
 *                   type: string
 *                   example: "hr@globaltech.uz"
 *       400:
 *         description: Email allaqachon mavjud yoki ma'lumotlar xato
 */
router.post("/register", upload.single("profileimg"), companyController.register);

/**
 * @swagger
 * /api/company/check-verify-code:
 *   post:
 *     summary: OTP kodni tasdiqlash va tizimga kirish
 *     tags: [Company]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - code
 *             properties:
 *               email:
 *                 type: string
 *                 example: "hr@globaltech.uz"
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email tasdiqlandi, tokenlar berildi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 accessToken:
 *                   type: string
 *                 company:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     company_name:
 *                       type: string
 *                     email:
 *                       type: string
 *       400:
 *         description: Kod noto'g'ri yoki muddati o'tgan
 */
router.post("/check-verify-code", companyController.checkVerifyCode);

/**
 * @swagger
 * /api/company/login:
 *   post:
 *     summary: Kompaniya login (Email tasdiqlangan bo'lishi shart)
 *     tags: [Company]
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
 *                 example: "hr@globaltech.uz"
 *               password:
 *                 type: string
 *                 example: "StrongPass123!"
 *     responses:
 *       200:
 *         description: Muvaffaqiyatli login
 *       403:
 *         description: Email tasdiqlanmagan (OTP talab qilinadi)
 *       401:
 *         description: Parol noto'g'ri
 */
router.post("/login", companyController.login);

/**
 * @swagger
 * /api/company/logout:
 *   post:
 *     summary: Tizimdan chiqish (Cookie-ni tozalash)
 *     tags: [Company]
 *     responses:
 *       200:
 *         description: Sessiya yakunlandi
 */
router.post("/logout", companyController.logout);

/* ==========================================================================
   2. PASSWORD RESET
   ========================================================================== */

/**
 * @swagger
 * /api/company/send-reset-code:
 *   post:
 *     summary: Parolni tiklash uchun kod yuborish
 *     tags: [Company]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: "hr@globaltech.uz"
 *     responses:
 *       200:
 *         description: Kod yuborildi
 */
router.post("/send-reset-code", companyController.sendResetCode);

/**
 * @swagger
 * /api/company/confirm-reset-password:
 *   post:
 *     summary: Yangi parolni o'rnatish
 *     tags: [Company]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - code
 *               - newPassword
 *             properties:
 *               email:
 *                 type: string
 *               code:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Parol yangilandi
 */
router.post("/confirm-reset-password", companyController.confirmResetPassword);

/* ==========================================================================
   3. PROFILE MANAGEMENT (CRUD)
   ========================================================================== */

/**
 * @swagger
 * /api/company:
 *   get:
 *     summary: Barcha kompaniyalar ro'yxatini olish
 *     tags: [Company]
 *     responses:
 *       200:
 *         description: Kompaniyalar massivi
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 */
router.get("/", companyController.getAll);



/**
 * @swagger
 * /api/company/{id}:
 *   get:
 *     summary: Bitta kompaniya haqida to'liq ma'lumot
 *     tags: [Company]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Kompaniya obyekti
 *       404:
 *         description: Kompaniya topilmadi
 */
router.get("/:id", companyController.getById);

/**
 * @swagger
 * /api/company/{id}:
 *   put:
 *     summary: Kompaniya ma'lumotlarini tahrirlash
 *     tags: [Company]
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
 *               company_name:
 *                 type: string
 *               phone:
 *                 type: string
 *               profileimg:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Yangilanish muvaffaqiyatli
 */
router.put("/:id", upload.single("profileimg"), companyController.update);

/**
 * @swagger
 * /api/company/{id}:
 *   delete:
 *     summary: Kompaniya profilini butunlay o'chirish
 *     tags: [Company]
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
 *         description: Profil o'chirildi
 */
router.delete("/:id", companyController.deleteCompanyModel);

module.exports = router;