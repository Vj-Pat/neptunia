import React, { useEffect, useState } from "react";
import {
	ScrollView,
	Text,
	Image,
	TouchableOpacity,
	View,
	TextInput,
} from "react-native";
import styles from "../styles";
import profileStyles from "../styles/profileStyles";
import { updateUser, deleteImg } from "../components/userComponents";
import { Picker } from '@react-native-picker/picker';
import { useUserContext } from "../_layout"; // Import the context hook
import { useTranslation } from 'react-i18next';
import type { ImageType, ImageDisplayProps } from "../types/imageTypes";
import {ImageEdit} from "../components/imageEdit";
import PopUp from "../components/popup";
import { useIsFocused } from "@react-navigation/native";
import AwesomeAlert from "react-native-awesome-alerts";

export default function UserPage() {
	// Access user data and setters from context
	const {
		userName,
		userEmail,
		userDescription,
		userPicture,
		setUserName,
		setUserDescription,
		ip
	} = useUserContext();
	const [images, setImages] = useState<ImageDisplayProps["image"][]>([]);
	const [isEditing, setIsEditing] = useState(false);
	const { t, i18n } = useTranslation();
	const isFocused = useIsFocused();
	const [selectedImage, setSelectedImage] = useState<ImageType | null>(null);
	const [showDeleteAlert, setShowDeleteAlert] = useState(false);
	const [imageToDelete, setImageToDelete] = useState<string | null>(null);

	function changeLanguage(lang: string) {
		i18n.changeLanguage(lang);
	};

	// Handle Save operation
	async function handleSave() {
		try {
			await updateUser(userEmail, userName, userDescription, ip);
			setIsEditing(false);
		} catch (error) {
			console.error(t('errorUpdateUser'), error);
		}
	}

	// Show delete confirmation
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
				console.error(t('errorDeleteImage'), error);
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

	useEffect(() => {
		async function fetchPosts() {
			try {
				const resp = await fetch(
					`${ip}/api/images/user/${userEmail}`,
				);

				const data = await resp.json();
				if(!data.images){
					return;
				}
				const sortedData = data.images.sort(
					(a: ImageType, b: ImageType) =>
						new Date(b.date).getTime() - new Date(a.date).getTime()
				);

				setImages(sortedData);
			} catch (e) {
				console.error(t('errorFetchPosts'), e)
			}
		} 

		if(isFocused) {
			fetchPosts();
		}
	}, [ip, userEmail, isFocused, t])

	return (
		<ScrollView contentContainerStyle={profileStyles.profileStyles.container}>
			<View style={profileStyles.profileStyles.profileContainer}>
				{userPicture && (
					<Image
						source={{ uri: userPicture }}
						style={profileStyles.profileStyles.profileImage}
					/>
				)}
				<View>
					{isEditing ? (
						<View>
							<View style={profileStyles.profileStyles.profileTile}>
								<Text>{t('nameLabel')}:</Text>
								<TextInput
								style={profileStyles.profileStyles.input}
								value={userName}
								onChangeText={setUserName}
								placeholder={t("nameInput")}
								maxLength={50}
								/>
							</View>
							<View style={profileStyles.profileStyles.profileTile}>
								<Text>{t('descriptionLabel')}:</Text>
								<TextInput
									style={[profileStyles.profileStyles.input, { flexWrap: "wrap"}]}
									multiline={true}
									textAlignVertical="top"
									value={userDescription}
									onChangeText={setUserDescription}
									placeholder={t("descriptionInput")}
									maxLength={75}
								/>
							</View>
							<View style={profileStyles.profileStyles.profileTile}>
								<TouchableOpacity
									onPress={handleSave}
									style={profileStyles.profileStyles.saveBtn}
								>
									<Text
										style={profileStyles.profileStyles.saveBtnText}
									>
										{t("saveBtn")}
									</Text>
								</TouchableOpacity>
							</View>
						</View>
					) : (
						<>
							<View style={profileStyles.profileStyles.profileTile}>
								<Text style={profileStyles.profileStyles.nameText}>
									{userName}
								</Text>
								<TouchableOpacity
									onPress={() => setIsEditing(true)}
									style={profileStyles.profileStyles.editBtn}
								>
									<Text style={profileStyles.profileStyles.editBtnText}>{t("editProfileBtn")}</Text>
								</TouchableOpacity>
								<Picker
									selectedValue={i18n.language}
									style={profileStyles.profileStyles.pickerBtn}
									onValueChange={(itemValue) => changeLanguage(itemValue)}
									mode="dropdown"
								>
									<Picker.Item label="English" value="en" />
									<Picker.Item label="Français" value="fr" />
									<Picker.Item label="Español" value="es" />
									<Picker.Item label="Deutsch" value="de" />
									<Picker.Item label="日本語" value="jp" />
								</Picker>
							</View>
							<View style={profileStyles.profileStyles.profileTile}>
								<Text style={profileStyles.profileStyles.descriptionText}>
									{userDescription}
								</Text>
							</View>
						</>
					)}
				</View>
			</View>

			<View>
				{images.length > 0 && (
					<View style={styles.styles.galleryContainer}>
						{images.map((image) => (
							<View key={image._id} style={styles.styles.galleryItem}>
								<View style={styles.popUpStyles.headerContainer}>
									<TouchableOpacity
									onPress={() => setSelectedImage(image)}
									>
										<Text style={styles.popUpStyles.popUpmodalHeaderEditText}>
											{t('editBtn')}
										</Text>
									</TouchableOpacity>

									<TouchableOpacity
										onPress={() => handleDeletePrompt(image._id)}
									>
										<Text style={styles.popUpStyles.popUpmodalHeaderCloseText}>
											X
										</Text>
									</TouchableOpacity>
									
								</View>
								<PopUp image={{ image }} />
							</View>
						))}
					</View>
				)}
			</View>
			{selectedImage && (
    		<ImageEdit 
					oldImage={selectedImage} 
					onClose={() => setSelectedImage(null)}
					onEditSuccess={(updatedImage) => {
							setImages((prevImages) =>
									prevImages.map((img) =>
											img._id === updatedImage._id ? updatedImage : img
									)
							);
					}}
    		/>
			)}
			<AwesomeAlert
				show={showDeleteAlert}
				title={t('imgDeleteTitle')}
				showCancelButton={true}
				showConfirmButton={true}
				closeOnTouchOutside={false}
				onDismiss={cancelDelete}
				closeOnHardwareBackPress={false}
				cancelText={t('imgCancelBtn')}
				confirmText={t('imgConfirmBtn')}
				cancelButtonColor="#FFE3E3"
				confirmButtonColor="#C9E9D2"
				onCancelPressed={cancelDelete}
				onConfirmPressed={handleConfirmDelete}
				messageStyle={{
					textAlign: 'center',
				}}
			/>
		</ScrollView>
	);
}
