import type * as express from "express";
import ImageModel from "../../models/image";
import dotenv from "dotenv";
import { BlobServiceClient } from "@azure/storage-blob";
import { getUser } from "../../models/User";
import cache from "memory-cache";
dotenv.config();
const nasaApi = process.env.NASA;
const sasToken = process.env.AZURE_SAS;
const containerName = process.env.AZURE_BLOB_CONTAINER || "Error_Not_Found";
const storageAccountName = process.env.AZURE_STORAGE_ACCOUNT;
const blobPublicUrl = `https://${storageAccountName}.blob.core.windows.net/${containerName}/`;
const blobService = new BlobServiceClient(
	`https://${storageAccountName}.blob.core.windows.net/?${sasToken}`,
);
const containerClient = blobService.getContainerClient(containerName);

/**
 *
 * the function to be used by postImage route in the router
 *
 * it gets the file and runs it through methods
 * @param {express.Request} req - The request object
 * @param {express.Response} res - The response object
 * @param {express.NextFunction} next - The callback function
 *
 */
async function postImageRoute(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	if (!req.file || !req) {
		res.status(400).json({ error: "No file uploaded" });
		return;
	}
	try {
		const { blobName, file } = renameFileUnique(req.file);

		if (!blobName || !file) {
			throw new Error("Blob name or file is undefined");
		}
		const blobPath = await UploadToAzure(blobName, file.mimetype, file);

		if (!file || !blobPath) {
			throw new Error("Blob path or file is undefined");
		}
		const filename = file.originalname;
		// NOTE remove white space then split the tags into array
		let tags: string[] = req.body.tags.replace(/\s/g, "").split("#");
		// remove first element that is always ""
		tags = tags.splice(1);
		const userEmail: string = req.body.email;
		const userImage = await PostToMongo(
			filename,
			req.body.name,
			blobPath,
			userEmail,
			tags,
		);
		res.json({
			message: "File uploaded successfully",
			data: userImage,
		});
	} catch (error) {
		next(error);
	}
}

/**
 * Retrieves images from the database with optional pagination.
 * If there is a cache for the specific image with pagination, retrieve it from there instead.
 *
 * @param req - The express request object.
 * @param res - The express response object.
 * @param next - The express next function for error handling.
 *
 * @remarks
 * This function supports pagination through query parameters `page` and `pageSize`.
 * If these parameters are provided, it will return a paginated list of images.
 * If not, it will return all images in the database.
 *
 * @returns A JSON response containing the images, total number of images, and pagination details.
 *
 * @throws Will call the next function with an error if any occurs during the database operations.
 *
 * @example
 * // Request URL: /images?page=1&pageSize=10
 * // Response:
 * // {
 * //   images: [...],
 * //   totalImages: 100,
 * //   page: 1,
 * //   pageSize: 10
 * // }
 */
async function getImages(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const page = req.query.page
			? Number.parseInt(req.query.page as string)
			: null;
		const pageSize = req.query.pageSize
			? Number.parseInt(req.query.pageSize as string)
			: null;
		let images = cache.get(`${page}-${pageSize}`);
		if (!images) {
			if (page && pageSize) {
				const skip = (page - 1) * pageSize;
				images = await ImageModel.find()
					.sort({ date: -1 })
					.skip(skip)
					.limit(pageSize);
				cache.put(`${page}-${pageSize}`, images, 86400);
			} else {
				images = await ImageModel.find();
				cache.put(`${page}-${pageSize}`, images, 86400);
			}
		}

		if (images.length === 0) {
			res.status(404).json({ error: "there are no images in the database" });
		} else {
			res.status(200).json({
				images,
				page,
				pageSize,
			});
		}
	} catch (e) {
		console.error(e);
		next(e);
	}
}

/**
 * Retrieves images from the database that match the given title search query.
 *
 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response with the matching images or an error message if no images are found.
 *
 * @throws Passes any caught errors to the next middleware.
 */
