/**
 * @swagger
 * tags:
 *   name: Talent
 *   description: Talent management API
 */

const express = require("express");
const router = express.Router();

const talentController = require("../controllers/talents.controller");
const upload = require("../middleware/upload");
const { authenticate } = require("../middleware/auth");

/* ======================= REGISTER ======================= */
/**
 * @swagger
 * /api/talent/register:
 *   post:
 *     summary: Register new talent (email verification required)
 *     tags: [Talent]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - first_name
 *               - last_name
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *               city:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Profile image file
 *     responses:
 *       201:
 *         description: Verification code sent to email
 *       400:
 *         description: Email already registered
 *       500:
 *         description: Server error
 */
router.post(
  "/register",
  upload.single("image"),
  talentController.register
);

// /* ======================= SEND VERIFY CODE ======================= */
// /**
//  * @swagger
//  * /api/talent/send-verify-code:
//  *   post:
//  *     summary: Send email verification code
//  *     tags: [Talent]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - email
//  *             properties:
//  *               email:
//  *                 type: string
//  *                 format: email
//  *                 example: john@example.com
//  *     responses:
//  *       200:
//  *         description: Verification code sent to email
//  *       404:
//  *         description: Email not found
//  */
// router.post("/send-verify-code", talentController.sendVerifyCode);

/* ======================= CHECK VERIFY CODE ======================= */
/**
 * @swagger
 * /api/talent/check-verify-code:
 *   post:
 *     summary: Check email verification code
 *     tags: [Talent]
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
 *                 format: email
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Code is valid
 *       400:
 *         description: Invalid or expired code
 */
router.post("/check-verify-code", talentController.checkVerifyCode);

/* ======================= CONFIRM VERIFY EMAIL ======================= */
/**
 * @swagger
 * /api/talent/confirm-verify-email:
 *   post:
 *     summary: Emailni to'liq tasdiqlash va profilni aktiv qilish
 *     tags: [Talent]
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
 *                 format: email
 *                 example: ali@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: Email muvaffaqiyatli tasdiqlandi
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       401:
 *         description: Parol noto'g'ri
 *       404:
 *         description: Foydalanuvchi topilmadi
 *       500:
 *         description: Serverda xatolik
 */
router.post("/confirm-verify-email", talentController.confirmVerifyEmail);

/* ======================= SEND RESET CODE ======================= */
/**
 * @swagger
 * /api/talent/send-reset-code:
 *   post:
 *     summary: Send password reset code to email
 *     tags: [Talent]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Reset code sent to email
 */
router.post("/send-reset-code", talentController.sendResetCode);

/* ======================= CHECK RESET CODE ======================= */
/**
 * @swagger
 * /api/talent/check-reset-code:
 *   post:
 *     summary: Check reset password code
 *     tags: [Talent]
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
 *                 format: email
 *               code:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reset code is valid
 */
router.post("/check-reset-code", talentController.checkResetCode);

/* ======================= CONFIRM RESET PASSWORD ======================= */
/**
 * @swagger
 * /api/talent/confirm-reset-password:
 *   post:
 *     summary: Parolni yangi parolga almashtirish (Token orqali)
 *     description: check-reset-code endpointidan olingan resetToken yordamida foydalanuvchi parolini yangilaydi.
 *     tags: [Talent]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resetToken
 *               - newPassword
 *             properties:
 *               resetToken:
 *                 type: string
 *                 description: "check-reset-code muvaffaqiyatli bo'lganda qaytgan vaqtinchalik JWT token"
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 description: "Foydalanuvchining yangi paroli"
 *                 example: "new_secure_password123"
 *     responses:
 *       200:
 *         description: Parol muvaffaqiyatli yangilandi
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
 *                   example: "Parol muvaffaqiyatli yangilandi. Endi login qilishingiz mumkin."
 *       400:
 *         description: Token noto'g'ri yoki amal qilish muddati tugagan
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Token eskirgan yoki noto'g'ri"
 *       404:
 *         description: Foydalanuvchi topilmadi
 *       500:
 *         description: Serverda kutilmagan xatolik
 */
router.post("/confirm-reset-password", talentController.confirmResetPassword);

/* ======================= LOGIN ======================= */
/**
 * @swagger
 * /api/talent/login:
 *   post:
 *     summary: Login talent (verified email only)
 *     tags: [Talent]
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
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Login successful
 *       403:
 *         description: Email not verified
 */
router.post("/login", talentController.login);

/* ======================= GET ALL ======================= */
/**
 * @swagger
 * /api/talent:
 *   get:
 *     summary: Get all talents
 *     tags: [Talent]
 *     responses:
 *       200:
 *         description: List of talents
 */
router.get("/", talentController.getAll);

/* ======================= SEARCH ======================= */
/**
 * @swagger
 * /api/talent/search:
 *   get:
 *     summary: Search talents
 *     tags: [Talent]
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Search results
 */
router.get("/search", talentController.search);

/* ======================= GET BY ID ======================= */
/**
 * @swagger
 * /api/talent/{id}:
 *   get:
 *     summary: Get talent by ID
 *     tags: [Talent]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Talent data
 */
router.get("/:id", talentController.getById);

/* ======================= UPDATE ======================= */
/**
 * @swagger
 * /api/talent/{id}:
 *   put:
 *     summary: Update talent profile
 *     tags: [Talent]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               city:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Talent updated successfully
 */
router.put(
  "/:id",
  authenticate,
  upload.single("image"),
  talentController.update
);

/* ======================= DELETE ======================= */
/**
 * @swagger
 * /api/talent/{id}:
 *   delete:
 *     summary: Delete talent account
 *     tags: [Talent]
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
 *         description: Talent deleted successfully
 */
router.delete(
  "/:id",
  authenticate,
  talentController.deleteTalent
);

/**
 * @swagger
 * components:
 *   schemas:
 *     Talent:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         first_name:
 *           type: string
 *         last_name:
 *           type: string
 *         email:
 *           type: string
 *         city:
 *           type: string
 *         image:
 *           type: string
 *         is_verified:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

module.exports = router;