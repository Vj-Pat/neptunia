import { Schema, model, type Document } from "mongoose";

// biome-ignore lint/style/useNamingConvention: <explanation>
interface IUser extends Document {
	_id: string;
	email: string;
	name: string;
	description: string;
	admin: boolean;
	banned: boolean;
}

const userSchema = new Schema<IUser>({
	email: { type: String, required: true, unique: true },
	name: { type: String, required: true },
	description: { type: String, required: true },
	admin: { type: Boolean, default: false },
	banned: { type: Boolean, default: false },
});

const postUser = model<IUser>("postUser", userSchema);
/**
 * Updates the user's name and description based on the provided email.
 * @param {string} email - The email of the user to update.
 * @param {string} newName - The new name to set for the user.
 * @param {string} newDescription - The new description to set for the user.
 * @returns {Promise<IUser | null>} The updated user document.
 * @throws {Error} Throws an error if there's a problem updating the user.
 */
export async function updateUserByEmail(
	email: string,
	newName: string,
	newDescription: string,
) {
	try {
		// Update the name
		const updatedUserName = await postUser.findOneAndUpdate(
			{ email: email },
			{ $set: { name: newName } },
			{ new: true },
		);

		// Update the description
		const updatedUserDescription = await postUser.findOneAndUpdate(
			{ email: email },
			{ $set: { description: newDescription } },
			{ new: true },
		);

		return updatedUserDescription;
	} catch (error) {
		console.error("Error updating user:", error);
		throw error;
	}
}

/**
 * Saves a new user or returns an existing user if one already exists with the provided email.
 * @param {string} email - The email of the user to save.
 * @param {string} name - The name of the user to save.
 * @param {string} description - The description of the user to save.
 * @returns {Promise<IUser>} The saved user document.
 * @throws {Error} Throws an error if there's a problem saving the user.
 */
export async function saveUser(
	email: string,
	name: string,
	description: string,
) {
	//not checking email because email from google
	try {
		// Check if user already exists
		const existingUser = await getUser(email);

		if (existingUser) {
			return existingUser;
		}

		// If user doesn't exist, create and save a new one
		const newUser = new postUser({ email, name, description });
		const savedUser = await newUser.save();

		return savedUser;
	} catch (error) {
		console.error("Error saving user:", error);
		throw error;
	}
}
/**
 * Updates an existing user's details.
 *
 * @param req - Express request object containing the updated user details in the body.
 * @param res - Express response object used to send back the appropriate HTTP response.
 */

export async function getUser(email: string) {
	try {
		const existingUser = await postUser.findOne({ email });
		if (existingUser) return existingUser;

		return null;
	} catch (error) {
		console.error("Error fetching user:", error);
		throw error;
	}
}

/**
 * gets if the user is an admin or not
 */

export async function getAdmin(email: string) {
	try {
		const existingUser = await postUser.findOne({ email: email });
		if (existingUser) return existingUser.admin;
		return null;
	} catch (error) {
		console.error("Error fetching user:", error);
		throw error;
	}
}

/**
 * gets all users
 */

export async function getAllUsers() {
	try {
		const allUsers = await postUser.find();
		if (allUsers) return allUsers;
		return null;
	} catch (error) {
		console.error("Error fetching user:", error);
		throw error;
	}
}

/**
 * Updates the user's banned status
 * @param {string} email - The email of the user to update.
 * @returns {Promise<IUser | null>} The updated user document.
 * @throws {Error} Throws an error if there's a problem updating the user.
 */
export async function updateUserBanned(email: string) {
	try {
		// Update the name
		const user = await postUser.findOne({ email: email });

		if (user?.banned) {
			const user = await postUser.findOneAndUpdate(
				{ email: email },
				{ $set: { banned: false } },
			);
		}
		else if (!user?.banned) {
			const user = await postUser.findOneAndUpdate(
				{ email: email },
				{ $set: { banned: true } },
			);
		}


		return user;
	} catch (error) {
		console.error("Error updating user:", error);
		throw error;
	}
}

/**
 * gets the banned stataus of a user
 * @param email - user email
 * @returns boolean or null
 */
export async function getBanned(email: string) {
	try {
		const existingUser = await postUser.findOne({ email: email });
		if (existingUser) return existingUser.banned;
		return null;
	} catch (error) {
		console.error("Error fetching user:", error);
		throw error;
	}
}
