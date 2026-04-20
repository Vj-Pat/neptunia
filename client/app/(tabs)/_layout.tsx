import { FontAwesome } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React, { useEffect, useState } from "react";
import { Platform, View, TouchableOpacity, Text } from "react-native";
import { useTranslation } from "react-i18next";
import styles from "../styles";
import { clearTokens } from "../components/token";
import { useUserContext } from "../_layout";

export default function TabLayout() {
	const { setLoggedIn, isAdmin } = useUserContext();
	const { t } = useTranslation();

	/**
	 * Renders the logout button in the header.
	 *
	 * @returns {JSX.Element} A TouchableOpacity component that logs out the user when pressed.
	 */
	const renderLogoutButton = () => (
		<View>
			<TouchableOpacity
				onPress={() => {
					clearTokens();
					setLoggedIn(false);
				}}
				style={styles.styles.logoutButton}
			>
				<Text style={styles.styles.buttonText}>{t("logoutBtn")}</Text>
			</TouchableOpacity>
		</View>
	);

	/**
	 * Renders the logout button in the header.
	 *
	 * @returns {JSX.Element} A TouchableOpacity component that logs out the user when pressed.
	 */
	return (
		<Tabs
			screenOptions={{
				tabBarStyle: Platform.select({
					ios: { position: "absolute" },
					default: {},
				}),
				tabBarActiveTintColor: "#789DBC",
				headerRight: renderLogoutButton, // Set globally for all screens
			}}
		>
			<Tabs.Screen
				name="index"
				options={{
					title: t("homeTab"),
					tabBarIcon: ({ color }) => (
						<FontAwesome size={28} name="home" color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="explore"
				options={{
					title: t("searchTab"),
					tabBarIcon: ({ color }) => (
						<FontAwesome size={23} name="search" color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="news"
				options={{
					title: t("newsTab"),
					tabBarIcon: ({ color }) => (
						<FontAwesome size={28} name="newspaper-o" color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="forums"
				options={{
					title: t("forumsTab"),
					tabBarIcon: ({ color }) => (
						<FontAwesome size={28} name="comments" color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="userProfile"
				options={{
					title: t("profileTab"),
					tabBarIcon: ({ color }) => (
						<FontAwesome size={28} name="user" color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="Post"
				options={{
					title: t("postTab"),
					tabBarIcon: ({ color }) => (
						<FontAwesome size={28} name="download" color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="admin"
				options={{
					title: t("adminTab"),
					tabBarIcon: ({ color }) => (
						<FontAwesome size={28} name="lock" color={color} />
					),
					href:
						isAdmin === false
							? null
							: isAdmin === true
								? "/(tabs)/admin"
								: null,
				}}
			/>
		</Tabs>
	);
}
