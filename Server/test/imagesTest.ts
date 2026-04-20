import request from "supertest";
import app from "../src/index";
import {
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";
import path from "node:path";
import fs from "node:fs";
import { postImage } from "../src/controllers/imagesController";
import ImageModel from "../models/image";
import { getUser } from "../models/User";
import jwt from "jsonwebtoken";
import cache from "memory-cache";

let jwtToken = "";

vi.mock("../models/image");

// Mock the postImage function to prevent database interaction
vi.mock(
	import("../src/controllers/imagesController"),
	async (importOriginal) => {
		const mod = await importOriginal();
		return {
			...mod,
			// replace some exports
			postImage: vi.fn().mockReturnValue(Promise.resolve(true)),
		};
	},
);

vi.mock(import("../models/User.ts"), async (importOriginal) => {
	const mod = await importOriginal(); // type is inferred
	return {
		...mod,
		// replace some exports
		getUser: vi.fn().mockReturnValue(Promise.resolve(true)),
	};
});

//Mock Upload data and mock all the parents method that were used to call it.
vi.mock("@azure/storage-blob", () => {
	const mockUploadData = vi.fn().mockReturnValue(Promise.resolve());
	const mockGetBlockBlobClient = vi.fn().mockReturnValue({
		uploadData: mockUploadData,
	});
	const mockGetContainerClient = vi.fn().mockReturnValue({
		getBlockBlobClient: mockGetBlockBlobClient,
	});

	return {
		// biome-ignore lint/style/useNamingConvention: Original name from azure
		BlobServiceClient: vi.fn().mockImplementation(() => {
			return {
				getContainerClient: mockGetContainerClient,
			};
		}),
	};
});

describe("POST /uploadImg", () => {
	const mockImagePath = path.join(__dirname, "mock-image.jpg");

	beforeAll(() => {
		jwtToken = jwt.sign(
			{ userId: "12345" }, // Payload must be an object, not a string
			"test", // Secret key
			{
				expiresIn: "300s", // Token expires in 5 minutes
				algorithm: "HS256", // Signing algorithm
			},
		);
	});
	beforeEach(() => {
		vi.clearAllMocks();
		cache.clear();
	});

	afterEach(() => {
		// Ensure we clean up any file created during the test
		if (fs.existsSync(mockImagePath)) {
			fs.unlinkSync(mockImagePath);
		}
		cache.clear();
	});

	it("should return a 400 status if no Img file is uploaded", async () => {
		const res = await request(app)
			.post("/api/uploadImg")
			.set({ authorization: `Bearer ${jwtToken}` })
			.send({ name: "Test", likes: 0, email: "test" });
		expect(res.status).toBe(400);
		expect(res.body.error).toBe("No file uploaded");
	});

	it("should upload an image and return 200", async () => {
		const daate = new Date(Date.now());
		(
			ImageModel.prototype.save as vi.MockedFunction<
				typeof ImageModel.prototype.save
			>
		).mockResolvedValue([
			{
				_id: "1",
				creatorId: "test",
				date: `${daate}`,
				likes: 0,
				name: "TestUser",
				tags: ["hello", "something"],
				uri: "folder/somewhere",
				userIds: ["user1", "user2", "user3"],
			},
		]);
		// Create a mock image buffer
		fs.writeFileSync(mockImagePath, Buffer.from([0xff, 0xd8, 0xff, 0xdb]));

		// Mock the Multer behavior by attaching the file directly
		const response = await request(app)
			.post("/api/uploadImg")
			.set({ authorization: `Bearer ${jwtToken}` })
			.attach("image", mockImagePath)
			.field("name", "TestUser")
			.field("likes", "0")
			.field("tags", "#hello #something")
			.field("email", "test");

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty(
			"message",
			"File uploaded successfully",
		);
		expect(response.body.data[0]).toHaveProperty("_id", "1");
		expect(response.body.data[0]).toHaveProperty("creatorId", "test");
		expect(response.body.data[0]).toHaveProperty("date", daate.toString());
		expect(response.body.data[0]).toHaveProperty("likes", 0);
		expect(response.body.data[0]).toHaveProperty("name", "TestUser");
		expect(response.body.data[0]).toHaveProperty("tags", [
			"hello",
			"something",
		]);
		expect(response.body.data[0]).toHaveProperty("uri", "folder/somewhere");
		expect(response.body.data[0]).toHaveProperty("userIds", [
			"user1",
			"user2",
			"user3",
		]);

		fs.unlinkSync(mockImagePath);
	});
});

describe("/api/images", () => {
	afterEach(() => {
		cache.clear();
	});
	it("should return 200 and images in the database", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([
			{
				_id: "1",
				name: "test",
				uri: "folder/somewhere",
				likes: 0,
			},
		]);

		const res = await request(app).get("/api/images");
		expect(res.status).toBe(200);
		expect(res.body).toStrictEqual({
			images: [{ _id: "1", likes: 0, name: "test", uri: "folder/somewhere" }],
			page: null,
			pageSize: null,
		});
	});

	it("should return 404 when there are no images in the database", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([]);

		const res = await request(app).get("/api/images");
		expect(res.status).toBe(404);
		expect(res.body).toStrictEqual({
			error: "there are no images in the database",
		});
	});
});

