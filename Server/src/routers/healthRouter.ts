import express, { type RequestHandler } from "express";
import { getStatus } from "../controllers/healthController";

/**
 * @module healthRouter
 * 
 * This module defines routers for health checks.
 */

const healthRouter = express.Router();

/**
 * @swagger
 * /health/:
 *   get:
 *     summary: Retrieve server status
 *     description: Fetches server status.
 *     responses:
 *       200:
 *         description: Server status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "online"
 *                 db:
 *                   type: string
 *                   example: "online"
 *                 time:
 *                   type: string
 *                   format: date-time
 *                   example: "2025-03-20T13:00:00Z"
 *                 commitSHA:
 *                   type: string
 *                   example: "abc1234"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Server is having trouble"
 *                 err:
 *                   type: object
 */
healthRouter.get("/", getStatus as RequestHandler);

export default healthRouter;
