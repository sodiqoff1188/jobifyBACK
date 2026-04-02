const express = require("express");
const router = express.Router();
const jobAppController = require("../controllers/job_applications.controller");
const upload = require("../middleware/upload");
const { authenticate, authorizeRoles } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: JobApplications
 *   description: Job Application management API
 */

/**
 * @swagger
 * /api/job-applications:
 *   post:
 *     summary: Create a new job application (Talent only)
 *     tags: [JobApplications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - job_id
 *               - talent_id
 *             properties:
 *               job_id:
 *                 type: integer
 *                 example: 1
 *               talent_id:
 *                 type: integer
 *                 example: 2
 *               cover_letter:
 *                 type: string
 *                 example: "I am very interested in this position..."
 *               resume:
 *                 type: string
 *                 format: binary
 *                 description: Resume file (PDF, DOC, DOCX)
 *     responses:
 *       201:
 *         description: Job application created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post("/", authenticate, upload.single("resume"), jobAppController.create);

/**
 * @swagger
 * /api/job-applications:
 *   get:
 *     summary: Get all job applications (Company only)
 *     tags: [JobApplications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of job applications
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get("/", authenticate,jobAppController.getAll);

/**
 * @swagger
 * /api/job-applications/{id}:
 *   get:
 *     summary: Get job application by ID (Company only)
 *     tags: [JobApplications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Job application data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job application not found
 *       500:
 *         description: Server error
 */
router.get("/:id", authenticate, jobAppController.getById);

/**
 * @swagger
 * /api/job-applications/{id}:
 *   put:
 *     summary: Update a job application (Company only, for status update)
 *     tags: [JobApplications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 example: approved
 *     responses:
 *       200:
 *         description: Job application updated successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job application not found
 *       500:
 *         description: Server error
 */
router.put("/:id", authenticate,  upload.single("resume"), jobAppController.update);

/**
 * @swagger
 * /api/job-applications/{id}:
 *   delete:
 *     summary: Delete a job application (Company only)
 *     tags: [JobApplications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Job application deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job application not found
 *       500:
 *         description: Server error
 */
router.delete("/:id", authenticate, jobAppController.deleteApplication);

module.exports = router;
