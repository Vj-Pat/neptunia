import type { NextFunction, Request, Response } from "express";
import * as jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
const secret = process.env.JWT_SECRET || "test"
/**
 * just verifies if the user's token has expired or not
 *
 * returns json with { error: "Token has expired" } if the token expired
 *
 * @param req - Express request object containing the updated user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */
export async function verifyTokenExpire(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	try {
		const authHeader = req.headers.authorization;

		if (!authHeader || !authHeader.startsWith("Bearer ")) {
			res.status(401).json({ message: "Unauthorized: No token provided" });
			return;
		}

		const token = authHeader.split(" ")[1];

		if (secret && token) {
			jwt.verify(token, secret) as jwt.JwtPayload;
			next();
		} else {
			res.status(401).json({ error: "No token provided or secret not loaded" });
			return;
		}
	} catch (error) {
		if (error instanceof jwt.TokenExpiredError) {
			res.status(401).json({ error: "Token has expired" });
			return;
		}
		res.status(500).json({ message: "Error verifying token", error });
		return;
	}
}
