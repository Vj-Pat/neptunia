/** @type {import('jest').Config} */
module.exports = {
	preset: "ts-jest",
	testEnvironment: "node",
	transform: {
		"^.+\\.tsx?$": "ts-jest",
	},
	moduleFileExtensions: ["ts", "tsx", "js"],
	reporters: [
		"default", // keeps the default reporter
		[
			"jest-junit", // adds the jest-junit reporter
			{
				outputDirectory: "./reports", // specify the output directory
				outputName: "report.xml", // specify the output file name
			},
		],
	],
	testMatch: [
		"**/test/**/*.ts",  // Match all .ts files inside the 'test' folder
	],
	"transformIgnorePatterns": [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)"
  ],
  "collectCoverage": true,
  "collectCoverageFrom": [
    "**/*.{ts,tsx,js,jsx}",
    "!**/coverage/**",
    "!**/node_modules/**",
    "!**/babel.config.js",
    "!**/expo-env.d.ts",
    "!**/.expo/**"
  ]
};