async function getImagesByTitle(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const searchQuery = req.params.search as string;
		let images = cache.get(`Title-${searchQuery}`);
		if (!images) {
			images = await ImageModel.find({
				name: { $regex: `^${searchQuery}`, $options: "i" },
			});
			cache.put(`Title-${searchQuery}`, images, 86400);
		}
		if (images.length === 0) {
			res.status(404).json({ error: "there are no images in the database" });
		} else {
			res.status(200).json({ images });
		}
	} catch (error) {
		next(error);
	}
}

/**
 * Retrieves images from the database that match the given tags search query.
 * If there is a cached version of those images in the memory-cache, get it from there instead.
 *
 * use by passing ?tag=tag1&tag=tag2
 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response with the matching images or an error message if no images are found.
 *
 * @throws Passes any caught errors to the next middleware.
 */
async function getImageByTags(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const tags = req.query.tag;
		let images = cache.get(`Tags-${tags}`);
		if (!images) {
			images = await ImageModel.find({
				tags: { $all: tags },
			});
			cache.put(`Tags-${tags}`, images, 86400);
		}
		if (images.length === 0) {
			res
				.status(404)
				.json({ error: "cannot find images with the specified tags" });
		} else {
			res.status(200).json({ images });
		}
	} catch (error) {
		next(error);
	}
}

/**
 * Retrieves images from the database that match the given email search query.
 *
 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response with the matching images or an error message if no images are found.
 *
 * @throws Passes any caught errors to the next middleware.
 */
async function getImageByUserEmail(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const useremail = req.params.useremail as string;
		const user = await getUser(useremail);
		if (user === null) {
			res.status(404).json({ error: "cannot find the specified user" });
		} else {
			const images = await ImageModel.find({
				userIds: user._id,
			});
			if (images.length === 0) {
				res
					.status(404)
					.json({ error: "cannot find images with the specified user" });
			} else {
				res.status(200).json({ images });
			}
		}
	} catch (error) {
		next(error);
	}
}

/**
 * Retrieves images from the database that are created by the given email search query.
 *
 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response with the matching images or an error message if no images are found.
 *
 * @throws Passes any caught errors to the next middleware.
 */
async function getImageByCreatorEmail(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const useremail = req.params.useremail as string;
		const user = await getUser(useremail);
		if (user === null) {
			res.status(404).json({ error: "cannot find the specified user" });
		} else {
			const images = await ImageModel.find({
				creatorId: user.email,
			});
			if (images.length === 0) {
				res
					.status(404)
					.json({ error: "cannot find images by the specified user" });
			} else {
				res.status(200).json({ images });
			}
		}
	} catch (error) {
		next(error);
	}
}

/**
 * takes a json body and parses it to update a image
 * 'title' - must be a string
 * 'tags' - must be an array of strings 
 * 
 * await fetch("/api/images/update/<id>", {
				method: "PUT", 
				body: JSON.stringify({
					"title": "updated title",
					"tags": ["test update", "updated"]
				}),
				headers: {
					'Content-Type': 'application/json',
				},
			})
			const data = await response.json()
		}

 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response if the imagea has been successfully updated
 *
 * @throws Passes any caught errors to the next middleware.
 */
async function updateImageById(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const imageId = req.params.imageid as string;

		const { title, tags } = req.body;

		if (title == null && tags == null) {
			res.status(400).json({
				error:
					"there must be a 'title' or 'tags' parameter inside the json body",
			});
			return;
		}
		if (typeof title !== "string" && typeof tags !== "object") {
			res.status(400).json({
				error:
					"'title' must be a string and 'tags' must be an array of strings",
			});
			return;
		}

		const image = await ImageModel.findOne({
			_id: imageId,
		});

		if (image === null) {
			res.status(404).json({ error: "cannot update a nonexistant image" });
		} else {
			const update = {
				name: title,
				tags: tags,
			};
			await ImageModel.findByIdAndUpdate({ _id: imageId }, update);
			res.status(200).json({ message: "successfully updated image" });
		}
	} catch (error) {
		next(error);
	}
}

/**
 * takes a json body and parses it to update a image
 * 'like' - must be a boolean
 * 'email' - must be a string
 *
 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response if the imagea has been successfully updated
 *
 * @throws Passes any caught errors to the next middleware.
 */
