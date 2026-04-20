import { StyleSheet } from "react-native";

const newsStyles = StyleSheet.create({
	buttonContainer: {
		flexDirection: "row",
		justifyContent: "center",
		padding: 10,
	},
	button: {
		width: 200,
		marginHorizontal: 10,
		backgroundColor: "#789DBC",
		borderRadius: 10,
		paddingVertical: 10,
		paddingHorizontal: 20,
	},
	buttonDisabled: {
		backgroundColor: "#ccdae6",
	},
	buttonText: {
		color: "#FFFFFF",
		fontSize: 15,
		textAlign: "center",
		fontWeight: "bold",
	},
	newsImg: {
		width: 120,
		height: 120,
		borderTopLeftRadius: 12,
		borderBottomLeftRadius: 12,
	},
	container: {
		flexDirection: "row",
		alignItems: "flex-start",
		margin: 16,
		borderRadius: 12,
		overflow: "hidden",
		backgroundColor: "#fff",
		elevation: 4,
	},
	newsContent: {
		flex: 1,
		padding: 12,
	},
	title: {
		fontSize: 18,
		fontWeight: "bold",
		marginBottom: 8,
	},
	author: {
		fontSize: 14,
		color: "#555",
		marginBottom: 4,
	},
	summary: {
		fontSize: 14,
		color: "#333",
		marginBottom: 8,
	},
	site: {
		fontSize: 12,
		color: "#888",
	}
});

export default { newsStyles };