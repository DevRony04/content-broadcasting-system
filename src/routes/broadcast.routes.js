import { Router } from 'express';
import { getLiveContent, getLiveContentBySubject } from '../controllers/broadcast.controller.js';

const router = Router();

// PUBLIC — no authentication required

/**
 * @swagger
 * /api/broadcast/live/{teacherId}:
 *   get:
 *     summary: Get live content for a teacher
 *     tags: [Broadcast]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Teacher ID
 *     responses:
 *       200:
 *         description: Live broadcast content retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Not Found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/live/:teacherId', getLiveContent);

/**
 * @swagger
 * /api/broadcast/live/{teacherId}/{subject}:
 *   get:
 *     summary: Get live content for a teacher by subject
 *     tags: [Broadcast]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Teacher ID
 *       - in: path
 *         name: subject
 *         required: true
 *         schema:
 *           type: string
 *         description: Subject name
 *     responses:
 *       200:
 *         description: Live broadcast content for subject retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Not Found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/live/:teacherId/:subject', getLiveContentBySubject);

export default router;
