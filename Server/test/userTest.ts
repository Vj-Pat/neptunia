import request from "supertest";
import express, { type Request, type Response } from "express";
import { beforeAll, describe, expect, it, vi } from "vitest"; // Replace Jest imports with Vitest
import userRouter from "../src/routers/userRouter";
import {
	addUser,
	allUsers,
	banUser,
	getBanStatus,
	getUserAdmin,
	updateUser,
} from "../src/controllers/userController";

// Mock the userController functions
vi.mock("../src/controllers/userController");

describe("User Controller Tests", () => {
	let app: express.Express;

	beforeAll(() => {
		app = express();
		app.use(express.json());
		app.use("/api", userRouter);
	});

	it("should add a new user successfully", async () => {
		const mockUser = {
			_id: "1",
			email: "alice@example.com",
			name: "Alice",
			description: "A user description",
			__v: 0,
		};

		(addUser as vi.MockedFunction<typeof addUser>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(201).json({
					message: "User added successfully",
					user: mockUser,
				});
			},
		);

		const response = await request(app).post("/api/user").send({
			token: "sadfjhsakgbdjhsa",
		});

		expect(response.statusCode).toBe(201);
		expect(response.body.message).toBe("User added successfully");
		expect(response.body.user).toEqual(mockUser);
	});

	it("should handle errors when adding a user", async () => {
		(addUser as vi.MockedFunction<typeof addUser>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(500).json({
					message: "Error adding user",
				});
			},
		);
		const response = await request(app).post("/api/user").send({
			token: "sadfjhsakgbdjhsa",
		});

		expect(response.statusCode).toBe(500);
		expect(response.body.message).toBe("Error adding user");
	});

	it("should update a user successfully", async () => {
		const mockUpdatedUser = {
			_id: "1",
			email: "alice@example.com",
			name: "Alice Updated",
			description: "Updated description",
			__v: 0,
		};

		(updateUser as vi.MockedFunction<typeof updateUser>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(200).json({
					message: "User updated successfully",
					result: mockUpdatedUser,
				});
			},
		);

		const response = await request(app).put("/api/user").send({
			email: "alice@example.com",
			name: "Alice Updated",
			description: "Updated description",
		});

		expect(response.statusCode).toBe(200);
		expect(response.body.message).toBe("User updated successfully");
		expect(response.body.result).toEqual(mockUpdatedUser);
	});

	it("should return 404 when updating a non-existent user", async () => {
		(updateUser as vi.MockedFunction<typeof updateUser>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(404).json({ message: "User not found" });
			},
		);
		const response = await request(app).put("/api/user").send({
			email: "nonexistent@example.com",
			name: "Non-existent User",
			description: "Description",
		});

		expect(response.statusCode).toBe(404);
		expect(response.body.message).toBe("User not found");
	});

	it("should handle errors when updating a user", async () => {
		(updateUser as vi.MockedFunction<typeof updateUser>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(500).json({ message: "Error updating user" });
			},
		);

		const response = await request(app).put("/api/user").send({
			email: "alice@example.com",
			name: "Alice Updated",
			description: "Updated description",
		});

		expect(response.statusCode).toBe(500);
		expect(response.body.message).toBe("Error updating user");
	});

	it("should return if the user is an admin or not", async () => {
		const mockUpdatedUser = {
			_id: "1",
			email: "alice@example.com",
			name: "Alice Updated",
			description: "Updated description",
			admin: true,
			__v: 0,
		};

		(getUserAdmin as vi.MockedFunction<typeof getUserAdmin>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(200).json({
					admin: true,
				});
			},
		);

		const response = await request(app).get(
			"/api/user/admin/alice@example.com",
		);

		expect(response.statusCode).toBe(200);
		expect(response.body.admin).toBe(true);
	});

	it("should return all users", async () => {
		const mockUser = {
			_id: "1",
			email: "alice@example.com",
			name: "Alice",
			description: "A user description",
			__v: 0,
		};

		(allUsers as vi.MockedFunction<typeof allUsers>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(200).json({
					users: [
						{
							_id: "1",
							email: "alice@example.com",
							name: "Alice",
							description: "A user description",
							__v: 0,
						},
					],
				});
			},
		);

		const response = await request(app).get("/api/users").send({});

		expect(response.statusCode).toBe(200);
		expect(response.body.users).toStrictEqual([
			{
				_id: "1",
				email: "alice@example.com",
				name: "Alice",
				description: "A user description",
				__v: 0,
			},
		]);
	});

	it("should return a boolean of the user's ban status", async () => {
		(getBanStatus as vi.MockedFunction<typeof getBanStatus>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(200).json({
					banned: true,
				});
			},
		);

		const response = await request(app).get(
			"/api/user/ban/something@gmail.com",
		);

		expect(response.statusCode).toBe(200);
		expect(response.body.banned).toStrictEqual(true);
	});

	it("should ban a user", async () => {
		const mockUser = {
			_id: "1",
			email: "alice@example.com",
			name: "Alice",
			description: "A user description",
			banned: true,
			__v: 0,
		};

		(banUser as vi.MockedFunction<typeof banUser>).mockImplementation(
			async (req: Request, res: Response): Promise<Response> => {
				return res.status(200).json({
					user: {
						_id: "1",
						email: "alice@example.com",
						name: "Alice",
						description: "A user description",
						banned: true,
						__v: 0,
					},
				});
			},
		);

		const response = await request(app).put("/api/user/ban/alice@example.com");

		expect(response.statusCode).toBe(200);
		expect(response.body.user).toStrictEqual({
			_id: "1",
			email: "alice@example.com",
			name: "Alice",
			description: "A user description",
			banned: true,
			__v: 0,
		});
	});
});
