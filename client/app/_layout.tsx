import { Stack } from "expo-router";
import SignIn from "./components/signIn";
import { useState, createContext, useContext, useEffect } from "react";
import { getToken } from "./components/token";
import { Platform, Text, View } from "react-native";
import { saveUserByApi } from "./components/userComponents";
import { clearTokens } from "./components/token";
import "../i18n";
import type { ImageDisplayProps } from "./types/imageTypes";
import styles from "./styles";

type UserContextType = {
	userName: string;
	setUserName: React.Dispatch<React.SetStateAction<string>>;
	userEmail: string;
	setUserEmail: React.Dispatch<React.SetStateAction<string>>;
	userDescription: string;
	setUserDescription: React.Dispatch<React.SetStateAction<string>>;
	userPicture: string | undefined;
	setUserPicture: React.Dispatch<React.SetStateAction<string | undefined>>;
	userId: string | undefined;
	setUserId: React.Dispatch<React.SetStateAction<string | undefined>>;
	ip: string;
	setLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
	isAdmin: boolean;
	setIsAdmin: React.Dispatch<React.SetStateAction<boolean>>;
	images: ImageDisplayProps["image"][];
	setImages: React.Dispatch<React.SetStateAction<ImageDisplayProps["image"][]>>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function useUserContext() {
	const context = useContext(UserContext);
	if (!context) {
		throw new Error("useUserContext must be used within a UserContextProvider");
	}
	return context;
}

export default function RootLayout() {
	const [loggedIn, setLoggedIn] = useState<boolean>(false);
	const [userName, setUserName] = useState<string>("");
	const [userEmail, setUserEmail] = useState<string>("");
	const [userDescription, setUserDescription] = useState<string>("");
	const [userPicture, setUserPicture] = useState<string | undefined>("");
	const [userId, setUserId] = useState<string | undefined>("");
	const [isAdmin, setIsAdmin] = useState(false);
	const [images, setImages] = useState<ImageDisplayProps["image"][]>([]);
	const [isBanned, setIsBanned] = useState(false);

	const webId: string | undefined = process.env.EXPO_PUBLIC_WEB_CLIENT_ID || "";
	const androidId: string | undefined =
		process.env.EXPO_PUBLIC_ANDROID_CLIENT_ID || "";
	const ip =
		process.env.EXPO_PUBLIC_NODE_ENV === "development" && Platform.OS === "web"
			? "http://localhost:3005"
			: process.env.EXPO_PUBLIC_NODE_ENV === "development" &&
					Platform.OS === "android"
				? `http://${process.env.EXPO_PUBLIC_DEV_IP}:3005`
				: Platform.OS === "android"
					? process.env.EXPO_PUBLIC_WEB_ADDR || ""
					: "";

	useEffect(() => {
		if (Platform.OS === "web") {
			document.title = "SpaceEye";
		}
	}, []);

	// biome-ignore lint/correctness/useExhaustiveDependencies: When you 1st login, after not being ever intially logged in, this useEffect never gets recalled, thus none of these values are ever set again
	useEffect(() => {
		const checkAuth = async () => {
			const accessToken = await getToken("accessToken");
			if (accessToken && accessToken.trim() !== "") {
				try {
					const data = await saveUserByApi(accessToken, ip);
					if (!data || !data.user) {
						setLoggedIn(false);
					} else {
						setLoggedIn(true);
						setUserEmail(data.user.email);
						setUserName(data.user.name);
						setUserDescription(data.user.description);
						setUserPicture(data.photo);
						setUserId(data.user._id);
					}
				} catch (error) {
					clearTokens();
				}
			} else {
				setLoggedIn(false);
			}
		};
		checkAuth();
	}, [ip, userEmail]);

	useEffect(() => {
		const getAdmin = async () => {
			if (userEmail !== undefined && userEmail !== null && userEmail !== "") {
				try {
					const resp = await fetch(`${ip}/api/user/admin/${userEmail}`);
					const data = await resp.json();
					setIsAdmin(data.admin);
				} catch (e) {
					console.error("error fetching status", e);
				}
			}
		};
		getAdmin();

		const getBanStatus = async () => {
			if (userEmail !== undefined && userEmail !== null && userEmail !== "") {
				try {
					const resp = await fetch(`${ip}/api/user/ban/${userEmail}`);
					const data = await resp.json();
					setIsBanned(data.banned);
				} catch (e) {
					console.error("error fetching status", e);
				}
			}
		};
		getBanStatus();
	}, [ip, userEmail]);

	return (
		<UserContext.Provider
			value={{
				userName,
				setUserName,
				userEmail,
				setUserEmail,
				userDescription,
				setUserDescription,
				userPicture,
				setUserPicture,
				ip,
				setLoggedIn,
				userId,
				setUserId,
				isAdmin,
				setIsAdmin,
				images,
				setImages,
			}}
		>
			{isBanned === true ? (
				<View style={styles.styles.bannedContainer}>
					<Text style={styles.styles.bannedText}>You're banned</Text>
				</View>
			) : loggedIn === false && webId !== "" && webId !== undefined ? (
				<SignIn
					setLoggedIn={setLoggedIn}
					webId={webId}
					androidId={androidId}
					setEmail={setUserEmail}
					setName={setUserName}
					setUserDescription={setUserDescription}
					setUserPicture={setUserPicture}
					userName={userName}
				/>
			) : (
				<Stack>
					<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
				</Stack>
			)}
		</UserContext.Provider>
	);
}