async function likeImageById(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const imageId = req.params.imageid as string;

		const { email } = req.body;

		if (email == null) {
			res.status(400).json({
				error: "there must be a 'email' parameter inside the json body",
			});
			return;
		}
		if (typeof email !== "string") {
			res.status(400).json({ error: "'email' must be a string" });
			return;
		}
		const user = await getUser(email);
		// NOTE has to be in a block or else typescript complains
		if (user === null) {
			res.status(404).json({ error: "cannot find the specified user" });
		} else {
			const image = await ImageModel.findOne({
				_id: imageId,
			});
			if (image === null) {
				res.status(404).json({ error: "cannot update a nonexistant image" });
			} else {
				let update: object;
				if (!image.userIds.includes(user._id)) {
					update = {
						$inc: { likes: 1 },
						$push: { userIds: user._id },
					};
				} else {
					update = {
						$inc: { likes: -1 },
						$pull: { userIds: user._id },
					};
				}
				await ImageModel.findByIdAndUpdate({ _id: imageId }, update);
				res.status(200).json({ message: "successfully updated image" });
			}
		}
	} catch (error) {
		next(error);
	}
}

/**
 * Retrieves the like count for a specific image by its ID.
 *
 * @param {express.Request} req - The request object, containing the image ID in the parameters.
 * @param {express.Response} res - The response object, used to send back the like count or error messages.
 * @param {express.NextFunction} next - The next middleware function in the stack.
 *
 * @returns {Promise<void>} - A promise that resolves to void.
 *
 * @throws {Error} - If an error occurs during the process, it is passed to the next middleware.
 *
 * @example
 * // Example request:
 * // GET /images/like-count/:imageid
 * // Response:
 * // {
 * //   "likeCount": 5
 * // }
 */
async function getLikeCountByImageId(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const imageId = req.params.imageid as string;
		if (!imageId) {
			res.status(400).json({
				error: "There must be a imageId parameter inside the json body.",
			});
			return;
		}
		const image = await ImageModel.findOne({ _id: imageId }).select("userIds");
		if (!image?.userIds) {
			res.status(404).json({ error: "Image not found" });
			return;
		}
		const likeCount = image.userIds.length;
		res.status(200).json({ likeCount });
	} catch (error) {
		next(error);
	}
}

/**
 * Fetches images from NASA's Mars Rover API and posts them to a specified endpoint.
 *
 * This function makes an asynchronous request to the NASA Mars Rover API to retrieve
 * photos taken by the Curiosity rover on sol 1000. It then posts each image to a
 * specified endpoint using the `postImage` function.
 *
 * @throws {Error} If the fetch request fails or the response is not ok.
 */
async function getNasaRovers() {
	try {
		const response = await fetch(
			`https://api.nasa.gov/mars-photos/api/v1/rovers/curiosity/photos?sol=1000&api_key=${nasaApi}`,
		);
		if (!response.ok) {
			throw new Error(response.statusText);
		}
		const data = await response.json();
		const photos = data.photos;

		// NOTE rover does not have an account so it will always be rover the creatorId
		for (const photo of photos) {
			await postImage(
				`rover_${photo.rover.name}_${photo.id}`,
				photo.img_src,
				0,
				"rover",
			);
		}
	} catch (error) {
		console.error("Error fetching or saving images:", error);
	}
}

/**
 * takes a json body and parses it to delete an image
 * 'img id' - must be a string
 * 'email' - must be a string
 *
 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response if the imagea has been successfully updated
 *
 * @throws Passes any caught errors to the next middleware.
 */
async function deleteImageById(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const imageId = req.params.imageid;
		const { email } = req.body;

		if (!email) {
			return res.status(400).json({
				error: "there must be a 'email' parameter inside the json body",
			});
		}
		if (typeof email !== "string") {
			return res.status(400).json({ error: "'email' must be a string" });
		}

		const user = await getUser(email);
		if (!user) {
			return res.status(404).json({ error: "cannot find the specified user" });
		}

		const image = await ImageModel.findOne({ _id: imageId });
		if (!image) {
			return res
				.status(404)
				.json({ error: "cannot delete a nonexistant image" });
		}

		if (!image.creatorId.includes(user.email)) {
			return res
				.status(401)
				.json({ error: "cannot delete another user's img" });
		}

		await ImageModel.findByIdAndDelete(imageId);
		return res.status(200).json({ message: "successfully deleted" });
	} catch (error) {
		next(error);
	}
}

