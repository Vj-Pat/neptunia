import express, { type RequestHandler } from "express";
import {
	addUser,
	allUsers,
	banUser,
	getBanStatus,
	getUserAdmin,
	updateUser,
} from "../controllers/userController";

/**
 * @module userRouter
 *
 * This module defines routers for Users.
 */
const userRouter = express.Router();

/**
 * @swagger
 * /api/user:
 *   post:
 *     summary: Add a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Name of the user
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email of the user
 *     responses:
 *       200:
 *         description: User added successfully
 */
userRouter.post("/user", addUser as unknown as RequestHandler);

/**
 * @swagger
 * /api/user:
 *   put:
 *     summary: Update an existing user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 description: ID of the user to update
 *               name:
 *                 type: string
 *                 description: Updated name of the user
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Updated email of the user
 *     responses:
 *       200:
 *         description: User updated successfully
 */
userRouter.put("/user", updateUser as RequestHandler);

/**
 * @swagger
 * /api/user/admin/{email}:
 *   get:
 *     summary: Retrieve admin status of a user by email
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email of the user to check admin status
 *     responses:
 *       200:
 *         description: Successfully retrieved admin status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 admin:
 *                   type: boolean
 *                   description: Indicates if the user is an admin
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User not found
 *       500:
 *         description: Server error while fetching user admin status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Error fetching user admin status
 *                 error:
 *                   type: string
 *                   description: Detailed error message
 */
userRouter.get("/user/admin/:email", getUserAdmin as RequestHandler);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Retrieve a list of all users
 *     responses:
 *       200:
 *         description: Successfully retrieved list of users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   description: List of users
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Unique identifier of the user
 *                       email:
 *                         type: string
 *                         format: email
 *                         description: Email of the user
 *                       name:
 *                         type: string
 *                         description: Name of the user
 *                       description:
 *                         type: string
 *                         description: Short description of the user
 *                       admin:
 *                         type: boolean
 *                         description: Indicates if the user has admin privileges
 *                       banned:
 *                         type: boolean
 *                         description: Indicates if the user is banned
 *       404:
 *         description: No users found in the database
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: No users in the database
 *       500:
 *         description: Server error while fetching users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Error fetching user admin status
 *                 error:
 *                   type: string
 *                   description: Detailed error message
 */
userRouter.get("/users", allUsers as RequestHandler);

/**
 * @swagger
 * /api/user/ban/{email}:
 *   get:
 *     summary: Retrieve ban status of a user by email
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email of the user to check ban status
 *     responses:
 *       200:
 *         description: Successfully retrieved ban status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 banned:
 *                   type: boolean
 *                   description: Indicates if the user is banned
 *       404:
 *         description: User not found in the database
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: No users in the database
 *       500:
 *         description: Server error while fetching user ban status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Error fetching user ban status
 *                 error:
 *                   type: string
 *                   description: Detailed error message
 */
userRouter.get("/user/ban/:email", getBanStatus as RequestHandler);

/**
 * @swagger
 * /api/user/ban/{email}:
 *   put:
 *     summary: Update the banned status of a user
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email of the user whose banned status needs to be updated
 *     responses:
 *       200:
 *         description: Successfully updated user ban status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       description: Unique identifier of the user
 *                     email:
 *                       type: string
 *                       format: email
 *                       description: Email of the user
 *                     name:
 *                       type: string
 *                       description: Name of the user
 *                     description:
 *                       type: string
 *                       description: Short description of the user
 *                     admin:
 *                       type: boolean
 *                       description: Indicates if the user has admin privileges
 *                     banned:
 *                       type: boolean
 *                       description: Indicates if the user is banned
 *       404:
 *         description: User not found in the database
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: No users in the database
 *       500:
 *         description: Server error while updating user ban status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Error updating user ban status
 *                 error:
 *                   type: string
 *                   description: Detailed error message
 */
userRouter.put("/user/ban/:email", banUser as RequestHandler);


export default userRouter;
