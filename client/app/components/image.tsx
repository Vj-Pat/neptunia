import React from "react";
import { View, Text, Image } from "react-native";
import styles from "../styles";
import type { ImageDisplayProps } from "../types/imageTypes";


export function ImageDisplay({ image }: ImageDisplayProps) {
	return (
		<View style={styles.styles.postImageContainer}>
			<Text style={{ margin: 5 }}>{image.name.toString()}</Text>
			<Image
				source={{ uri: image.uri.toString() }}
				style={styles.styles.postImage}
				resizeMode={"contain"}
			/>
		</View>
	);
}
