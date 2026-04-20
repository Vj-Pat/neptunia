import type React from "react";
import { useEffect, useState } from "react";
import {
	Text,
	Pressable,
	View,
	TouchableOpacity,
	TextInput,
	Platform,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import styles from "../styles";
import { ImageDisplay } from "./image";
import type { ImageDisplayProps, ImageType } from "../types/imageTypes";
import { useUserContext } from "../_layout";
import { useTranslation } from "react-i18next";

import { t } from "i18next";
import { deleteImg, updateUser } from "./userComponents";
import type { UserDisplayProps } from "../types/userTypes";
import AwesomeAlert from "react-native-awesome-alerts";

/**
 * a component that renders a list of images of a certain user
 * @param user - user object who we will be fetching and displaying the images of
 * @returns a jsx element that displays a list of images from the user
 */
export default function UserPopUp({ user }: UserDisplayProps) {
	const [modalVisible, setModalVisible] = useState(false);
	const [error, setError] = useState("");
	const { userEmail, ip } = useUserContext();
	const [showDeleteAlert, setShowDeleteAlert] = useState(false);
	const [imageToDelete, setImageToDelete] = useState<string | null>(null);
	const [images, setImages] = useState<ImageDisplayProps["image"][]>([]);

	const handleDeletePrompt = (imageId: string) => {
		setImageToDelete(imageId);
		setShowDeleteAlert(true);
	};

	// Handle confirm delete
	const handleConfirmDelete = async () => {
		if (imageToDelete) {
			try {
				await deleteImg(imageToDelete, userEmail, ip);
				setImages((prevImages) =>
					prevImages.filter((img) => img._id !== imageToDelete),
				);
			} catch (error) {
				console.error(t("errorDeleteImage"), error);
			}
		}
		// Reset and close alert
		setShowDeleteAlert(false);
		setImageToDelete(null);
	};

	// Close alert without deleting
	const cancelDelete = () => {
		setShowDeleteAlert(false);
		setImageToDelete(null);
	};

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
									images,
									handleDeletePrompt,
									showDeleteAlert,
									cancelDelete,
									handleConfirmDelete,
									error,
								)
							: PoppedUpView(
									setModalVisible,
									images,
									handleDeletePrompt,
									showDeleteAlert,
									cancelDelete,
									handleConfirmDelete,
									error,
								)}
					</Modal>
					<DisplayUser
						setModalVisible={setModalVisible}
						setError={setError}
						ip={ip}
						user={user}
						setImages={setImages}
						currentUserEmail={userEmail}
					/>
				</View>
			</SafeAreaView>
		</SafeAreaProvider>
	);
}

/**
 * Popup for displaying all images from a user, can also delete them
 *
 * @param - setModalVisible used for changing whether the popup is shown or not
 * @param - image a list of images to display
 * @param - setSelectedImage the image we have clicked on
 * @param - handleDeletePrompt function that is preparing for the image to be deleted
 * @param - showDeleteAlert boolean to indicate if we should show the delete alert
 * @param - cancelDelete function to cancel the delete
 * @param - handleConfirmDelete function to accept the delete
 *
 * @returns {JSX.Element} The rendered web popped up view that contains all images from that user.
 */
