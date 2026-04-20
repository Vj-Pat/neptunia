import request from "supertest";
import express from "express";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"; // Replace Jest imports with Vitest
import type { Express } from "express-serve-static-core";
import commentsRouter from "../src/routers/commentsRouter";
import postComment from "../models/PostComment";
import jwt from "jsonwebtoken";
import cache from "memory-cache";

let jwtToken = "";

// Mock the PostComment model
vi.mock("../models/PostComment");

describe("Comments API Tests", () => {
	let app: Express;

	beforeAll(() => {
		app = express();
		app.use(express.json());
		app.use("/api", commentsRouter);
		jwtToken = jwt.sign(
			{ userId: "12345" }, // Payload must be an object, not a string
			"test", // Secret key
			{
				expiresIn: "300s", // Token expires in 5 minutes
				algorithm: "HS256", // Signing algorithm
			},
		);
	});
	afterEach(() => {
		cache.clear();
	});

	it("should give 200 and GET all comments", async () => {
		const mockComments: Array<{
			userId: string;
			imageId: string;
			username: string;
			text: string;
		}> = [
			{
				userId: "alice@email.com",
				imageId: "01bs",
				username: "Alice",
				text: "Hello",
			},
		];

		(
			postComment.find as vi.MockedFunction<typeof postComment.find>
		).mockResolvedValue(mockComments);

		const response = await request(app).get("/api/comments");

		expect(response.statusCode).toBe(200);
		expect(response.body).toEqual(mockComments);
	});

	it("should give 500 and get error msg", async () => {
		(
			postComment.find as vi.MockedFunction<typeof postComment.find>
		).mockRejectedValue(new Error("Database Error"));

		const response = await request(app).get("/api/comments");

		expect(response.statusCode).toBe(500);
		expect(response.body).toEqual({
			message: "Error getting comments",
			error: expect.any(Object),
		});
	});

	it("should give 200 and get all comments for a given imageID", async () => {
		const mockComments: Array<{
			userId: string;
			imageId: string;
			username: string;
			text: string;
		}> = [
			{
				userId: "alice@email.com",
				imageId: "01bs",
				username: "Alice",
				text: "Hello",
			},
			{
				userId: "alice2@email.com",
				imageId: "01br",
				username: "Alice_the_chosen_one",
				text: "Hello<3",
			},
		];
		(
			postComment.find as vi.MockedFunction<typeof postComment.find>
		).mockResolvedValue(
			mockComments.filter((comment) => comment.imageId === "01bs"),
		);

		const response = await request(app).get("/api/comments/01bs");

		expect(response.statusCode).toBe(200);
		expect(response.body).toEqual([mockComments[0]]);
	});

	it("should give 500 with an error message", async () => {
		(
			postComment.find as vi.MockedFunction<typeof postComment.find>
		).mockRejectedValue(new Error("Database Error"));

		const response = await request(app).get("/api/comments/asd");

		expect(response.statusCode).toBe(500);
		expect(response.body).toEqual({
			message: "Error getting comments",
			error: expect.any(Object),
		});
	});

	it("should give 201 and POST a new comment", async () => {
		const comment = {
			userId: "alice@email.com",
			imageId: "012b",
			username: "Alice",
			text: "Hello",
			date: "2025-02-15T12:34:56.789Z",
		};

		(
			postComment.create as vi.MockedFunction<typeof postComment.create>
		).mockResolvedValue([new postComment(comment)]);
		const response = await request(app)
			.post("/api/comments")
			.set({ authorization: `Bearer ${jwtToken}` })
			.send(comment);
		expect(response.statusCode).toBe(201);
		expect(response.body).toHaveProperty("message");
		expect(response.body).toEqual({
			message: "Comment added successfully!",
		});
	});

	it("should give 400 bad request", async () => {
		const comment = {
			userId: "alice@email.com",
			imageId: "012b",
			username: "Alice",
			text: "Hello",
		};

		const response = await request(app)
			.post("/api/comments")
			.set("Authorization", `Bearer ${jwtToken}`)
			.send(comment);

		expect(response.body).toEqual({
			message: "userId, imageId, username, text and date are required",
		});
	});

	it("should give 500 and return an error message when the database fails", async () => {
		const comment = {
			userId: "alice@email.com",
			imageId: "012b34",
			username: "Alice",
			text: "Hello",
			date: "2025-02-15T12:34:56.789Z",
		};

		vi.spyOn(postComment.prototype, "save").mockRejectedValue(
			new Error("Database Error"),
		);

		const response = await request(app)
			.post("/api/comments")
			.set({ authorization: `Bearer ${jwtToken}` })
			.send(comment);

		expect(response.statusCode).toBe(500);
		expect(response.body).toEqual({
			message: "Error adding comment",
			error: expect.any(Object),
		});
	});

	it("should return 200 and update the comment successfully", async () => {
		const updateData = {
			_id: "12345",
			imageId: "012b4",
			text: "Updated text",
			date: "2025-02-15T12:34:56.789Z",
		};

		(
			postComment.findOneAndUpdate as vi.MockedFunction<
				typeof postComment.findOneAndUpdate
			>
		).mockResolvedValue(updateData);

		const response = await request(app).put("/api/comment").send(updateData);

		expect(response.statusCode).toBe(200);
		expect(response.body).toEqual({
			message: "Comment updated successfully!",
			update: { text: updateData.text },
		});
	});

	it("should return 400 if required fields are missing", async () => {
		const updateData = { text: "Updated text" };

		const response = await request(app).put("/api/comment").send(updateData);

		expect(response.statusCode).toBe(400);
		expect(response.body).toEqual({
			message: "_id, text, date are required",
		});
	});

	it("should return 500 if database update fails", async () => {
		const updateData = {
			_id: "12345",
			text: "Updated text",
			date: "2025-02-15T12:34:56.789Z",
		};

		(
			postComment.findOneAndUpdate as vi.MockedFunction<
				typeof postComment.findOneAndUpdate
			>
		).mockRejectedValue(new Error("Database Error"));

		const response = await request(app).put("/api/comment").send(updateData);

		expect(response.statusCode).toBe(500);
		expect(response.body).toEqual({
			message: "Error updating comment",
			error: expect.any(Object),
		});
	});

	it("should return 200 and update the username for all comments of the user", async () => {
		const userId = "alice@email.com";
		const username = "AliceUpdated";

		(
			postComment.updateMany as vi.MockedFunction<typeof postComment.updateMany>
		).mockResolvedValue({
			modifiedCount: 1,
			acknowledged: false,
			matchedCount: 0,
			upsertedCount: 0,
			upsertedId: null,
		});

		const response = await request(app)
			.put("/api/comments/update-username")
			.query({ userId, username });

		expect(response.statusCode).toBe(200);
		expect(response.body).toEqual({
			message: `Username updated successfully for ${userId} for all their comments`,
		});
	});

	it("should return 400 if userId or username are missing in the query", async () => {
		const response = await request(app)
			.put("/api/comments/update-username")
			.query({ userId: "alice@email.com" });

		expect(response.statusCode).toBe(400);
		expect(response.body).toEqual({
			message: "userId and username are required",
		});
	});

	it("should return 500 if database update fails", async () => {
		const userId = "alice@email.com";
		const username = "AliceUpdated";

		(
			postComment.updateMany as vi.MockedFunction<typeof postComment.updateMany>
		).mockRejectedValue(new Error("Database Error"));

		const response = await request(app)
			.put("/api/comments/update-username")
			.query({ userId, username });

		expect(response.statusCode).toBe(500);
		expect(response.body).toEqual({
			message: "Error updating usernames",
			error: expect.any(Object),
		});
	});
});
