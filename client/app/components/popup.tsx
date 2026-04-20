import type React from "react";
import { useEffect, useState } from "react";
import {
	Text,
	Pressable,
	View,
	Image,
	TouchableOpacity,
	TextInput,
	Button,
	ScrollView,
	Platform,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import styles from "../styles";
import { ImageDisplay } from "./image";
import type { ImageDisplayProps } from "../types/imageTypes";
import type { ICustomComment } from "../types/CommentsType";
import { useUserContext } from "../_layout";
import { useTranslation } from "react-i18next";
import { clearTokens, getToken } from "./token";

import { Icon } from "@rneui/themed";

/**
 * PopUp component that displays an image with comments.
 *
 * @param {Object} props - The properties object.
 * @param {string} props.image - The URL of the image to display in the modal.
 *
 * @returns {JSX.Element} The rendered PopUp component.
 *
 * @see https://reactnative.dev/docs/modal
 * @see https://www.npmjs.com/package/react-native-modal
 * @see https://cindypotvin.com/how-to-close-a-react-native-modal-with-a-button/
 */
export default function PopUp({ image }: { image: ImageDisplayProps }) {
	const [modalVisible, setModalVisible] = useState(false);
	const [commentInput, setCommentInput] = useState("");
	const [comments, setComments] = useState<ICustomComment[]>([]);
	const [error, setError] = useState("");
	const { userName, userEmail, ip, userId, setLoggedIn } = useUserContext();

	return (
		<SafeAreaProvider style={{ marginBottom: 20, marginTop: 20 }}>
			<SafeAreaView style={styles.popUpStyles.popUpcenteredView}>
				<View style={styles.popUpStyles.popUpfade}>
					<Modal
						animationIn="fadeInUp"
						animationOut="fadeOutDown"
						isVisible={modalVisible}
						backdropOpacity={1}
						backdropColor="rgba(0, 0, 0, 0.5)"
						onBackdropPress={() => setModalVisible(false)}
						onBackButtonPress={() => setModalVisible(false)}
					>
						{Platform.OS === "android"
							? AndroidPopUpView(
									image,
									comments,
									error,
									commentInput,
									setCommentInput,
									userName,
									userEmail,
									userId,
									ip,
									setComments,
									setError,
									setLoggedIn,
								)
							: PoppedUpView(
									setModalVisible,
									image,
									comments,
									error,
									commentInput,
									setCommentInput,
									userName,
									userEmail,
									userId,
									ip,
									setComments,
									setError,
									setLoggedIn,
								)}
					</Modal>
					<DisplayImage
						setModalVisible={setModalVisible}
						image={image}
						setComments={setComments}
						setError={setError}
						ip={ip}
					/>
				</View>
			</SafeAreaView>
		</SafeAreaProvider>
	);
}

/**
 * Renders a popup view with an image and comments section.
 * The view that pops up when you press on an image.
 * Including the comments, and the submitBox
 *
 * @param setModalVisible - Function to set the visibility of the modal.
 * @param image - Object containing image display properties.
 * @param comments - Array of custom comments to be displayed.
 * @param error - Error message to be displayed if comments fail to load.
 * @param commentInput - The current value of the comment input field.
 * @param setCommentInput - Function to set the value of the comment input field.
 * @param userName - The name of the user submitting a comment.
 * @param userEmail - The email of the user submitting a comment.
 * @returns A JSX element representing the popup view.
 */
function PoppedUpView(
	setModalVisible: React.Dispatch<React.SetStateAction<boolean>>,
	image: ImageDisplayProps,
	comments: ICustomComment[],
	error: string,
	commentInput: string,
	setCommentInput: React.Dispatch<React.SetStateAction<string>>,
	userName: string,
	userEmail: string,
	userId: string | undefined,
	ip: string,
	setComments: React.Dispatch<React.SetStateAction<ICustomComment[]>>,
	setError: React.Dispatch<React.SetStateAction<string>>,
	setLoggedIn: React.Dispatch<React.SetStateAction<boolean>>,
) {
	const { t, i18n } = useTranslation();
	return (
		<View style={styles.popUpStyles.popUpcenteredView}>
			<View>
				{ExitButton(setModalVisible)}
				<View style={styles.popUpStyles.popUpmodalView}>
					<Image
						source={{ uri: image.image.uri.toString() }}
						style={styles.popUpStyles.popUpimage}
					/>
					<View style={styles.popUpStyles.popUpcontainer}>
						<Text style={styles.popUpStyles.popUpcommentsTitle}>
							{t("commentsTitle")}
						</Text>
						{ViewComments(comments, error)}
						{SubmitComments(
							commentInput,
							setCommentInput,
							image.image._id,
							userName,
							userEmail,
							userId,
							ip,
							image.image,
							setComments,
							setError,
							setLoggedIn,
						)}
					</View>
				</View>
			</View>
		</View>
	);
}

/**
 * Renders the Android popup view for displaying an image and comments.
 *
 * This component displays an image along with a like button and a chat icon. When the chat icon is pressed, it opens a modal for submitting and viewing comments.
 * It also handles errors, comment input, and updates the list of comments upon submission.
 *
 * @param {ImageDisplayProps} image - An object containing the image information. The image's URI is used to display the image in the popup.
 * @param {ICustomComment[]} comments - The list of comments associated with the image.
 * @param {string} error - A string containing any error messages related to comment submission or other operations.
 * @param {string} commentInput - The current value of the comment input field.
 * @param {React.Dispatch<React.SetStateAction<string>>} setCommentInput - A function to update the value of the comment input field.
 * @param {string} userName - The name of the user submitting the comment.
 * @param {string} userEmail - The email of the user submitting the comment.
 * @param {string | undefined} userId - The unique identifier of the user, or `undefined` if not available.
 * @param {string} ip - The IP address of the user (or device).
 * @param {React.Dispatch<React.SetStateAction<ICustomComment[]>>} setComments - A function to update the list of comments after submission.
 * @param {React.Dispatch<React.SetStateAction<string>>} setError - A function to update the error message state.
 *
 * @returns {JSX.Element} A JSX element representing the Android popup view, including the image, like button, and comment functionality.
 */
function AndroidPopUpView(
	image: ImageDisplayProps,
	comments: ICustomComment[],
	error: string,
	commentInput: string,
	setCommentInput: React.Dispatch<React.SetStateAction<string>>,
	userName: string,
	userEmail: string,
	userId: string | undefined,
	ip: string,
	setComments: React.Dispatch<React.SetStateAction<ICustomComment[]>>,
	setError: React.Dispatch<React.SetStateAction<string>>,
	setLoggedIn: React.Dispatch<React.SetStateAction<boolean>>,
) {
	const [commentModalVisible, setCommentModalVisible] = useState(false);
	return (
		<View style={styles.popUpStyles.androidPopUpCenteredView}>
			<View>
				{AndroidCommentsPopUpView(
					commentModalVisible,
					setCommentModalVisible,
					comments,
					error,
					image.image,
					commentInput,
					setCommentInput,
					userName,
					userEmail,
					ip,
					setComments,
					setError,
					setLoggedIn,
				)}
				<Image
					source={{ uri: image.image.uri.toString() }}
					style={styles.popUpStyles.androidPopUpImage}
				/>
				<View style={styles.popUpStyles.likeButtonStyle}>
					{LikeButton(image.image, userEmail, ip, userId)}
					<Icon
						name="chat-bubble-outline"
						style={styles.popUpStyles.chatIconStyle}
						onPress={() => setCommentModalVisible(true)}
					/>
				</View>
			</View>
		</View>
	);
}

/**
 * Renders a modal view for displaying and submitting comments on an image.
 *
 * This component shows a modal with a list of comments, an input field for new comments, and a submit button. The modal can be opened and closed using the `commentModalVisible` state.
 * It also handles the submission of new comments, updates the comments list, and displays any error messages.
 *
 * @param {boolean} commentModalVisible - A boolean indicating whether the comment modal is visible or not.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setCommentModalVisible - A function to toggle the visibility of the comment modal.
 * @param {ICustomComment[]} comments - The list of comments associated with the image.
 * @param {string} error - A string containing any error messages related to comment submission or other operations.
 * @param {ImageDisplayProps["image"]} image - The image for which the comments are being displayed. This contains the image's properties, such as its URI.
 * @param {string} commentInput - The current value of the comment input field.
 * @param {React.Dispatch<React.SetStateAction<string>>} setCommentInput - A function to update the value of the comment input field.
 * @param {string} userName - The name of the user submitting the comment.
 * @param {string} userEmail - The email of the user submitting the comment.
 * @param {string} ip - The IP address of the user (or device).
 * @param {React.Dispatch<React.SetStateAction<ICustomComment[]>>} setComments - A function to update the list of comments after submission.
 * @param {React.Dispatch<React.SetStateAction<string>>} setError - A function to update the error message state.
 *
 * @returns {JSX.Element} A JSX element representing the comment modal, including a list of comments, a comment input field, and a submit button.
 */
function AndroidCommentsPopUpView(
	commentModalVisible: boolean,
	setCommentModalVisible: React.Dispatch<React.SetStateAction<boolean>>,
	comments: ICustomComment[],
	error: string,
	image: ImageDisplayProps["image"],
	commentInput: string,
	setCommentInput: React.Dispatch<React.SetStateAction<string>>,
	userName: string,
	userEmail: string,
	ip: string,
	setComments: React.Dispatch<React.SetStateAction<ICustomComment[]>>,
	setError: React.Dispatch<React.SetStateAction<string>>,
	setLoggedIn: React.Dispatch<React.SetStateAction<boolean>>,
) {
	const { t, i18n } = useTranslation();
	const [isFocused, setIsFocused] = useState(false);
	return (
		<Modal
			animationIn="fadeInUp"
			animationOut="fadeOutDown"
			isVisible={commentModalVisible}
			backdropOpacity={1}
			backdropColor="rgba(0, 0, 0, 0.5)"
			onBackdropPress={() => {
				setCommentModalVisible(false);
				setIsFocused(false);
			}}
			onBackButtonPress={() => {
				setCommentModalVisible(false);
				setIsFocused(false);
			}}
		>
			<View style={styles.popUpStyles.androidCommentPopUp}>
				<Text style={styles.popUpStyles.androidCommentPopupTitle}>
					{t("commentsTitle")}
				</Text>
				<View style={styles.popUpStyles.androidCommentViewScroll}>
					{ViewComments(comments, error)}
				</View>
				<View style={styles.popUpStyles.androidCommentSubmitRow}>
					<TextInput
						style={[
							{ borderColor: isFocused ? "blue" : "black" },
							styles.popUpStyles.commentInput,
						]}
						placeholder={t("commentsInput")}
						keyboardType="default"
						value={commentInput}
						onChangeText={setCommentInput}
						maxLength={200}
						onSubmitEditing={SubmitCommentPress(
							commentInput,
							image,
							userName,
							userEmail,
							ip,
							setComments,
							setError,
							setCommentInput,
							setLoggedIn,
						)}
						onFocus={() => {
							setIsFocused(true);
						}}
						onBlur={() => {
							setIsFocused(false);
						}}
					/>
					<Button
						title={t("submitBtn")}
						onPress={SubmitCommentPress(
							commentInput,
							image,
							userName,
							userEmail,
							ip,
							setComments,
							setError,
							setCommentInput,
							setLoggedIn,
						)}
						color={"rgb(0, 149, 255)"}
					/>
				</View>
			</View>
		</Modal>
	);
}

/**
 * Handles the submission of a comment.
 *
 * This function is called when the user presses the submit button after entering a comment. It processes the comment submission by calling the `handleSubmit` function,
 * clears the comment input field, and updates the list of comments or sets an error message as needed.
 *
 * @param {string} commentInput - The text entered by the user in the comment input field.
 * @param {ImageDisplayProps["image"]} image - The image for which the comment is being submitted. This includes the image's properties, such as its `_id`.
 * @param {string} userName - The name of the user submitting the comment.
 * @param {string} userEmail - The email of the user submitting the comment.
 * @param {string} ip - The IP address of the user (or the device).
 * @param {React.Dispatch<React.SetStateAction<ICustomComment[]>>} setComments - The state setter function to update the list of comments after submission.
 * @param {React.Dispatch<React.SetStateAction<string>>} setError - The state setter function to handle and display error messages, if any.
 * @param {React.Dispatch<React.SetStateAction<string>>} setCommentInput - The state setter function to clear the comment input after the comment has been submitted.
 *
 * @returns {Promise<void>} A promise that resolves once the comment submission has been handled. This function does not return any value.
 */
function SubmitCommentPress(
	commentInput: string,
	image: ImageDisplayProps["image"],
	userName: string,
	userEmail: string,
	ip: string,
	setComments: React.Dispatch<React.SetStateAction<ICustomComment[]>>,
	setError: React.Dispatch<React.SetStateAction<string>>,
	setCommentInput: React.Dispatch<React.SetStateAction<string>>,
	setLoggedIn: React.Dispatch<React.SetStateAction<boolean>>,
) {
	return async () => {
		await handleSubmit(
			commentInput,
			image._id,
			userName,
			userEmail,
			ip,
			setComments,
			setError,
			setLoggedIn,
		);
		setCommentInput("");
	};
}

/**
 * Renders a comment input field and a submit button.
 *
 * @param {string} commentInput - The current value of the comment input.
 * @param {React.Dispatch<React.SetStateAction<string>>} setCommentInput - Function to update the comment input value.
 * @returns {JSX.Element} The rendered comment input field and submit button.
 */
function SubmitComments(
	commentInput: string,
	setCommentInput: React.Dispatch<React.SetStateAction<string>>,
	imgId: string,
	userName: string,
	userEmail: string,
	userId: string | undefined,
	ip: string,
	image: ImageDisplayProps["image"],
	setComments: React.Dispatch<React.SetStateAction<ICustomComment[]>>,
	setError: React.Dispatch<React.SetStateAction<string>>,
	setLoggedIn: React.Dispatch<React.SetStateAction<boolean>>,
) {
	const { t, i18n } = useTranslation();
	return (
		<View style={styles.popUpStyles.commentInputWrapper}>
			{LikeButton(image, userEmail, ip, userId)}
			<TextInput
				style={styles.popUpStyles.commentInput}
				placeholder={t("commentsInput")}
				keyboardType="numeric"
				value={commentInput}
				onChangeText={setCommentInput}
				maxLength={200}
			/>
			<Button
				title={t("submitBtn")}
				onPress={async () => {
					await handleSubmit(
						commentInput,
						imgId,
						userName,
						userEmail,
						ip,
						setComments,
						setError,
						setLoggedIn,
					);
					setCommentInput("");
				}}
			/>
		</View>
	);
}

/**
 * A functional component that renders a like button with an icon.
 * The button toggles between liked and unliked states when pressed.
 *
 * @param {ImageDisplayProps["image"]} image - The image object containing details about the image.
 * @param {string} userEmail - The email of the user who is liking the image.
 * @param {string} ip - The IP address of the user.
 * @param {string | undefined} userId - The ID of the user, if available.
 *
 * @returns {JSX.Element} The rendered like button component.
 */
function LikeButton(
	image: ImageDisplayProps["image"],
	userEmail: string,
	ip: string,
	userId: string | undefined,
) {
	const [liked, setLiked] = useState(checkLikeStatus(userId, image.userIds));
	const [likeCount, setLikeCount] = useState(image.userIds.length);
	useEffect(() => {
		setLiked(checkLikeStatus(userId, image.userIds));
	}, [userId, image.userIds]);
	return (
		<View style={styles.popUpStyles.likeCount}>
			<Icon
				name={liked ? "favorite" : "favorite-outline"}
				onPress={async () => {
					try {
						await updateLike(image._id, userEmail, ip);
						setLiked(!liked);
						setLikeCount(await getLikeCount(image._id, ip));
					} catch (error) {
						console.error(error);
					}
				}}
				color={liked ? "red" : "black"}
			/>
			<Text>{likeCount}</Text>
		</View>
	);
}

/**
 * Fetches the like count for a given image.
 *
 * @param {string} imageId - The ID of the image to fetch the like count for.
 * @param {string} ip - The IP address or base URL of the server to fetch the like count from.
 * @returns {Promise<number>} A promise that resolves to the like count of the image.
 * @throws {Error} If there is an error fetching the like count.
 */
async function getLikeCount(imageId: string, ip: string) {
	const response = await fetch(`${ip}/api/images/getLikes/${imageId}`);
	if (!response.ok) {
		throw new Error("Error fetching comments, please try again later");
	}
	const data = await response.json();
	return data.likeCount;
}

/**
 * Checks if a user has liked an image.
 *
 * @param userId - The ID of the user to check.
 * @param userIdInImages - An array of user IDs who have liked the image.
 * @returns A boolean indicating whether the user has liked the image.
 */
function checkLikeStatus(userId: string | undefined, userIdInImages: string[]) {
	return userId ? userIdInImages.includes(userId) : false;
}

/**
 * Sends a request to update the like status of an image.
 *
 * @param {string} imageId - The unique identifier of the image to be liked.
 * @param {string} email - The email of the user who is liking the image.
 * @param {string} ip - The IP address of the server where the request should be sent.
 * @returns {Promise<void>} A promise that resolves when the request is complete.
 */
async function updateLike(imageId: string, email: string, ip: string) {
	await fetch(`${ip}/api/images/like/${imageId}`, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ email: email }),
	});
}