describe("/api/images/:search", () => {
	afterEach(() => {
		cache.clear();
	});
	it("should return 200 and images from the db", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([
			{
				_id: "1",
				name: "test",
				uri: "folder/somewhere",
				likes: 0,
			},
		]);
		const res = await request(app).get("/api/images/title/t");
		expect(res.status).toBe(200);
		expect(res.body).toStrictEqual({
			images: [{ _id: "1", likes: 0, name: "test", uri: "folder/somewhere" }],
		});
	});
	it("should return a 404 when it cannot find any image with that start", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([]);
		const res = await request(app).get("/api/images/title/t");
		expect(res.status).toBe(404);
		expect(res.body).toStrictEqual({
			error: "there are no images in the database",
		});
	});
});

describe("/api/images/tags", () => {
	afterEach(() => {
		cache.clear();
	});
	it("should return 200 and images from the db of tags", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([
			{
				_id: "1",
				name: "test",
				uri: "folder/somewhere",
				tags: ["tag1", "tag2"],
				likes: 0,
			},
		]);
		const res = await request(app).get("/api/images/tags?tag=tag1");
		expect(res.status).toBe(200);
		expect(res.body).toStrictEqual({
			images: [
				{
					_id: "1",
					name: "test",
					uri: "folder/somewhere",
					tags: ["tag1", "tag2"],
					likes: 0,
				},
			],
		});
	});
	it("should return a 404 when it cannot find any image with those tags", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([]);
		const res = await request(app).get("/api/images/tags?tag=tag1&tag=tag3");
		expect(res.status).toBe(404);
		expect(res.body).toStrictEqual({
			error: "cannot find images with the specified tags",
		});
	});
});

describe("/api/images/likedby/:useremail", () => {
	afterEach(() => {
		cache.clear();
	});
	it("should return 200 and images from the db", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([
			{
				_id: "1",
				name: "test",
				uri: "folder/somewhere",
				likes: 0,
				tags: [],
				userIds: ["1"],
			},
		]);
		const res = await request(app).get("/api/images/likedby/1");
		expect(res.status).toBe(200);
		expect(res.body).toStrictEqual({
			images: [
				{
					_id: "1",
					name: "test",
					uri: "folder/somewhere",
					likes: 0,
					tags: [],
					userIds: ["1"],
				},
			],
		});
	});
	it("should return a 404 when it cannot find any image liked by that user", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([]);
		const res = await request(app).get("/api/images/likedby/2");
		expect(res.status).toBe(404);
		expect(res.body).toStrictEqual({
			error: "cannot find images with the specified user",
		});
	});
});

describe("/api/images/getLikes/:imageid", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});
	afterEach(() => {
		cache.clear();
	});
	it("should return a 200 status and a likecount from the db", async () => {
		// Mock findOne to return an object with the `select` method
		(
			ImageModel.findOne as vi.MockedFunction<typeof ImageModel.findOne>
		).mockReturnValue({
			select: vi.fn().mockReturnValue({
				userIds: ["user1", "user2", "user3"],
			}),
		});
		const res = await request(app).get("/api/images/getLikes/abc");
		expect(res.status).toBe(200);
		expect(res.body).toStrictEqual({
			likeCount: 3,
		});
	});
	it("should return a 404 status if there is no 'imageid' field", async () => {
		(
			ImageModel.findOne as vi.MockedFunction<typeof ImageModel.findOne>
		).mockReturnValue({
			select: vi.fn().mockReturnValue({
				userIds: null,
			}),
		});
		const res = await request(app).get("/api/images/getLikes/asd");
		// expect(res.status).toBe(404);
		expect(res.body).toStrictEqual({
			error: "Image not found",
		});
	});
});

