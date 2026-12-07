import { expect, test } from '@playwright/test';

const SIDEBAR_ROUTES = [
  '/app',
  '/app/analytics',
  '/app/live-activity',
  '/app/timeline',
  '/app/data-center',
  '/app/action-center',
  '/app/teams',
  '/app/evaluators',
  '/app/mentors',
  '/app/communications',
  '/app/certificates',
  '/app/report',
  '/app/pulse',
  '/app/demo-day',
  '/app/replay',
  '/app/moderators',
  '/app/settings',
  '/app/guides',
];

test.describe('DevLinkHub app smoke suite', () => {
  test('Root redirect, legal pages, auth redirect guards, and branded 404', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // Visiting / while logged out lands on /login
    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { level: 1, name: /Welcome back/i })).toBeVisible();

    // Legal pages load cleanly via footer links
    await page.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole('heading', { level: 1, name: /Privacy Policy/i })).toBeVisible();

    await page.getByRole('link', { name: 'Terms' }).click();
    await expect(page).toHaveURL(/\/terms$/);
    await expect(page.getByRole('heading', { level: 1, name: /Terms of Service/i })).toBeVisible();

    // Unknown URL renders branded 404 with "Go to login" when logged out
    await page.goto('/non-existent-route');
    await expect(page).toHaveURL(/\/non-existent-route$/);
    await expect(page.getByRole('heading', { name: /Page not found on DevLinkHub/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Go to login/i })).toBeVisible();

    // Visiting /app while logged out redirects to /login?redirect=%2Fapp
    await page.goto('/app');
    await expect(page).toHaveURL(/\/login\?redirect=%2Fapp/);

    expect(errors).toEqual([]);
  });

  test('Login page: 20x20 social icons without overflow across viewports, demo login, and logged-in / redirect', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    for (const vp of [
      { width: 360, height: 780 },
      { width: 768, height: 900 },
      { width: 1280, height: 800 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/login');

      const hasHScroll = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasHScroll, `No horizontal overflow at ${vp.width}px`).toBe(false);

      const googleBtn = page.getByRole('button', { name: 'Google' });
      const githubBtn = page.getByRole('button', { name: 'GitHub' });
      const googleBox = await googleBtn.locator('svg').boundingBox();
      const githubBox = await githubBtn.locator('svg').boundingBox();
      expect(googleBox?.width).toBeCloseTo(20, 0);
      expect(googleBox?.height).toBeCloseTo(20, 0);
      expect(githubBox?.width).toBeCloseTo(20, 0);
      expect(githubBox?.height).toBeCloseTo(20, 0);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('button', { name: /^Log in$/i }).click();
    await expect(page.getByText('Please check the highlighted fields below.')).toBeVisible();

    await page.getByRole('button', { name: /Use demo account/i }).click();
    await expect(page).toHaveURL(/\/app$/);

    // Visiting / while logged in lands on /app
    await page.goto('/');
    await expect(page).toHaveURL(/\/app$/);

    // Visiting /login or /signup while logged in redirects to /app
    await page.goto('/login');
    await expect(page).toHaveURL(/\/app$/);
    await page.goto('/signup');
    await expect(page).toHaveURL(/\/app$/);

    // Unknown URL when logged in shows "Go to dashboard"
    await page.goto('/missing-page');
    await expect(page.getByRole('link', { name: /Go to dashboard/i })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Authenticated dashboard: Profile menu, Profile/Settings, Sidebar routes, Command Palette, CSV export & Logout redirect', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/login?redirect=%2Fapp');
    await page.getByRole('button', { name: /Use demo account/i }).click();
    await expect(page).toHaveURL(/\/app$/);

    // Desktop Profile Menu
    await page.getByRole('button', { name: 'User menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'My Profile' })).toBeVisible();
    await expect(page.getByText(/Billing/i)).toHaveCount(0);

    await page.getByRole('menuitem', { name: 'My Profile' }).click();
    await expect(page).toHaveURL(/\/app\/profile/);

    await page.getByRole('button', { name: 'User menu' }).click();
    await page.getByRole('menuitem', { name: 'Account Settings' }).click();
    await expect(page).toHaveURL(/\/app\/settings/);

    // Mobile Profile Bottom Sheet
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'User menu' }).click();
    await expect(page.getByRole('button', { name: 'My Profile' })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1280, height: 800 });

    // All sidebar routes load cleanly with a single mounted MotionPage via SPA clicks
    await page.goto('/app');
    const sidebarLinkNames = [
      'Insights',
      'Live Feed',
      'Event Roadmap',
      'Build Pulse',
      'Builders',
      'Squad Board',
      'Squads',
      'Judges',
      'Mentor Hub',
      'Broadcast',
      'Certificates',
      'Event Report',
      'Event Replay',
      'Demo Day',
      'Moderators',
      'Settings',
      'Guides',
      'Mission Control',
    ];
    for (const label of sidebarLinkNames) {
      await page.locator('aside').getByRole('link', { name: label }).first().click();
      await expect(page.locator('[data-motion-page]')).toHaveCount(1);
      await expect(page.locator('[data-motion-page]')).toHaveCSS('opacity', '1');
      await expect(page.locator('main h1').first()).toBeVisible();
    }

    for (const route of SIDEBAR_ROUTES) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('[data-motion-page]')).toHaveCount(1);
      await expect(page.locator('[data-motion-page]')).toHaveCSS('opacity', '1');
    }

    // Motion reduced-animations setting works cleanly
    await page.goto('/app/settings');
    await page.getByRole('tab', { name: 'Appearance' }).click();
    await page.getByRole('switch', { name: 'Reduce animations' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');
    await page.getByRole('switch', { name: 'Reduce animations' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'false');

    // Dev Motion Playground renders cleanly when running Vite dev server
    if (process.env.PLAYWRIGHT_BASE_URL?.includes('5173') || !process.env.CI) {
      await page.goto('/dev/motion');
      const hasPlayground = await page
        .getByText(/Motion System Playground/i)
        .isVisible()
        .catch(() => false);
      if (hasPlayground) {
        await expect(page.getByText(/Motion System Playground/i)).toBeVisible();
      }
      await page.goto('/app');
      await expect(page.locator('[data-motion-page]')).toHaveCount(1);
    }

    // Command Palette (Modal/Dialog) + CSV Export
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder(/Search pages, teams, people/i)).toBeVisible();
    await page.getByPlaceholder(/Search pages, teams, people/i).fill('Builders');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/app\/data-center/);

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Export CSV/i }).click(),
    ]);
    expect(download.suggestedFilename()).toContain('.csv');

    // Logout & guarded redirect
    await page.getByRole('button', { name: 'User menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await page.getByRole('button', { name: /^Log out$/i }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/app/analytics');
    await expect(page).toHaveURL(/\/login\?redirect=%2Fapp%2Fanalytics/);

    await page.getByRole('button', { name: /Use demo account/i }).click();
    await expect(page).toHaveURL(/\/app\/analytics/);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Input typing, shortcut isolation, Command Palette close focus/overlay safety, and email+Enter login', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const externalRequests: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (
        (url.startsWith('http://') || url.startsWith('https://')) &&
        !url.startsWith('http://localhost') &&
        !url.startsWith('http://127.0.0.1')
      ) {
        externalRequests.push(url);
      }
    });

    // 1. Type into the login email field cleanly
    await page.goto('/login');
    const emailInput = page.locator('#auth-email');
    await emailInput.click();
    await page.keyboard.type('typed.user@devlinkhub.dev');
    await expect(emailInput).toHaveValue('typed.user@devlinkhub.dev');

    // Log in via email + password + Enter, confirm refresh keeps session
    await page.locator('#auth-password').click();
    await page.keyboard.type('secret123');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/app$/);
    await page.reload();
    await expect(page).toHaveURL(/\/app$/);

    // Log out, then log in with the demo account to reach /app
    await page.getByRole('button', { name: 'User menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await page.getByRole('button', { name: /^Log out$/i }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.getByRole('button', { name: /Use demo account/i }).click();
    await expect(page).toHaveURL(/\/app$/);

    // Verify no invisible overlay covers top navbar search once mounted
    const globalSearch = page.getByLabel('Search pages, squads, builders');
    await globalSearch.waitFor({ state: 'visible' });
    const topHitTag = await page.evaluate(() => {
      const input = document.querySelector('input[aria-label="Search pages, squads, builders"]');
      if (!input) return null;
      const r = input.getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.tagName;
    });
    expect(topHitTag).toBe('INPUT');

    // 2. Type g/? into global search without triggering Command Palette or Shortcuts modal
    await globalSearch.click();
    await page.keyboard.type('g/?');
    await expect(globalSearch).toHaveValue('g/?');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await globalSearch.press('Escape');

    // 3. Single-key & modifier shortcuts work when NOT typing: /, ?, Ctrl+J, G+A/P/D, Esc
    await page.locator('h1').first().click();
    await page.keyboard.press('/');
    await expect(page.getByPlaceholder(/Search pages, teams, people/i)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByPlaceholder(/Search pages, teams, people/i)).toBeHidden();

    // Confirm typing still works after opening and closing Command Palette
    await globalSearch.click();
    await globalSearch.fill('');
    await page.keyboard.type('after-palette?g/test');
    await expect(globalSearch).toHaveValue('after-palette?g/test');
    await globalSearch.press('Escape');

    await page.locator('h1').first().click();
    await page.keyboard.press('?');
    await expect(page.getByRole('heading', { name: /Keyboard Shortcuts/i })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { name: /Keyboard Shortcuts/i })).toBeHidden();

    await page.keyboard.press('Control+j');
    await expect(page.getByRole('dialog', { name: /Ask DevLink AI Copilot/i })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: /Ask DevLink AI Copilot/i })).toBeHidden();

    await page.keyboard.press('g');
    await page.keyboard.press('a');
    await expect(page).toHaveURL(/\/app\/analytics/);
    await page.keyboard.press('g');
    await page.keyboard.press('p');
    await expect(page).toHaveURL(/\/app\/pulse/);
    await page.keyboard.press('g');
    await page.keyboard.press('d');
    await expect(page).toHaveURL(/\/app$/);

    // Check typing g/? in Data Center search
    await page.goto('/app/data-center');
    const dcSearch = page.getByPlaceholder('Search name, email, college, city...');
    await dcSearch.click();
    await page.keyboard.type('g/?');
    await expect(dcSearch).toHaveValue('g/?');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // Check typing g/? inside modal input (Judges -> Add Evaluator) without triggering shortcuts behind modal
    await page.goto('/app/evaluators');
    await page.getByRole('button', { name: /Add Evaluator/i }).click();
    const modalInput = page.getByRole('dialog').locator('input').first();
    await modalInput.click();
    await page.keyboard.type('Judge g/?');
    await expect(modalInput).toHaveValue('Judge g/?');
    await page.keyboard.press('Escape');

    // Check typing g/? inside Broadcast subject & rich-text composer and Settings
    await page.goto('/app/communications');
    await page.getByRole('button', { name: /New Campaign/i }).click();
    const subjectInput = page.getByPlaceholder('Enter campaign subject...');
    await subjectInput.click();
    await subjectInput.fill('');
    await page.keyboard.type('Update g/? 2026');
    await expect(subjectInput).toHaveValue('Update g/? 2026');
    const richEditor = page.locator('[contenteditable="true"]').first();
    await richEditor.click();
    await page.keyboard.type(' Hello g/?');
    await expect(richEditor).toContainText('Hello g/?');
    await expect(page.getByPlaceholder(/Search pages, teams, people/i)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: /Keyboard Shortcuts/i })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.goto('/app/settings');
    const orgInput = page.locator('main input').first();
    await orgInput.click();
    await orgInput.fill('');
    await page.keyboard.type('Org g/?');
    await expect(orgInput).toHaveValue('Org g/?');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