/**
 * Renders a list of comments or an error message inside a scrollable view.
 *
 * @param {ICustomComment[]} comments - An array of comment objects to display.
 * @param {string} error - An error message to display if there are no comments or an error occurred.
 * @returns {JSX.Element} A JSX element containing the comments or an error message.
 */
function ViewComments(comments: ICustomComment[], error: string) {
	return (
		<View style={styles.popUpStyles.commentSection}>
			<ScrollView style={styles.popUpStyles.scrollComment}>
				{comments.length !== 0 && error === "" ? (
					comments.map((comment) => (
						<View
							key={comment._id}
							style={styles.popUpStyles.commentViewerWrapper}
						>
							<View>
								<Text style={styles.popUpStyles.commentUserName}>
									{comment.username}
								</Text>
							</View>
							<Text> {comment.text}</Text>
						</View>
					))
				) : (
					<Text>{error}</Text>
				)}
			</ScrollView>
		</View>
	);
}

/**
 * ExitButton component renders a button that closes the modal when pressed.
 *
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setModalVisible - Function to update the modal visibility state.
 * @returns {JSX.Element} A TouchableOpacity component with a text "X" to close the modal.
 */
function ExitButton(
	setModalVisible: React.Dispatch<React.SetStateAction<boolean>>,
) {
	return (
		<TouchableOpacity onPress={() => setModalVisible(false)}>
			<Text style={styles.popUpStyles.popUpmodalHeaderCloseText}>X</Text>
		</TouchableOpacity>
	);
}