function PoppedUpView(
	setModalVisible: React.Dispatch<React.SetStateAction<boolean>>,
	image: ImageDisplayProps["image"][],
	handleDeletePrompt: (imageId: string) => void,
	showDeleteAlert: boolean,
	cancelDelete: () => void,
	handleConfirmDelete: () => void,
	error: string,
) {
	const { t, i18n } = useTranslation();
	return (
		<View style={styles.popUpStyles.popUpcenteredView}>
			<View>
				{ExitButton(setModalVisible)}
				<View style={styles.popUpStyles.popUpmodalView}>
					<View>
						<Text>Images</Text>
						{image.length > 0 && (
							<View style={styles.styles.galleryContainer}>
								{image.map((image) => (
									<View key={image._id} style={styles.styles.galleryItem}>
										<View style={styles.popUpStyles.headerContainer}>
											<Text style={styles.popUpStyles.popUpmodalHeaderEditText}>
												{t("editBtn")}
											</Text>
											<TouchableOpacity
												onPress={() => handleDeletePrompt(image._id)}
											>
												<Text
													style={styles.popUpStyles.popUpmodalHeaderCloseText}
												>
													X
												</Text>
											</TouchableOpacity>
										</View>
										<ImageDisplay image={image} />
									</View>
								))}
							</View>
						)}
						{image.length === 0 && <Text>No posts yet!</Text>}
						{error !== "" && <Text>error:{error}</Text>}
					</View>
					{deleteAlert(showDeleteAlert, cancelDelete, handleConfirmDelete)}
				</View>
			</View>
		</View>
	);
}

/**
 * Popup for displaying all images from a user, can also delete them, for android
 *
 * @param - image a list of images to display
 * @param - handleDeletePrompt function that is preparing for the image to be deleted
 * @param - showDeleteAlert boolean to indicate if we should show the delete alert
 * @param - cancelDelete function to cancel the delete
 * @param - handleConfirmDelete function to accept the delete
 *
 * @returns {JSX.Element} The rendered android popped up view that contains all images from that user.
 */
