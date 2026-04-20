import express from "express";
import multer from "multer";
import {
	getImages,
	postImageRoute,
	getImagesByTitle,
	getImageByTags,
	updateImageById,
	getImageByUserEmail,
	getImageByCreatorEmail,
	likeImageById,
	deleteImageById,
	editImageById,
	getLikeCountByImageId,
} from "../controllers/imagesController";
import dotenv from "dotenv";
import { verifyTokenExpire } from "../controllers/jwtController";
import { expressjwt } from "express-jwt";

dotenv.config();
const secret = process.env.JWT_SECRET || "test";

const upload = multer({
	storage: multer.memoryStorage(),
});

/**
 * @module imageRouter
 * 
 * This module defines routers for images.
 */
const router = express.Router();
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

/**
 * @swagger
 * /api/uploadImg:
 *   post:
 *     summary: Upload an image
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: formData
 *         name: image
 *         type: file
 *         required: true
 *         description: The image file to upload
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 */
router.post(
	"/uploadImg",
	verifyTokenExpire,
	expressjwt({
		secret: secret,
		algorithms: ["HS256"],
	}),
	upload.single("image"),
	postImageRoute
);

/**
 * @swagger
 * /api/images:
 *   get:
 *     summary: Retrieve all images
 *     responses:
 *       200:
 *         description: A list of images
 */
router.get("/images", getImages);

/**
 * @swagger
 * /api/images/title/{search}:
 *   get:
 *     summary: Retrieve images by title
 *     parameters:
 *       - in: path
 *         name: search
 *         required: true
 *         schema:
 *           type: string
 *         description: Title to search for
 *     responses:
 *       200:
 *         description: List of matching images
 */
router.get("/images/title/:search", getImagesByTitle);

/**
 * @swagger
 * /api/images/tags:
 *   get:
 *     summary: Retrieve images by tags
 *     responses:
 *       200:
 *         description: List of images with matching tags
 */
router.get("/images/tags", getImageByTags);

/**
 * @swagger
 * /api/images/likedby/{useremail}:
 *   get:
 *     summary: Retrieve images liked by a user
 *     parameters:
 *       - in: path
 *         name: useremail
 *         required: true
 *         schema:
 *           type: string
 *         description: Email of the user
 *     responses:
 *       200:
 *         description: List of liked images
 */
router.get("/images/likedby/:useremail", getImageByUserEmail);

/**
 * @swagger
 * /api/images/getLikes/{imageid}:
 *   get:
 *     summary: Get like count for an image
 *     parameters:
 *       - in: path
 *         name: imageid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the image
 *     responses:
 *       200:
 *         description: Number of likes
 */
router.get("/images/getLikes/:imageid", getLikeCountByImageId);

/**
 * @swagger
 * /api/images/update/{imageid}:
 *   put:
 *     summary: Update an image by ID
 *     parameters:
 *       - in: path
 *         name: imageid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the image
 *     responses:
 *       200:
 *         description: Image updated
 */
router.put("/images/update/:imageid", updateImageById);

/**
 * @swagger
 * /api/images/user/{useremail}:
 *   get:
 *     summary: Get images uploaded by a specific user
 *     parameters:
 *       - in: path
 *         name: useremail
 *         required: true
 *         schema:
 *           type: string
 *         description: Email of the creator
 *     responses:
 *       200:
 *         description: List of images
 */
router.get("/images/user/:useremail", getImageByCreatorEmail);

/**
 * @swagger
 * /api/images/like/{imageid}:
 *   put:
 *     summary: Like an image
 *     parameters:
 *       - in: path
 *         name: imageid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the image
 *     responses:
 *       200:
 *         description: Image liked
 */
router.put("/images/like/:imageid", likeImageById);

/**
 * @swagger
 * /api/image/{imageid}:
 *   delete:
 *     summary: Delete an image by ID
 *     parameters:
 *       - in: path
 *         name: imageid
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the image
 *     responses:
 *       200:
 *         description: Image deleted
 */
router.delete("/image/:imageid", deleteImageById as express.RequestHandler);

/**
 * @swagger
 * /api/image/editImg:
 *   put:
 *     summary: Edit an image
 *     responses:
 *       200:
 *         description: Image edited
 */
router.put("/image/editdImg", editImageById as express.RequestHandler);

export default router;
