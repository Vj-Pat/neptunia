import React from 'react';
import { View, Text, TouchableOpacity, Image, Linking } from 'react-native';
import type { ArticleProps } from '../types/newsTypes';
import newsStyles from '../styles/newsStyles';

/**
 * NewsArticle component renders a news article from the Spaceflight News API.
 *
 * @param {ArticleProps} props - Props for the component.
 *
 * @returns {JSX.Element} A JSX element representing the NewsArticle component.
 */
export default function NewsArticle({article}: ArticleProps) {
  function handleUrl(url: string) {
    if (url.endsWith('.tif') || url.endsWith('.tiff')) {
      return require('../../assets/images/placeholderImage.webp');
    }
    return { uri: url };
  }

  function openArticle(url: string) {
    try {
      Linking.openURL(url);
    } catch (err) {
      console.error(`[Error]: Failed to open URL {${url}}`, err)
    }
  }

  function handleAuthors(authors: { name: string}[] = []) {
    if(!authors.length) return "Unknown Author";
    return authors
      .map(({ name }) => name)
      .join(' • ');
  }

  return (
    <TouchableOpacity
      style={newsStyles.newsStyles.container}
      onPress={() => openArticle(article.url)}
    >
      <Image
        source={handleUrl(article.image_url)}
        accessibilityLabel={`${article.title} not found`}
        style={newsStyles.newsStyles.newsImg}
        resizeMode="contain"
      />
      <View style={newsStyles.newsStyles.newsContent}>
        <Text style={newsStyles.newsStyles.title}>{article.title}</Text>
        <Text style={newsStyles.newsStyles.author}>{handleAuthors(article.authors)}</Text>
        <Text style={newsStyles.newsStyles.summary}>{article.summary}</Text>
        <Text style={newsStyles.newsStyles.site}>{article.news_site}</Text>
      </View>
    </TouchableOpacity>
  )
}
