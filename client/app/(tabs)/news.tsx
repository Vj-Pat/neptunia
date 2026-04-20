import React, { useEffect, useRef, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import type { Article } from "../types/newsTypes";
import NewsArticle from "../components/newsArticle";
import newsStyles from "../styles/newsStyles";
import { useTranslation } from "react-i18next";

/**
 * NewsPage renders a list of news articles from the Spaceflight News API.
 *
 * @returns {JSX.Element} A JSX element representing the NewsPage component.
 */
export default function NewsPage() {
	const limit = 10;
	const [offset, setOffset] = useState(0);
	const [articles, setArticles] = useState<Article[]>([]);
	const [hasMore, setHasMore] = useState(true);
	const scrollViewRef = useRef<ScrollView>(null);
	const { t } = useTranslation();
	
	useEffect(() => {
		async function fetchNews() {
			try {
				const resp = await fetch(`https://api.spaceflightnewsapi.net/v4/articles?limit=${limit}&offset=${offset}`);
				const data = await resp.json();
				const results = data.results;
				setArticles(results);

				if (results.length < limit) {
					setHasMore(false);
				} else {
					setHasMore(true);
				}
			} catch (err) {
				console.error(err);
			}
		}
		fetchNews();
	}, [offset])

	function handlePrevious() {
		setOffset((prevOffset) => prevOffset- limit);
		scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: true });
	}

	function handleNext() {
		setOffset((prevOffset) => prevOffset + limit);
		scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: true });
	}

	return (
		<View style={{ flex: 1 }}>
			<ScrollView ref={scrollViewRef}>
				{articles?.map((article) => (
					<View key={article.id}>
						<NewsArticle article={article} />
					</View>
				))}
				<View style={newsStyles.newsStyles.buttonContainer}>
					<TouchableOpacity
						style={[
							newsStyles.newsStyles.button,
							offset === 0 && newsStyles.newsStyles.buttonDisabled
						]}
						onPress={handlePrevious}
						disabled={offset === 0}
					>
						<Text style={newsStyles.newsStyles.buttonText}>{t('prev')}</Text>
					</TouchableOpacity>
					<TouchableOpacity
						style={newsStyles.newsStyles.button}
						onPress={handleNext}
						disabled={!hasMore}
					>
						<Text style={newsStyles.newsStyles.buttonText}>{t('next')}</Text>
					</TouchableOpacity>
				</View>
			</ScrollView>
		</View>
	);
}
