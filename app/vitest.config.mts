import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Runs every story (and its play function) in headless Chromium. The Storybook
// framework (react-native-web-vite) supplies the Vite config; Jest keeps handling
// the unit tests, so this project is only selected via `--project=storybook`.
export default defineConfig({
    test: {
        projects: [
            {
                extends: true,
                define: {
                    __SCREENSHOT_DIR__: JSON.stringify(path.join(dirname, 'storybook-screenshots')),
                },
                optimizeDeps: {
                    // The Storybook build already shims missing exports (react-native-svg's
                    // native-only modules import TurboModuleRegistry, which react-native-web
                    // lacks). Vitest's dependency optimizer needs the same shim.
                    rolldownOptions: { shimMissingExports: true },
                },
                plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
                test: {
                    name: 'storybook',
                    setupFiles: ['./.storybook/vitest.setup.ts'],
                    browser: {
                        enabled: true,
                        provider: playwright({}),
                        headless: true,
                        instances: [{ browser: 'chromium' }],
                    },
                },
            },
        ],
    },
});
