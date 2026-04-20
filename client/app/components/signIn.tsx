import { useState, useEffect } from "react";
import { View, Text, ImageBackground, Pressable, Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import * as AuthSession from "expo-auth-session";
import { saveUserByApi } from "./userComponents";
import { useUserContext } from "../_layout";
import styles from "../styles";
import { saveToken, clearTokens } from "../components/token";
import {
	GoogleSignin,
	statusCodes,
} from "@react-native-google-signin/google-signin";
import { useTranslation } from "react-i18next";

WebBrowser.maybeCompleteAuthSession();
interface SignInProps {
	setLoggedIn: (loggedIn: boolean) => void;
	webId: string | undefined;
	androidId: string | undefined;
	setEmail: (email: string) => void;
	setName: (name: string) => void;
	setUserDescription: (description: string) => void;
	setUserPicture: (picture: string) => void;
	userName: string;
}

export default function SignIn({
	setLoggedIn,
	webId,
	androidId,
	setEmail,
	setName,
	setUserDescription,
	setUserPicture,
	userName,
}: SignInProps) {
	const { ip } = useUserContext();
	const redirectUri = AuthSession.makeRedirectUri();
	const [accessToken, setAccessToken] = useState<string | null>(null);
	const [request, response, promptAsyncWeb] = Google.useAuthRequest({
		clientId: webId,
		androidClientId: androidId,
		redirectUri: redirectUri,
	});
	const { t, i18n } = useTranslation();

	const promptAsyncAndroid = async () => {
		try {
			GoogleSignin.configure({
				webClientId: webId,
			});
			await GoogleSignin.hasPlayServices();
			const signInResponse = await GoogleSignin.signIn();
			if (signInResponse.type === "success") {
				const tokens = await GoogleSignin.getTokens();
				setAccessToken(tokens.accessToken);
			}
		} catch (error) {
			console.error(error);
		}
	};

	const promptAsync =
		Platform.OS === "android" ? promptAsyncAndroid : promptAsyncWeb;
	useEffect(() => {
		async function storeTokens() {
			try {
				if (
					Platform.OS === "web" &&
					response?.type === "success" &&
					response.authentication
				) {
					const accessToken = response.authentication.accessToken ?? "";
					await saveToken("accessToken", accessToken);
					fetchUserInfo(accessToken);
				} else if (accessToken && Platform.OS === "android") {
					await saveToken("accessToken", accessToken);
					fetchUserInfo(accessToken);
				}
			} catch (error) {
				console.error("Error saving tokens:", error);
			}
		}

		storeTokens();
	}, [response, accessToken]);

	async function fetchUserInfo(token: string) {
		try {
			const data = await saveUserByApi(token, ip);

			if (!data || !data.user) {
				throw new Error("Invalid user data received");
			}

			setEmail(data.user.email);
			setName(data.user.name);
			setUserDescription(data.user.description);
			setUserPicture(data.photo);

			setLoggedIn(true);
		} catch (error) {
			console.error("Error fetching user info:", error);
			alert("Login failed. Please try again.");
		}
	}

	return (
		<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
			<ImageBackground
				source={require("../../assets/images/FullMoon2010.jpg")}
				resizeMode="cover"
				style={styles.styles.background}
			>
				<View style={styles.styles.welcomeContainer}>
					{userName ? (
						<Text style={styles.styles.titleText}>
							{t("welcome")} {userName}
						</Text>
					) : (
						<Text style={styles.styles.titleText}>{t("welcomeSpaceEye")}</Text>
					)}
					<Pressable
						style={styles.styles.button}
						disabled={!request}
						onPress={() => promptAsync()}
					>
						<Text style={styles.styles.buttonText}>{t("loginBtn")}</Text>
					</Pressable>
				</View>
			</ImageBackground>
		</View>
	);
}
