import React from "react";
import { render } from "@testing-library/react-native";
import CreatePost from "../(tabs)/Post"; // Adjust path as needed
import { NavigationContainer } from "@react-navigation/native"; // Import NavigationContainer
import { Text, Button } from "react-native";

// Mock any necessary parts of the app (e.g., translations, context)
jest.mock("react-i18next", () => ({
    useTranslation: () => ({
      t: (key: string) => {
        const translations = {
          imageLabel: "Input for images",
          selectImage: "Select an image",
          imageNameInput: "Enter image title",
          tagLabel: "Enter Tags",
          submitBtn: "Submit",
          // Add any other translation keys used in the component
        };
        return translations[key as keyof typeof translations] || key;
      },
    }),
  }));
  jest.mock('@react-native-async-storage/async-storage', () => ({
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
    }));
  
  // Example of context mocking
  jest.mock("../_layout", () => ({
    useUserContext: () => ({
      ip: "http://localhost",
      userEmail: "test@example.com",
      setLoggedIn: jest.fn(),
    }),
  }));
  

describe("ImgForm", () => {
  it("displays text and button", () => {
  const { getByText } = render(
    <NavigationContainer>
      <CreatePost />
    </NavigationContainer>
  );

  // Check if the translated text and button are rendered
  expect(getByText(/Input for images/)).toBeTruthy();
   expect(getByText(/Select an image/)).toBeTruthy();
    expect(getByText(/Enter image title/)).toBeTruthy();
    expect(getByText(/Enter Tags/)).toBeTruthy();
    expect(getByText(/Submit/)).toBeTruthy();


});

});

