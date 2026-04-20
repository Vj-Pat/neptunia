import React, { useEffect, useState } from "react";
import {
	ActivityIndicator,
	Button,
	FlatList,
	TouchableOpacity,
	View,
	Text,
} from "react-native";
import styles from "../styles";
import PopUp from "../components/popup";
import { useUserContext } from "../_layout";
import type { ImageDisplayProps } from "../types/imageTypes";

const pageSize = 15;

export default function HomePage() {
	const { ip, setLoggedIn, images, setImages } = useUserContext();
	const [loading, setLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [page, setPage] = useState(1);
	
	async function fetchPosts() {
		if (!hasMore) return;
		if(loading) return;
		try {
			setLoading(true);

			const resp = await fetch(
				`${ip}/api/images?page=${page}&pageSize=${pageSize}`,
			);

			if (resp.status === 404) {
				setHasMore(false);
				setLoading(false);
				return;
			}

			const data = await resp.json();

			if (data.images.length < pageSize || data.images === undefined) {
				setHasMore(false);
			}

			setImages((prevImages) =>
				prevImages
					? sortByDate([...prevImages, ...data.images])
					: sortByDate(data.images),
			);
			setPage((prev) => prev + 1);
			setLoading(false);
		} catch (error) {
			console.error(error);
			setLoading(false);
		}
	}


	/**
	 * Sorts an array of images by their date (newest to oldest)
	 *
	 * @param array - An array of image objects, where each object contains a `date` property.
	 * @returns A new array sorted by the `date` property, with the most recent date first.
	 */
	function sortByDate(array: ImageDisplayProps["image"][]) {
		return array.sort(
			(a: ImageDisplayProps["image"], b: ImageDisplayProps["image"]) => {
				return new Date(b.date).getTime() - new Date(a.date).getTime();
			},
		);
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: TOFIX
	useEffect(() => {
		fetchPosts();
	}, []);

	return (
		<View style={styles.styles.homeImage}>
			{images && (
				<FlatList
					data={images}
					renderItem={({ item: image }) => (
						<PopUp key={image._id} image={{ image }} />
					)}
					onEndReached={fetchPosts}
					onEndReachedThreshold={0.5}
					ListFooterComponent={
						loading && hasMore ? <ActivityIndicator size="large" /> : null
					}
				/>
			)}
		</View>
	);
}
