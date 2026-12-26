import { afterEach } from 'vitest';
import { page } from 'vitest/browser';

declare const __SCREENSHOT_DIR__: string;

// Saves a screenshot of every story after it runs (replaces the old test-runner
// postVisit hook). Output goes to the gitignored storybook-screenshots/ folder.
afterEach(async ({ task }) => {
    const id = task.fullName
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    await page.screenshot({ path: `${__SCREENSHOT_DIR__}/${id}.png` });
});
