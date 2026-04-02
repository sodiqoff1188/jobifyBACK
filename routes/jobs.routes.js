const express = require("express");
const router = express.Router();
const jobController = require("../controllers/jobs.controller");
const { authenticate } = require("../middleware/auth"); // Token tekshiruvi

/**
 * @swagger
 * tags:
 *   name: Jobs
 *   description: Job management API
 */

/**
 * @swagger
 * /api/jobs:
 *   post:
 *     summary: Create a new job
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - company_id
 *               - occupation
 *             properties:
 *               company_id:
 *                 type: integer
 *                 example: 1
 *               occupation:
 *                 type: string
 *                 example: Frontend Developer
 *               specialty:
 *                 type: string
 *                 example: React.js
 *               job_type:
 *                 type: string
 *                 example: Full-time
 *               workplace_type:
 *                 type: string
 *                 example: Remote
 *               salary_min:
 *                 type: integer
 *                 example: 500
 *               salary_max:
 *                 type: integer
 *                 example: 1200
 *               description:
 *                 type: string
 *                 example: We are looking for a skilled frontend developer
 *               location:
 *                 type: string
 *                 example: Tashkent, Uzbekistan
 *               skills:
 *                 type: string
 *                 example: HTML, CSS, JavaScript, React
 *     responses:
 *       201:
 *         description: Job created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post("/", authenticate, jobController.create);

/**
 * @swagger
 * /api/jobs:
 *   get:
 *     summary: Get all jobs
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of jobs
 *       401:
 *         description: Unauthorized
 */
router.get("/", jobController.getAll);

/**
 * @swagger
 * /api/jobs/search:
 *   get:
 *     summary: Search jobs by keyword
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         example: frontend
 *     responses:
 *       200:
 *         description: Search results
 *       401:
 *         description: Unauthorized
 */
router.get("/search", jobController.search);

/**
 * @swagger
 * /api/jobs/my-skills:
 *   get:
 *     summary: Get jobs matching the logged-in talent's skills
 *     description: >
 *       Returns jobs matching the skills of the logged-in talent user.
 *       Optionally filter by company ID using query parameter `company_id`.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []  # JWT token required
 *     parameters:
 *       - in: query
 *         name: company_id
 *         schema:
 *           type: integer
 *         required: false
 *         description: Filter jobs by a specific company ID (optional)
 *     responses:
 *       200:
 *         description: List of jobs matching talent's skills
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 count:
 *                   type: integer
 *                 jobs:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       skills:
 *                         type: string
 *                       company_id:
 *                         type: integer
 *                       company:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           name:
 *                             type: string
 *       401:
 *         description: Unauthorized (token missing or invalid)
 *       403:
 *         description: Forbidden (if non-talent user tries to access)
 *       404:
 *         description: Talent not found
 *       500:
 *         description: Server error
 */
router.get("/my-skills", authenticate, jobController.searchBySkillAndCompany);

/**
 * @swagger
 * /api/jobs/company/{company_id}:
 *   get:
 *     summary: Get jobs by company ID
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: company_id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Jobs of the company
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Company not found
 */
router.get("/company/:company_id", authenticate, jobController.getByCompany);

/**
 * @swagger
 * /api/jobs/{id}:
 *   get:
 *     summary: Get job by ID
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 10
 *     responses:
 *       200:
 *         description: Job data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job not found
 */
router.get("/:id", authenticate, jobController.getById);

/**
 * @swagger
 * /api/jobs/{id}:
 *   put:
 *     summary: Update job by ID
 *     tags: [Jobs]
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
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Job updated successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job not found
 */
router.put("/:id", authenticate, jobController.update);

/**
 * @swagger
 * /api/jobs/{id}:
 *   delete:
 *     summary: Delete job by ID
 *     tags: [Jobs]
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
 *         description: Job deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job not found
 */
router.delete("/:id", authenticate, jobController.deleteJob);

module.exports = router;