/**
 * Handles the submission of a comment.
 *
 * @param {string} comment - The comment text to be submitted.
 * @param {string} imgId - The ID of the image associated with the comment.
 * @param {string} userName - The name of the user submitting the comment.
 * @param {string} userEmail - The email of the user submitting the comment.
 * @returns {Promise<void>} A promise that resolves when the comment is successfully submitted.
 * @throws {Error} Throws an error if the submission fails.
 */
async function handleSubmit(
	comment: string,
	imgId: string,
	userName: string,
	userEmail: string,
	ip: string,
	setComments: React.Dispatch<React.SetStateAction<ICustomComment[]>>,
	setError: React.Dispatch<React.SetStateAction<string>>,
	setLoggedIn: React.Dispatch<React.SetStateAction<boolean>>,
) {
	try {
		const token = await getToken("jwtToken");
		let parsedToken = "";
		if (token) {
			parsedToken = JSON.parse(token);
		}
		const form = {
			userId: userEmail,
			imageId: imgId,
			username: userName,
			text: comment,
			date: new Date().toISOString(),
		};
		const response = await fetch(`${ip}/api/comments`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				// biome-ignore lint/style/useNamingConvention: <explanation>
				Authorization: `Bearer ${parsedToken}`,
			},
			body: JSON.stringify(form),
		});
		const data = await response.json();
		if (data.error && data.error === "Token has expired") {
			clearTokens();
			setLoggedIn(false);
		}
		if (!response.ok) {
			throw new Error("Something went wrong");
		}
		await fetchComments(setComments, imgId, setError, ip);
	} catch (e) {
		// For now
		console.error(e);
	}
}

