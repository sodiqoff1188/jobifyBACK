const express = require("express");
const router = express.Router();
const contactController = require("../controllers/contacts.controller");

/**
 * @swagger
 * tags:
 *   name: Contact
 *   description: Contact messages API
 */

/**
 * @swagger
 * /api/contacts:
 *   post:
 *     summary: Send a contact message
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - message
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               message:
 *                 type: string
 *                 example: I want to know more about your services.
 *     responses:
 *       201:
 *         description: Message sent successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post("/", contactController.create);

/**
 * @swagger
 * /api/contacts:
 *   get:
 *     summary: Get all contact messages
 *     tags: [Contact]
 *     responses:
 *       200:
 *         description: List of contact messages
 *       500:
 *         description: Server error
 */
router.get("/", contactController.getAll);

/**
 * @swagger
 * /api/contacts/{id}:
 *   get:
 *     summary: Get contact message by ID
 *     tags: [Contact]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Contact message data
 *       404:
 *         description: Contact message not found
 *       500:
 *         description: Server error
 */
router.get("/:id", contactController.getById);

/**
 * @swagger
 * /api/contacts/{id}:
 *   put:
 *     summary: Update a contact message
 *     tags: [Contact]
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
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Doe
 *               email:
 *                 type: string
 *                 example: jane@example.com
 *               message:
 *                 type: string
 *                 example: Updated message content.
 *     responses:
 *       200:
 *         description: Contact message updated successfully
 *       404:
 *         description: Contact message not found
 *       500:
 *         description: Server error
 */
router.put("/:id", contactController.update);

/**
 * @swagger
 * /api/contacts/{id}:
 *   delete:
 *     summary: Delete a contact message
 *     tags: [Contact]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Contact message deleted successfully
 *       404:
 *         description: Contact message not found
 *       500:
 *         description: Server error
 */
router.delete("/:id", contactController.deleteContact);

module.exports = router;
