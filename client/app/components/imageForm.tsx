import React, { useState } from "react";
import {
	View,
	Text,
	TextInput,
	Button,
	TouchableOpacity,
	Image,
	Alert,
	ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useUserContext } from "../_layout";
import { useTranslation } from "react-i18next";
import { clearTokens, getToken } from "./token";
import { useNavigation } from "@react-navigation/native";
import formStyles from "../styles/imageStyles";
import AwesomeAlert from "react-native-awesome-alerts";

export function ImgForm() {
	const [name, setName] = useState<string>("");
	const [tags, setTags] = useState<string>("");
	const [imageUri, setImageUri] = useState<string | null>(null);
	const [selectedFile, setSelectedFile] = useState<{
		uri: string;
		name: string;
		type: string;
	} | null>(null);
	const [showAlert, setShowAlert] = useState(false);
	const [alertTitle, setAlertTitle] = useState("");
	const { ip, userEmail, setImages } = useUserContext();
	const { t } = useTranslation();
	const { setLoggedIn } = useUserContext();

	const nav = useNavigation();

	const handleFileChange = async () => {
		const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (status !== "granted") {
			showErrorAlert(t('errorCamPerm'));
			return;
		}

		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ["images"],
			allowsEditing: true,
			aspect: [4, 3],
			quality: 1,
		});

		if (!result.canceled && result.assets.length > 0) {
			const asset = result.assets[0];

			if (!asset.mimeType?.startsWith("image/")) {
				showErrorAlert(t('errorNonImageFile'))
				setImageUri(null);
				setSelectedFile(null);
				return;
			}

			const file = {
				uri: asset.uri,
				name: asset.fileName || `image_${Date.now()}.jpg`, // need theses to satify  null condition
				type: asset.mimeType || "image/jpeg",
			};

			setImageUri(asset.uri);
			setSelectedFile(file);
		}
	};

	function showErrorAlert(title: string){
		setAlertTitle(title);
		setShowAlert(true);
	};

	function handleAlertOff(){
		setShowAlert(false);
	}

	const handleSubmit = async () => {
		if (!selectedFile || !name) {
			showErrorAlert(t('errorMissingImgTitle'))
			return;
		}

		try {
			// Fetch the image from the URI and convert it to a Blob
			const blobresponse = await fetch(selectedFile.uri);
			const blob = await blobresponse.blob();
			// Create FormData and append the necessary fields
			const formData = new FormData();
			formData.append("name", name);
			formData.append("tags", tags);
			formData.append("email", userEmail);
			formData.append("image", blob, selectedFile.name); // Append the Blob here

			const token = await getToken("jwtToken");
			let parsedToken = "";
			if (token) {
				parsedToken = JSON.parse(token);
			}
			// Send the request
			const response = await fetch(`${ip}/api/uploadImg`, {
				method: "POST",
				headers: {
					// biome-ignore lint/style/useNamingConvention: <explanation>
					Authorization: `Bearer ${parsedToken}`,
				},
				body: formData,
			});

			if (response.ok) {
				const data = await response.json();
				setImages((prev) => {
					return [data.data, ...prev];
				});
				(nav.navigate as (screenName: string) => void)("userProfile");
			} else {
				const data = await response.json();
				if (data.error && data.error === "Token has expired") {
					clearTokens();
					setLoggedIn(false);
				}
			}
		} catch (error) {
			console.error("Error uploading:", error);
			showErrorAlert(t('errorUploading'));
		}
	};

	return (
		<ScrollView style={formStyles.formStyles.scrollContainer}>
			<View style={formStyles.formStyles.container}>
				<View style={formStyles.formStyles.formTile}>
					<Text style={formStyles.formStyles.formHeader}>{t('imagePostHeader')}</Text>
				</View>
				<View style={formStyles.formStyles.formTile}>
					<Text style={formStyles.formStyles.formTitle}>{t("imageNameLabel")}:</Text>
					<TextInput
						style={formStyles.formStyles.formInput}
						placeholder={t("imageNameInput")}
						value={name}
						onChangeText={setName}
						maxLength={100}
					/>
				</View>
				<View style={formStyles.formStyles.formTile}>
					<Text style={formStyles.formStyles.formTitle}>{t("tagLabel")}:</Text>
					<TextInput
						style={formStyles.formStyles.formInput}
						placeholder={t("tagInput")}
						value={tags}
						onChangeText={setTags}
						maxLength={150}
					/>
				</View>
				<View style={formStyles.formStyles.formTile}>
					<Text style={formStyles.formStyles.formTitle}>{t("imageLabel")}:</Text>
					<View style={formStyles.formStyles.imageInputContainer}>
						{!imageUri ? (
							<>
								<Image
									source={require('../../assets/images/camera-icon.png')}
									style={formStyles.formStyles.imagePlaceholder}
								/>
								<Text style={{ color: '#757575', marginBottom: 10 }}>
									{t('selectImageToUpload')}
								</Text>
							</>
						) : null}
						
						<TouchableOpacity 
							onPress={handleFileChange}
							style={formStyles.formStyles.imageSelectButton}
						>
							<Text style={formStyles.formStyles.imageSelectText}>
								{imageUri ? t("changeImage") : t("selectImage")}
							</Text>
						</TouchableOpacity>
						
						{imageUri && (
							<View style={formStyles.formStyles.selectedImageContainer}>
								<Image 
									source={{ uri: imageUri }} 
									style={formStyles.formStyles.selectedImage} 
								/>
								<Text style={{ marginTop: 5, color: '#CCC' }}>
									{selectedFile?.name || t('selectedImage')}
								</Text>
							</View>
						)}
					</View>
				</View>
				<View style={formStyles.formStyles.formTile}>
					<TouchableOpacity 
						onPress={handleSubmit}
						style={formStyles.formStyles.uploadBtn}
					>
						<Text style={formStyles.formStyles.uploadBtnText}>
							{t('uploadBtn')}
						</Text>
					</TouchableOpacity>
				</View>
			</View>
			<AwesomeAlert
				show={showAlert}
				title={alertTitle}
				closeOnTouchOutside={false}
				onDismiss={handleAlertOff}
				closeOnHardwareBackPress={true}
				showConfirmButton={true}
				confirmText={t('imgConfirmBtn')}
				confirmButtonColor="#C9E9D2"
				onConfirmPressed={handleAlertOff}
				showCancelButton={false}
				titleStyle={{ fontSize: 18, fontWeight: 'bold', textAlign: 'center', color: 'red' }}
				contentContainerStyle={{ width: "70%" }}
			/>
		</ScrollView>
	);
}
