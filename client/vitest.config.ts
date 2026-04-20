// vitest.config.ts
export default {
  test: {
    server: {
      deps: {
        inline: ['react-native'],
      },
    },
    environment: 'jsdom',  // Ensure you're using jsdom as the testing environment for browser-like behavior
  },
};
