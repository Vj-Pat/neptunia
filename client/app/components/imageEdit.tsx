import type React from "react";
import { useState } from "react";
import {
	View,
	Text,
	TextInput,
	Button,
	Image,
	TouchableOpacity,
} from "react-native";
import styles from "./imageFormStyle";
import { useUserContext } from "../_layout";
import { useTranslation } from "react-i18next";
import style from "../styles";
import type { ImageType, ImageDisplayProps } from "../types/imageTypes";
import Modal from "react-native-modal";

interface ImageEditProps {
    oldImage: ImageType;
    onClose: () => void;
    onEditSuccess: (updatedImage: ImageType) => void;
}

export const ImageEdit: React.FC<ImageEditProps> = ({ oldImage, onClose, onEditSuccess }) => {
    const [name, setName] = useState<string>(oldImage.name);
    const [modalVisible, setModalVisible] = useState(true);
    const [tags, setTags] = useState<string>(oldImage.tags.join(" "));
    const [status, setStatus] = useState<string>("");
    const { ip, userEmail } = useUserContext();
    const { t } = useTranslation();

    // Handle submit 
    const handleSubmit = async () => {
        try {
            if(name === "") {
                setStatus(t('nameEmpty'));
                return;
            }
            const response = await fetch(`${ip}/api/image/editdImg`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json", 
                },
                body: JSON.stringify({
                    name,
                    tags,
                    email: userEmail,
                    id: oldImage._id,
                })
            });

            if (response.ok) {
                const updatedImage = { ...oldImage, name, tags: tags.split(" ") };
                onEditSuccess(updatedImage); // Update local state
                setStatus(t("uploadSuccess"));
                onClose(); // Close after successful edit
            } else {
                setStatus(t("uploadFail"));
            }
        } catch (error) {
            console.error("Error uploading:", error);
            setStatus(t("error"));
        }
    };

    return (
        <View>
            <Modal
                animationIn="fadeInUp"
                animationOut="fadeOutDown"
                isVisible={modalVisible}
                backdropOpacity={1}
                backdropColor="rgba(0, 0, 0, 0.5)"
                onBackdropPress={() => {
                    setModalVisible(false);
                    onClose();
                }}
                onBackButtonPress={() => {
                    setModalVisible(false);
                    onClose();
                }}
                style={{margin: 0, justifyContent: 'center', alignItems: 'center'}} 
            >
                <View style={style.styles.modalContainer}>
                    <Text style={style.styles.centerTitle}>{t('editMode')}</Text>
                    <TouchableOpacity onPress={onClose}>
                        <Text style={style.popUpStyles.popUpmodalHeaderCloseText}>X</Text>
                    </TouchableOpacity>
                    <Image source={{ uri: oldImage.uri }} style={style.styles.image} />

                    <TextInput style={styles.input} value={name} onChangeText={setName} maxLength={100} placeholder={t('nameInput')}/>
                    <TextInput style={styles.input} value={tags} onChangeText={setTags} maxLength={150} placeholder={t('tagInput')}/>

                    <Button title={t("submitBtn")} onPress={handleSubmit} />
                    <Text style={styles.statusText}>{status}</Text>
                </View>
            </Modal>
        </View>
    );
};