/**
 * takes a json body and parses it to update an image
 * 'img id' - must be a string
 * 'email' - must be a string
 * 'name' - must be a string
 * 'tags' - must be an array of strings
 *
 * @param req - The Express request object, containing the search query in the params.
 * @param res - The Express response object, used to send the response back to the client.
 * @param next - The Express next function, used to pass control to the next middleware.
 *
 * @returns A JSON response if the imagea has been successfully updated
 *
 * @throws Passes any caught errors to the next middleware.
 */

async function editImageById(
	req: express.Request,
	res: express.Response,
	next: express.NextFunction,
) {
	try {
		const { name, tags, email, id } = req.body;

		// Find the image by ID
		const image = await ImageModel.findById(id);

		if (!image) {
			return res.status(404).json({ message: "Image not found" });
		}
		if (image.creatorId !== email) {
			return res
				.status(401)
				.json({ message: "You are not authorized to edit this image" });
		}
		image.name = name;
		image.tags = tags;

		// Save the updated image
		await image.save();

		res.status(200).json({ message: "Image updated successfully", image });
	} catch (error) {
		next(error);
	}
}
// NOTE Helper functions

// NOTE make sure to try, catch around this function
// NOTE this function posts the image using Mongoose to the MongoDB
/**
 * Posts an image to the database using Mongoose.
 *
 * This function creates a new image document and saves it to the MongoDB database.
 * It ensures that the image is properly stored with the provided name, URI, and likes count.
 *
 * @param {string} name - The name of the image.
 * @param {string} uri - The URI of the image.
 * @param {number} likes - The number of likes for the image.
 * @param {string[]} tags - the tags of the image
 *
 * @returns {Promise<void>} - A promise that resolves when the image is successfully saved.
 *
 * @throws {Error} - If there is an error during the save operation.
 */
async function postImage(
	name: string,
	uri: string,
	likes: number,
	userEmail: string,
	tags?: string[],
) {
	try {
		const newImage = new ImageModel({
			name: name,
			creatorId: userEmail,
			uri: uri,
			likes: likes,
			tags: tags,
		});
		const saved = await newImage.save();
		return saved;
	} catch (error) {
		console.error("Error saving image:", error);
		throw error;
	}
}

async function UploadToAzure(
	blobName: string,
	mimetype: string,
	file: Express.Multer.File,
) {
	const blobClient = containerClient.getBlockBlobClient(blobName);
	// biome-ignore lint/style/useNamingConvention: HTTP stays in capital
	const options = { blobHTTPHeaders: { blobContentType: mimetype } };
	await blobClient.uploadData(file.buffer, options);
	const blobPath = `${blobPublicUrl}${blobName}`;
	return blobPath;
}

async function PostToMongo(
	filename: string,
	userName: string,
	blobPath: string,
	userEmail: string,
	tags?: string[],
) {
	const userImage = {
		id: filename,
		name: userName || "Anonymous",
		uri: blobPath,
		likes: 0,
		creatorId: userEmail,
		tags: tags,
	};
	return await postImage(
		userImage.name,
		userImage.uri,
		userImage.likes,
		userImage.creatorId,
		userImage.tags,
	);
}

function renameFileUnique(file: Express.Multer.File) {
	const uniqueSuffix = `${Date.now()}-`;
	const blobName = `${uniqueSuffix + file?.fieldname}.webp`;
	return { blobName, file };
}

export {
	getImages,
	postImageRoute,
	getNasaRovers,
	getImagesByTitle,
	postImage,
	getImageByTags,
	getImageByUserEmail,
	updateImageById,
	getImageByCreatorEmail,
	likeImageById,
	deleteImageById,
	editImageById,
	getLikeCountByImageId,
};
