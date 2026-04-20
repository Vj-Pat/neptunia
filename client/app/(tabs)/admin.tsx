import React, { useEffect, useState } from "react";
import { Text, ScrollView, View } from "react-native";
import { useUserContext } from "../_layout";
import { UserDisplay } from "../components/user";
import type { UserDisplayProps } from "../types/userTypes";
import styles from "../styles";

export default function Admin() {
	const { ip } = useUserContext();
	const [users, setUsers] = useState<UserDisplayProps["user"][]>([]);

	useEffect(() => {
		const getAllUsers = async () => {
			try {
				const resp = await fetch(`${ip}/api/users`);
				if (resp.ok) {
					const data = await resp.json();
					setUsers(data.users);
				}
			} catch (e) {
				console.error(e);
			}
		};
		getAllUsers();
	}, [ip]);
	return (
		<ScrollView>
			<Text>All Users</Text>
			{users.length > 0 && (
				<View style={styles.styles.galleryContainer}>
					{users.map((user) => (
						<UserDisplay key={user._id} user={user} />
					))}
				</View>
			)}
		</ScrollView>
	);
}
