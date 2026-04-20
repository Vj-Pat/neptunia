import { StyleSheet } from "react-native";

const formStyles = StyleSheet.create({
	scrollContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center'
	},
	container: {
		flexGrow: 1,
		padding: 40,
		flexDirection: "column",
		justifyContent: "flex-start",
		borderRadius: 5,
		backgroundColor: "#FFFFFF",
		margin: 30,
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
	},
	formTitle: {
		fontSize: 20,
		fontWeight: "bold",
		marginBottom: 5
	},
	formHeader: {
		fontSize: 30,
		fontWeight: "bold",
		marginBottom: 10
	},
	formTile: {
		margin: 5
	},
	formInput: {
		width: "100%",
		borderWidth: 1,
		borderColor: "#ccc",
		borderRadius: 8,
		padding: 10,
		marginBottom: 15,
		fontSize: 16,
		backgroundColor: "#fff",
		textAlign: "left",
	},
	imageInputContainer: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9f9f9',
  },
  imageSelectButton: {
    backgroundColor: '#789DBC',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 10,
  },
  imageSelectText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  selectedImageContainer: {
    marginTop: 15,
    width: '100%',
    alignItems: 'center',
  },
  selectedImage: {
    width: 250,
    height: 200,
    borderRadius: 5,
    marginTop: 10,
  },
  imagePlaceholder: {
    width: 80,
    height: 80,
    tintColor: '#aaaaaa',
    marginBottom: 10,
  },
  logo: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
	uploadBtnText: {
    fontSize: 15,
    color: "white",
    fontWeight: "bold"
  },
  uploadBtn: {
    height: 40,
    width: 120,
    backgroundColor: "#789DBC",
    borderRadius: 10,
    padding: 10,
    justifyContent: "center",
    alignItems: "center"
  }
});

const editStyles = StyleSheet.create({

});

export default { formStyles, editStyles };