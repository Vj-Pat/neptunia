import express, { type RequestHandler } from "express";
import {
	getComments,
	addComment,
	updateComment,
	updateUserComments,
	getCommentsByImage,
} from "../controllers/commentsController";
import { expressjwt } from "express-jwt";
import { verifyTokenExpire } from "../controllers/jwtController";
import dotenv from "dotenv";
dotenv.config();
const secret = process.env.JWT_SECRET || "test";
/**
 * @module commentsRouter
 * 
 * This module defines routers for comments.
 */
const commentsRouter = express.Router();

/**
 * @swagger
 * /api/comments:
 *   get:
 *     summary: Retrieve all comments
 *     description: Get a list of all comments stored in the database.
 *     responses:
 *       200:
 *         description: A list of comments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: Unique identifier for the comment
 *                   userId:
 *                     type: string
 *                     description: ID of the user who made the comment
 *                   imageId:
 *                     type: string
 *                     description: ID of the image the comment belongs to
 *                   username:
 *                     type: string
 *                     description: The username of the commenter
 *                   text:
 *                     type: string
 *                     description: The content of the comment
 *                   date:
 *                     type: string
 *                     format: date-time
 *                     description: The date and time when the comment was posted
 *       500:
 *         description: Server error
 */
commentsRouter.get("/comments", getComments);

/**
 * @swagger
 * /api/comments/{imageID}:
 *   get:
 *     summary: Retrieve comments by image ID
 *     description: Fetches comments related to a specific image ID.
 *     parameters:
 *       - in: path
 *         name: imageID
 *         required: true
 *         description: The ID of the image to fetch comments for.
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A list of comments related to the given image ID
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: Unique identifier for the comment
 *                   userId:
 *                     type: string
 *                     description: ID of the user who made the comment
 *                   imageId:
 *                     type: string
 *                     description: ID of the image the comment belongs to
 *                   username:
 *                     type: string
 *                     description: The username of the commenter
 *                   text:
 *                     type: string
 *                     description: The content of the comment
 *                   date:
 *                     type: string
 *                     format: date-time
 *                     description: The date and time when the comment was posted
 *       500:
 *         description: Server error
 */
commentsRouter.get("/comments/:imageID", getCommentsByImage);

/**
 * @swagger
 * /api/comments:
 *   post:
 *     summary: Add a new comment
 *     description: Add a new comment for a specific image.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               imageId:
 *                 type: string
 *               username:
 *                 type: string
 *               text:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Comment added successfully
 *       400:
 *         description: Missing required fields
 */
commentsRouter.post(
	"/comments",
	verifyTokenExpire,
	expressjwt({
		secret: secret,
		algorithms: ["HS256"],
	}),
	addComment as RequestHandler,
);

/**
 * @swagger
 * /api/comment:
 *   put:
 *     summary: Update an existing comment
 *     description: Update the content of an existing comment.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               _id:
 *                 type: string
 *               text:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Comment updated successfully
 *       400:
 *         description: Missing required fields
 */
commentsRouter.put("/comment", updateComment as RequestHandler);

/**
 * @swagger
 * /api/comments/update-username:
 *   put:
 *     summary: Update username for all comments of a user
 *     description: Update the username of a user in all their comments.
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         description: The userId whose comments are to be updated.
 *       - in: query
 *         name: username
 *         required: true
 *         description: The new username.
 *     responses:
 *       200:
 *         description: Username updated for all comments of the user
 *       400:
 *         description: Missing required parameters
 */
commentsRouter.put(
	"/comments/update-username",
	updateUserComments as RequestHandler,
);

export default commentsRouter;
