import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import { Platform } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { french, english, spanish, japanese, german } from "./languages/translations";

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
let languageDetector: any;

if (Platform.OS === 'web') {
  languageDetector = {
    type: 'languageDetector',
    async: true,
    detect: (callback: (lng: string) => void) => {
      if (typeof localStorage !== 'undefined') {
        const savedDataJson = localStorage.getItem('user-language');
        const lng = savedDataJson ? savedDataJson : 'en';
        callback(lng);
      } else {
        callback('en');
      }
    },
    init: () => {},
    cacheUserLanguage: (lng: string) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('user-language', lng);
      }
    },
  };
} else {
  const { getLocales } = require('react-native-localize');
  languageDetector = {
    type: 'languageDetector',
    async: true,
    detect: async (callback: (lng: string) => void) => {
      const savedDataJson = await AsyncStorage.getItem('user-language');
      const lng = savedDataJson ? savedDataJson : null;
      const deviceLanguage = getLocales()[0].languageCode;
      const language = lng || deviceLanguage || 'en';
      callback(language);
    },
    init: () => {},
    cacheUserLanguage: async (lng: string) => {
      await AsyncStorage.setItem('user-language', lng);
    },
  };
}

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: english },
      es: { translation: spanish },
      fr: { translation: french },
      jp: { translation: japanese },
      de: { translation: german }
    },
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;