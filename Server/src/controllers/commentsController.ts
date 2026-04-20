import type { Request, Response } from "express";
import postComment from "../../models/PostComment";
import cache from "memory-cache";

/**
 * Retrieves all comments from the database and sends them as a JSON response.
 * If there is a cached version of those comments in the memory-cache, get it from there instead.
 *
 * @param req - Express request object.
 * @param res - Express response object used to send back the comments or handle errors.
 */
async function getComments(req: Request, res: Response) {
	try {
		let comments = cache.get("All-Comments");
		if (!comments) {
			comments = await postComment.find();
			cache.put("All-Comments", comments, 86400);
		}
		res.json(comments);
	} catch (error) {
		res.status(500).json({ message: "Error getting comments", error });
	}
}

/**
 * Retrieves comments associated with a specific image.
 *
 * @param {Request} req - The request object containing the image ID in the body.
 * @param {Response} res - The response object used to send back the comments or an error message.
 */
async function getCommentsByImage(req: Request, res: Response) {
	try {
		const imageId = req.params.imageID;
		const comments = await postComment.find({ imageId: imageId });
		res.json(comments);
	} catch (error) {
		res.status(500).json({ message: "Error getting comments", error });
	}
}

/**
 * Adds a new comment to the database.
 *
 * @param req - Express request object containing the comment details.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
async function addComment(req: Request, res: Response) {
	try {
		const { userId, imageId, username, text, date } = req.body;

		if (
			userId == null ||
			imageId == null ||
			username == null ||
			text == null ||
			date == null
		) {
			res.status(400).json({
				message: "userId, imageId, username, text and date are required",
			});
		} else {
			const newComment = new postComment({
				userId,
				imageId,
				username,
				text,
				date,
			});

			await newComment.save();

			res.status(201).json({
				message: "Comment added successfully!",
				comment: newComment,
			});
		}
	} catch (error) {
		res.status(500).json({ message: "Error adding comment", error });
	}
}

/**
 * Updates an existing comment in the database.
 *
 * @param req - Express request object containing the updated comment details.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
async function updateComment(req: Request, res: Response) {
	try {
		const { _id, text, date } = req.body;

		if (_id == null || text == null || date == null) {
			res.status(400).json({ message: "_id, text, date are required" });
		} else {
			const update = { text: text };

			await postComment.findOneAndUpdate({ _id: _id }, update);

			res.status(200).json({
				message: "Comment updated successfully!",
				update,
			});
		}
	} catch (error) {
		res.status(500).json({ message: "Error updating comment", error });
	}
}

/**
 * Updates the username of all comments for a given user in the database.
 *
 * @param req - Express request object containing the userId and new username in the query.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
async function updateUserComments(req: Request, res: Response) {
	try {
		const userId = req.query.userId;
		const username = req.query.username;

		if (userId == null || username == null) {
			res.status(400).json({ message: "userId and username are required" });
		} else {
			await postComment.updateMany({ userId: userId }, { username: username });

			res.status(200).json({
				message: `Username updated successfully for ${userId} for all their comments`,
			});
		}
	} catch (error) {
		res.status(500).json({ message: "Error updating usernames", error });
	}
}

export {
	getComments,
	addComment,
	updateComment,
	updateUserComments,
	getCommentsByImage,
};
