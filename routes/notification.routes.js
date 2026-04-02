const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notification.controller");
const { authenticate } = require("../middleware/auth"); // Token tekshiruvi

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Notification management API (Email and System)
 */

/**
 * @swagger
 * /api/notifications:
 *   post:
 *     summary: Send a notification to a Talent or Company (via Email and DB)
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - message
 *             properties:
 *               talent_id:
 *                 type: integer
 *                 example: 5
 *               company_id:
 *                 type: integer
 *                 example: 2
 *               title:
 *                 type: string
 *                 example: "New Job Available!"
 *               message:
 *                 type: string
 *                 example: "A new frontend developer position matches your skills."
 *               type:
 *                 type: string
 *                 example: "job"
 *     responses:
 *       201:
 *         description: Notification sent successfully via Email and saved to DB
 *       400:
 *         description: Validation error (Provide either talent_id or company_id)
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Recipient not found
 */
router.post("/", notificationController.sendNotification);

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get all notifications for a Talent or Company
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: talent_id
 *         schema:
 *           type: integer
 *         description: Filter notifications by Talent ID
 *       - in: query
 *         name: company_id
 *         schema:
 *           type: integer
 *         description: Filter notifications by Company ID
 *     responses:
 *       200:
 *         description: List of notifications
 *       401:
 *         description: Unauthorized
 */
router.get("/", notificationController.getUserNotifications);

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   put:
 *     summary: Mark a notification as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Notification marked as read
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Notification not found
 */
router.put("/:id/read", notificationController.markAsRead);

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     summary: Delete a notification by ID
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Notification deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Notification not found
 */
router.delete("/:id", authenticate, notificationController.deleteNotification);

module.exports = router;