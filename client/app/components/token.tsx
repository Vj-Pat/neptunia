import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * Retrieves a stored token (either accessToken or refreshToken or serverToken) based on the provided key.
 * 
 * @param key The key of the token to retrieve, e.g., "accessToken" or "refreshToken".
 * @returns A Promise that resolves to the token string if found, or null if not.
 */
export async function getToken(key: string): Promise<string | null> {
	try {
		if (Platform.OS === "web") {
			return await AsyncStorage.getItem(key);
		}
		return await SecureStore.getItemAsync(key);
	} catch (error) {
		console.error(`Error getting ${key}:`, error);
		return null;
	}
}

/**
 * Clears both accessToken and refreshToken from secure storage.
 * 
 * Removes the tokens either from AsyncStorage (web) or SecureStore (iOS/Android).
 */
export async function clearTokens() {
	try {
		if (Platform.OS === "web") {
			await AsyncStorage.removeItem("accessToken");
			await AsyncStorage.removeItem("refreshToken");
			await AsyncStorage.removeItem("jwtToken");

		} else {
			await SecureStore.deleteItemAsync("accessToken");
			await SecureStore.deleteItemAsync("refreshToken");
			await SecureStore.deleteItemAsync("jwtToken");
		}
	} catch (error) {
		console.error("Error clearing tokens:", error);
	}
}

/**
 * Saves a token (either accessToken or refreshToken) with the given key and value.
 * 
 * @param key The key to store the token under (e.g., "accessToken" or "refreshToken").
 * @param value The token value to store.
 */
export async function saveToken(key: string, value: string) {
	try {
		if (Platform.OS === "web") {
			await AsyncStorage.setItem(key, value);
		} else {
			await SecureStore.setItemAsync(key, value);
		}
	} catch (error) {
		console.error(`Error saving ${key}:`, error);
	}
}

/**
 * Refreshes the access token using a stored refresh token.
 * 
 * Sends a request to the OAuth provider's refresh endpoint to get a new access token.
 * If the refresh token is invalid, it clears the tokens and alerts the user.
 */
export async function refreshToken() {
	try {
		//  Get the stored refresh token
		const refreshToken = await getToken("refreshToken");
		if (!refreshToken) {
			console.error("No refresh token found, user must log in again.");
			return;
		}

		// Send request to Google's OAuth server to refresh token
		const response = await fetch("https://oauth2.googleapis.com/token", {
			method: "POST",
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body: new URLSearchParams({
				// biome-ignore lint/style/useNamingConvention: <Google OAuth API requires snake_case keys>
				client_id: "YOUR_CLIENT_ID",
				// biome-ignore lint/style/useNamingConvention: <Google OAuth API requires snake_case keys>
				client_secret: "YOUR_CLIENT_SECRET",
				// biome-ignore lint/style/useNamingConvention: <Google OAuth API requires snake_case keys>
				refresh_token: refreshToken,
				// biome-ignore lint/style/useNamingConvention: <Google OAuth API requires snake_case keys>
				grant_type: "refresh_token",
			}),
		});

		//  If the response is OK, store the new access token
		const data = await response.json();

		if (!response.ok) {
			console.error("Failed to refresh token:", data.error);
			// If refresh token is invalid, log out the user
			if (data.error === "invalid_grant") {
				await clearTokens();
                //temp
				alert("User must log in again.");
			}
			return;
		}

		const newAccessToken = data.access_token;
		await saveToken("accessToken", newAccessToken);
	} catch (error) {
		console.error("Error refreshing token:", error);
	}
}
