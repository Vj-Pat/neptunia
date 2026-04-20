import type React from "react";
import { useState } from "react";
import { FlatList, ScrollView } from "react-native";
import { SearchBar } from "@rneui/themed";
import type { ImageDisplayProps } from "../types/imageTypes";
import { useUserContext } from "../_layout";
import PopUp from "../components/popup";
import { useTranslation } from "react-i18next";

export default function Explore() {
	const [search, setSearch] = useState("");
	const { ip } = useUserContext();
	const [images, setImages] = useState<ImageDisplayProps["image"][]>([]);
	const { t, i18n } = useTranslation();
	return (
		<ScrollView>
			<SearchBar
				placeholder={t('searchInput')}
				onChangeText={async (e) => {
					setSearch(e);	
					if(e === ""){
						setImages([]);
					}
					await fetchImages(ip, e, setImages);
				}}
				value={search}
				lightTheme={true}
			/>
			{images.length >= 1 && (
				<FlatList
				    data={images}
				    renderItem={({ item: image }) => (
				        <PopUp key={image._id} image={{ image }} />
				    )}
				    onEndReachedThreshold={0.5}
				/>
			)}
		</ScrollView>
	);
}

/**
 * Fetches images from the server and updates the state with the fetched images.
 *
 * @param {string} ip - The IP address of the server.
 * @param {string} e - The endpoint or query parameter for fetching images.
 * @param {React.Dispatch<React.SetStateAction<ImageDisplayProps["image"][]>>} setImages - The state setter function to update the images.
 *
 * @throws {Error} Throws an error if the fetch request fails.
 *
 * @returns {Promise<void>} A promise that resolves when the images are successfully fetched and the state is updated.
 */
async function fetchImages(
	ip: string,
	e: string,
	setImages: React.Dispatch<React.SetStateAction<ImageDisplayProps["image"][]>>,
) {
	try {
		const response = await fetch(`${ip}/api/images/title/${e}`);
		if (!response.ok) {
            setImages([]);
			throw new Error("Something went wrong while searching images");
		}
		const data = await response.json();
		setImages(data.images);
	} catch (error) {
		console.error(error);
	}
}