/**
 * DisplayImage component renders an image inside a pressable area.
 * This is for the popup of an image (image press => popup.)
 *
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setModalVisible - Function to set the modal visibility state.
 *
 * @returns {JSX.Element} The rendered component.
 *
 * @example
 * <DisplayImage setModalVisible={setModalVisible} />
 *
 */
function DisplayImage({
	setModalVisible,
	image,
	setComments,
	setError,
	ip,
}: {
	setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
	image: ImageDisplayProps;
	setComments: React.Dispatch<React.SetStateAction<Array<ICustomComment>>>;
	setError: React.Dispatch<React.SetStateAction<string>>;
	ip: string;
}) {
	return (
		<TouchableOpacity>
			<Pressable
				onPress={async () => {
					await fetchComments(setComments, image.image._id, setError, ip);
					setModalVisible(true);
				}}
			>
				<ImageDisplay image={image.image} />
			</Pressable>
		</TouchableOpacity>
	);
}

/**
 * Fetches comments for a given image and updates the state with the fetched comments.
 *
 * @param setComments - A React state setter function to update the comments state.
 * @param imageId - The ID of the image for which to fetch comments.
 *
 * @throws Will throw an error if the fetch request fails.
 */
async function fetchComments(
	setComments: React.Dispatch<React.SetStateAction<Array<ICustomComment>>>,
	imageId: string,
	setError: React.Dispatch<React.SetStateAction<string>>,
	ip: string,
) {
	try {
		const response = await fetch(`${ip}/api/comments/${imageId}`);
		if (!response.ok) {
			throw new Error("Error fetching comments, please try again later");
		}
		const data = await response.json();
		setComments(data);
	} catch (error) {
		if (error instanceof Error) {
			setError(error.message);
		}
		console.error(error);
	}
}
