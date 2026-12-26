const path = require('path');

// Resolve expo-modules-core the way `expo` does, so this works whether npm hoists it or nests
// it under expo/node_modules (which depends on peer-dep resolution between expo and worklets).
const expoModulesCoreDir = path.dirname(
    require.resolve('expo-modules-core/package.json', {
        paths: [path.dirname(require.resolve('expo/package.json'))],
    })
);

module.exports = {
    preset: 'jest-expo',
    testMatch: ['**/*.test.ts', '**/*.test.tsx'],
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
        // Point Jest at the copy of expo-modules-core that `expo` loads, so jest-expo's setup
        // finds it (including sub-paths).
        '^expo-modules-core(.*)$': `${expoModulesCoreDir}$1`,
    },
    // @storybook/* packages ship as ESM; add them to the transform exception list so
    // Babel processes them alongside the react-native packages jest-expo already handles.
    transformIgnorePatterns: [
        '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|@storybook|storybook))',
        '/node_modules/react-native-reanimated/plugin/',
    ],
};
