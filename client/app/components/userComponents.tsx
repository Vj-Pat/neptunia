import { saveToken } from "./token";

export async function saveUserByApi(token: string, ip: string) {
	try {
		const response = await fetch(`${ip}/api/user`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ token }),
		});
		console.log(response);

		if (!response.ok) {
			const errorData = await response.json(); // Get the response body
			console.error("Error response:", errorData); // Log the error details
			
			throw new Error(`Failed to save user. Status: ${response.status}`);
		}

		const data = await response.json();
		saveToken("jwtToken", JSON.stringify(data.token))
		return data;
	} catch (error) {
		console.error("Error saving user:", error);
		throw error;
	}
}

export async function updateUser(
	email: string,
	name: string,
	description: string,
	ip: string,
) {
	try {
		const response = await fetch(`${ip}/api/user`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, name, description }),
		});

		// Check if the response is successful
		if (!response.ok) {
			const errorData = await response.json(); // Get the response body
			console.error("Error response:", errorData); // Log the error details
			throw new Error(`Failed to update user. Status: ${response.status}`);
		}
		const data = await response.json();
		updateCommentsUsernames(email, name, ip);
		return data;
	} catch (error) {
		console.error("Error updating user:", error);
		throw error;
	}
}

//deletes images 
export async function deleteImg(imageId:string, email:string, ip: string){

	try {
		const response = await fetch(`${ip}/api/image/${imageId}`, {
			method: "Delete",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email}),
		});

		// Check if the response is successful
		if (!response.ok) {
			const errorData = await response.json(); // Get the response body
			console.error("Error response:", errorData); // Log the error details
			throw new Error(`Failed to update user. Status: ${response.status}`);
		}
	} catch (error) {
		console.error("Error updating user:", error);
		throw error;
	}
}

/**
 * Updates all comments for a given user to have the new username.
 * @param email - The email of the user to update.
 * @param name - The new name to set for the user.
 * @param ip - The IP address of the server hosting the API.
 * @throws {Error} Throws an error if there's a problem making the API request.
 */
async function updateCommentsUsernames(email: string, name: string, ip: string) {
	try {
		const url = `${ip}/api/comments/update-username?userId=${encodeURIComponent(email)}&username=${encodeURIComponent(name)}`;
		const resp = await fetch(url, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json'
			}
		});
		
		if(!resp.ok) {
			const errorData = await resp.json(); // Get the response body
			console.error("Error response:", errorData); // Log the error details
			throw new Error(`Failed to update user. Status: ${resp.status}`);
		}
	} catch (err) {
		console.error("Error updating user:", err);
		throw err;
	};
}