function AndroidPopUpView(
	image: ImageDisplayProps["image"][],
	handleDeletePrompt: (imageId: string) => void,
	showDeleteAlert: boolean,
	cancelDelete: () => void,
	handleConfirmDelete: () => void,
	error: string,
) {
	return (
		<View style={styles.popUpStyles.androidPopUpCenteredView}>
			<View>
				<View>
					{image.length > 0 && (
						<View style={styles.styles.galleryContainer}>
							{image.map((image) => (
								<View key={image._id} style={styles.styles.galleryItem}>
									<View style={styles.popUpStyles.headerContainer}>
										<Text style={styles.popUpStyles.popUpmodalHeaderEditText}>
											{t("editBtn")}
										</Text>
										<TouchableOpacity
											onPress={() => handleDeletePrompt(image._id)}
										>
											<Text
												style={styles.popUpStyles.popUpmodalHeaderCloseText}
											>
												X
											</Text>
										</TouchableOpacity>
									</View>
									<ImageDisplay image={image} />
								</View>
							))}
						</View>
					)}
					{image.length === 0 && <Text>No posts yet!</Text>}
					{error !== "" && <Text>error:{error}</Text>}
				</View>
				{deleteAlert(showDeleteAlert, cancelDelete, handleConfirmDelete)}
			</View>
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
 * fetches images from
 * @param - setImages react setState function for images
 * @param - email the user email we want to fetch images for
 * @param - setError set an Error if we encounter one during fetch
 * @param - ip the ip of our app
 */
async function fetchImages(
	setImages: React.Dispatch<
		React.SetStateAction<Array<ImageDisplayProps["image"]>>
	>,
	email: string,
	setError: React.Dispatch<React.SetStateAction<string>>,
	ip: string,
) {
	try {
		const resp = await fetch(`${ip}/api/images/user/${email}`);

		const data = await resp.json();

		if (data.images) {
			const sortedData = data.images.sort(
				(a: ImageType, b: ImageType) =>
					new Date(b.date).getTime() - new Date(a.date).getTime(),
			);

			setImages(sortedData);
		}
	} catch (error) {
		if (error instanceof Error) {
			setError(error.message);
		}
		console.error(error);
	}
}

/**
 * Display User renders a popup of a list of images from a certain user
 *
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setModalVisible - Function to set the modal visibility state.
 * @param {React.Dispatch<React.SetStateAction<string>>} props.setError - function to set an error string.
 * @param {string} props.ip - the ip of our app.
 * @param {UserDisplayProps["user"]} props.user - the user object of the clicked on popup.
 * @param {React.Dispatch<React.SetStateAction<ImageDisplayProps["image"][]>>} props.setImages - react state function to set images.
 *
 * @returns {JSX.Element} The rendered component.
 *
 */
function DisplayUser({
	setModalVisible,
	setError,
	ip,
	user,
	setImages,
	currentUserEmail,
}: {
	setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
	setError: React.Dispatch<React.SetStateAction<string>>;
	ip: string;
	user: UserDisplayProps["user"];
	setImages: React.Dispatch<React.SetStateAction<ImageDisplayProps["image"][]>>;
	currentUserEmail: string;
}) {
	const [userName, setUserName] = useState(user.name.toString());
	const [isEditing, setIsEditing] = useState(false);
	const [banned, setBanned] = useState(user.banned)

	async function banUser(){
		if (user.email !== undefined && user.email !== null && user.email !== "") {
			try {
				const resp = await fetch(`${ip}/api/user/ban/${user.email}`, {
					method: "PUT",
				});
			} catch (e) {
				console.error("error fetching status", e);
			}
		}
	};

	async function handleSave() {
		try {
			await updateUser(
				user.email.toString(),
				userName,
				user.description.toString(),
				ip,
			);
			setIsEditing(false);
		} catch (error) {
			console.error(t("errorUpdateUser"), error);
		}
	}
	return (
		<View style={styles.styles.postImageContainer}>
			<Text style={{ margin: 5 }}>name: {userName}</Text>
			<Text>email: {user.email.toString()}</Text>
			<Text>user type: {user.admin === true ? "admin" : "user"}</Text>
			<Text>ban status: {banned.toString()}</Text>
			{isEditing ? (
				<>
					<TextInput
						style={styles.styles.input}
						value={userName}
						onChangeText={setUserName}
						placeholder={t("nameLabel")}
						maxLength={100}
					/>
					<TouchableOpacity onPress={handleSave}>
						<Text style={styles.styles.saveButton}>{t("saveBtn")}</Text>
					</TouchableOpacity>
				</>
			) : (
				<>
					<TouchableOpacity onPress={() => setIsEditing(true)}>
						<Text style={styles.styles.edit}>{t("editBtn")}</Text>
					</TouchableOpacity>
				</>
			)}

			{currentUserEmail !== user.email && (
				<TouchableOpacity onPress={() => {
					banUser();
					if (banned){
						setBanned(false)
					} else {
						setBanned(true)
					}
				}}>
					<Text style={styles.styles.edit}>
						{banned === true ? "Unban user" : "Ban user"}
					</Text>
				</TouchableOpacity>
			)}

			<TouchableOpacity
				onPress={async () => {
					await fetchImages(setImages, user.email, setError, ip);
					setModalVisible(true);
				}}
			>
				<Text style={styles.styles.edit}>See posts</Text>
			</TouchableOpacity>
		</View>
	);
}

/**
 * function that returns an alert to be displayed
 * @param showDeleteAlert - boolean indicating if we should show an alert or not
 * @param cancelDelete - function to cancel the delete
 * @param handleConfirmDelete - function to delete after confirming
 * @returns - jsx element that shows an alert confirming or deleting an image
 */
function deleteAlert(
	showDeleteAlert: boolean,
	cancelDelete: () => void,
	handleConfirmDelete: () => void,
) {
	return (
		<AwesomeAlert
			show={showDeleteAlert}
			title={t("imgDeleteTitle")}
			showCancelButton={true}
			showConfirmButton={true}
			closeOnTouchOutside={false}
			onDismiss={cancelDelete}
			closeOnHardwareBackPress={false}
			cancelText={t("imgCancelBtn")}
			confirmText={t("imgConfirmBtn")}
			cancelButtonColor="#789DBC"
			confirmButtonColor="#C9E9D2"
			onCancelPressed={cancelDelete}
			onConfirmPressed={handleConfirmDelete}
			messageStyle={{
				textAlign: "center",
			}}
		/>
	);
}
