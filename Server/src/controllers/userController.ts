import type { Request, Response } from "express";
import {
	updateUserByEmail,
	saveUser,
	getAdmin,
	getAllUsers,
	updateUserBanned,
	getBanned,
} from "../../models/User";
import type { User } from "../types/user";
import * as jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
const secret = process.env.JWT_SECRET || "test";

/**
 * Adds a new user to the database.
 *
 * @param req - Express request object containing the user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */

export async function addUser(req: Request, res: Response) {
	try {
		const { token } = req.body;

		if (!token) {
			return res.status(400).json({ message: "Token is required" });
		}

		const response = await fetch("https://www.googleapis.com/userinfo/v2/me", {
			// biome-ignore lint/style/useNamingConvention: <Authorization must be like that>
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!response.ok) {
			return res
				.status(response.status)
				.json({ message: "Failed to fetch user info" });
		}

		const user: User = await response.json();

		// Save the user
		const savedUser = await saveUser(
			user.email,
			user.name,
			"New user description",
		);

		if (secret) {
			const jwtToken = jwt.sign(user, secret, {
				expiresIn: "30m",
				algorithm: "HS256",
			});
			return res.status(201).json({
				message: "User added successfully",
				user: savedUser,
				photo: user.picture,
				token: jwtToken,
			});
		}
		res.status(404).json({ token: process.env.SECRET });
	} catch (error) {
		console.error("Error adding user:", error);
		return res.status(500).json({
			message: "Error adding user",
			error: error instanceof Error ? error.message : error,
		});
	}
}

/**
 * Updates an existing user's details.
 *
 * @param req - Express request object containing the updated user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
export async function updateUser(req: Request, res: Response) {
	try {
		const { email, name, description } = req.body;

		// Update the user
		const result = await updateUserByEmail(email, name, description);

		if (result === null) {
			return res.status(404).json({ message: "User not found" });
		}

		//  return the updated user data
		res.status(200).json({ message: "User updated successfully", result });
	} catch (error) {
		res.status(500).json({ message: "Error updating user", error });
	}
}

/**
 * Gets a boolean of if the user is an admin or not
 *
 * @param req - Express request object containing the updated user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
export async function getUserAdmin(req: Request, res: Response) {
	try {
		const email = req.params.email as string;

		// Update the user
		const result = await getAdmin(email);

		if (result === null) {
			return res.status(404).json({ message: "User not found" });
		}
		//  return the updated user data
		res.status(200).json({ admin: result });
	} catch (error) {
		res
			.status(500)
			.json({ message: "Error fetching user admin status", error });
	}
}

/**
 * get all users
 *
 * @param req - Express request object containing the updated user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
export async function allUsers(req: Request, res: Response) {
	try {
		// Update the user
		const result = await getAllUsers();

		if (result === null) {
			return res.status(404).json({ message: "No users in the database" });
		}
		//  return the updated user data
		res.status(200).json({ users: result });
	} catch (error) {
		res
			.status(500)
			.json({ message: "Error fetching user admin status", error });
	}
}

/**
 * updates the user's banned status
 *
 * @param req - Express request object containing the updated user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
export async function banUser(req: Request, res: Response) {
	try {

		const email = req.params.email as string;
		// Update the user
		const result = await updateUserBanned(email)

		if (result === null) {
			return res.status(404).json({ message: "No users in the database" });
		}
		//  return the updated user data
		res.status(200).json({ user: result });
	} catch (error) {
		res
			.status(500)
			.json({ message: "Error updating user ban status", error });
	}
}

/**
 * Gets a boolean of if the user is banned or not
 *
 * @param req - Express request object containing the updated user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
export async function getBanStatus(req: Request, res: Response) {
	try {

		const email = req.params.email as string;
		// Update the user
		const result = await getBanned(email)

		if (result === null) {
			return res.status(404).json({ message: "No users in the database" });
		}
		//  return the updated user data
		res.status(200).json({ banned: result });
	} catch (error) {
		res
			.status(500)
			.json({ message: "Error fetching user ban status", error });
	}
}
