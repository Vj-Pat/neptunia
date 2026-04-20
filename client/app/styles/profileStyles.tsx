import { StyleSheet } from "react-native";

const profileStyles = StyleSheet.create({
  container: {
		flexGrow: 1,
		alignItems: "center",
		padding: 20,
		backgroundColor: "#f8f8f8",
	},
  profileContainer: {
    display: "flex",
    flexDirection: "row",
    borderBottomWidth: 2
  },
  profileImage: {
		width: 150,
		height: 150,
		borderRadius: 30,
    marginHorizontal: 50,
    marginBottom: 25
	},
  profileTile: {
    display: "flex",
    flexDirection: "row",
    gap: 20,
    justifyContent: "flex-start",
    marginBottom: 10,
    alignItems: "center",
    flexWrap: "wrap",
    width: "100%"
  },
  nameText: {
    fontSize: 25,
    fontWeight: "bold"
  },
  descriptionText: {
    fontSize: 18
  },
  editBtnText: {
    fontSize: 15,
    color: "white",
    fontWeight: "bold"
  },
  editBtn: {
    height: 40,
    width: 120,
    backgroundColor: "#789DBC",
    borderRadius: 10,
    padding: 10,
    justifyContent: "center",
    alignItems: "center"
  },
  pickerBtn: {
    height: 40,
    width: 120,
    backgroundColor: "#789DBC",
    borderRadius: 10,
    padding: 10,
    color: "white",
    fontWeight: "bold"
  },
  saveBtnText: {
    fontSize: 15,
    color: "white",
    fontWeight: "bold"
  },
  saveBtn: {
    height: 40,
    width: 120,
    backgroundColor: "#C9E9D2",
    borderRadius: 10,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
		width: "100%",
		borderWidth: 1,
		borderColor: "#ccc",
		borderRadius: 8,
		padding: 10,
		marginBottom: 15,
		fontSize: 16,
		backgroundColor: "#fff",
	},
});

export default { profileStyles  };