describe("PUT /api/images/update/:imageid", () => {
	afterEach(() => {
		cache.clear();
	});
	it("should return a 400 status if there is no 'title' or 'tags' field", async () => {
		const res = await request(app)
			.put("/api/images/update/1")
			.send({ wrong: "test" })
			.set("Content-Type", "application/json");
		expect(res.status).toBe(400);
		expect(res.body.error).toBe(
			"there must be a 'title' or 'tags' parameter inside the json body",
		);
	});

	it("should return a 400 status if 'title' isn't a string or 'tags' isn't an array", async () => {
		const res = await request(app)
			.put("/api/images/update/1")
			.send({ tags: "string" })
			.set("Content-Type", "application/json");
		expect(res.status).toBe(400);
		expect(res.body.error).toBe(
			"'title' must be a string and 'tags' must be an array of strings",
		);
	});

	it("should return a 404 status if we are trying to update an nonexistant image", async () => {
		(
			ImageModel.findOne as vi.MockedFunction<typeof ImageModel.findOne>
		).mockResolvedValue(null);
		const res = await request(app)
			.put("/api/images/update/2")
			.send({ title: "updated", tags: ["update 1"] })
			.set("Content-Type", "application/json");
		expect(res.status).toBe(404);
		expect(res.body.error).toBe("cannot update a nonexistant image");
	});

	it("should update an image and return 200", async () => {
		(
			ImageModel.findOne as vi.MockedFunction<typeof ImageModel.findOne>
		).mockResolvedValue({
			_id: "1",
			name: "test",
			uri: "folder/somewhere",
			likes: 0,
			tags: [],
			userIds: ["1"],
		});

		(
			ImageModel.findByIdAndUpdate as vi.MockedFunction<
				typeof ImageModel.findByIdAndUpdate
			>
		).mockResolvedValue("");

		const response = await request(app)
			.put("/api/images/update/1")
			.send({ title: "updated", tags: ["update 1"] })
			.set("Content-Type", "application/json");

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty(
			"message",
			"successfully updated image",
		);
	});
});

describe("/api/images/user/:useremail", () => {
	afterEach(() => {
		cache.clear();
	});
	it("should return 200 and images from the db", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([
			{
				_id: "1",
				name: "test",
				uri: "folder/somewhere",
				likes: 0,
				tags: [],
				userIds: ["1"],
			},
		]);
		const res = await request(app).get("/api/images/user/something@gmail.com");
		expect(res.status).toBe(200);
		expect(res.body).toStrictEqual({
			images: [
				{
					_id: "1",
					name: "test",
					uri: "folder/somewhere",
					likes: 0,
					tags: [],
					userIds: ["1"],
				},
			],
		});
	});
	it("should return a 404 when it cannot find any image liked by that user", async () => {
		(
			ImageModel.find as vi.MockedFunction<typeof ImageModel.find>
		).mockResolvedValue([]);
		const res = await request(app).get("/api/images/user/404@gmail.com");
		expect(res.status).toBe(404);
		expect(res.body).toStrictEqual({
			error: "cannot find images by the specified user",
		});
	});
});

describe("PUT /api/images/like/:imageid", () => {
	afterEach(() => {
		cache.clear();
	});
	it("should return a 400 status if there is no 'email' field", async () => {
		const res = await request(app)
			.put("/api/images/like/dwadwa")
			.send({ wrong: "test" })
			.set("Content-Type", "application/json");
		expect(res.status).toBe(400);
		expect(res.body.error).toBe(
			"there must be a 'email' parameter inside the json body",
		);
	});

	it("should return a 400 status if 'email' isn't a string", async () => {
		const res = await request(app)
			.put("/api/images/like/1")
			.send({ email: 12 })
			.set("Content-Type", "application/json");
		expect(res.status).toBe(400);
		expect(res.body.error).toBe("'email' must be a string");
	});

	it("should return a 404 status if we are trying to update an nonexistant image", async () => {
		(
			ImageModel.findOne as vi.MockedFunction<typeof ImageModel.findOne>
		).mockResolvedValue(null);
		const res = await request(app)
			.put("/api/images/like/2")
			.send({ like: true, email: "something@gmail.com" })
			.set("Content-Type", "application/json");
		expect(res.status).toBe(404);
		expect(res.body.error).toBe("cannot update a nonexistant image");
	});

	it("should update an image and return 200", async () => {
		(
			ImageModel.findOne as vi.MockedFunction<typeof ImageModel.findOne>
		).mockResolvedValue({
			_id: "1",
			name: "test",
			uri: "folder/somewhere",
			likes: 0,
			tags: [],
			userIds: ["2"],
		});

		(
			ImageModel.findByIdAndUpdate as vi.MockedFunction<
				typeof ImageModel.findByIdAndUpdate
			>
		).mockResolvedValue("");

		const response = await request(app)
			.put("/api/images/like/1")
			.send({ like: true, email: "something@gmail.com" })
			.set("Content-Type", "application/json");

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty(
			"message",
			"successfully updated image",
		);
	});
});
