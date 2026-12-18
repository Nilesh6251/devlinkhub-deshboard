import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.describe('Organizer dashboard', () => {
  test('private routes, public links, auth validation and error page', async ({ page }) => {
    await page.goto('/app/participants');
    await expect(page).toHaveURL(/login\?redirect=%2Fapp%2Fparticipants/);
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await expect(page.locator('#auth-email:invalid')).toBeVisible();
    await page.getByRole('link', { name: 'Privacy' }).click();
    await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();
    await page.getByRole('link', { name: 'Terms' }).click();
    await expect(page.getByRole('heading', { name: 'Terms of Service' })).toBeVisible();
    await page.goto('/no-such-page');
    await expect(page.getByRole('link', { name: 'Go to login' })).toBeVisible();
  });

  test('dashboard, event switcher, keyboard navigation, search, downloads and mobile layout', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
    });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /HackSphere/ })).toBeVisible();
    for (const width of [360, 390, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
      ).toBe(true);
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    }
    await page.getByRole('button', { name: 'Last 14 days' }).click();
    await page.getByRole('menuitem', { name: 'Last 7 days' }).click();
    await expect(page.getByRole('button', { name: 'Last 7 days' })).toBeVisible();
    await page.getByRole('button', { name: 'Export' }).click();
    const file = page.waitForEvent('download');
    await page.getByRole('menuitem', { name: 'Participants CSV' }).click();
    expect((await file).suggestedFilename()).toContain('.csv');
    await page.keyboard.press('Control+k');
    await page.getByPlaceholder('Search events, pages, people or teams').fill('Participants');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Participants' })).toBeVisible();
    const input = page.getByPlaceholder('Search name, email or team');
    await input.pressSequentially('g/?');
    await expect(input).toHaveValue('g/?');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.locator('h1').click();
    await page.keyboard.press('?');
    await expect(page.getByRole('heading', { name: 'Keyboard shortcuts' })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('g');
    await page.keyboard.press('a');
    await expect(page).toHaveURL(/app\/analytics/);
    for (const label of [
      'Teams',
      'Submissions',
      'Judging',
      'Schedule',
      'Announcements',
      'Certificates',
      'Settings',
      'Help center',
      'My events',
      'Dashboard',
    ]) {
      await page.locator('aside').getByRole('link', { name: label }).click();
      await expect(page.locator('main h1').first()).toHaveText(label);
    }
    await page.getByRole('button', { name: /HackSphere/ }).click();
    await page.getByRole('menuitem', { name: 'Design Systems Workshop' }).click();
    await expect(page.getByRole('heading', { name: 'Design Systems Workshop' })).toBeVisible();
    await expect(page.locator('aside').getByText('Judging')).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Design Systems Workshop' })).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('link', { name: 'Schedule' }).click();
    await expect(page.getByRole('heading', { name: 'Schedule' })).toBeVisible();
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('button', { name: 'User menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/login/);
    expect(errors).toEqual([]);
  });

  test('organizer creates, publishes, accepts a project, scores, checks in, archives and signs back in', async ({
    page,
    browser,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const email = randomUUID() + '@example.org';
    const password = 'Test password 9001';
    await page.goto('/signup');
    await page.getByLabel('Full name').fill('Jamie Host');
    await page.getByLabel('Email address').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByText('Host your first event')).toBeVisible();
    await page.getByRole('button', { name: 'Create event' }).first().click();
    await page.getByLabel('Event name').fill('Weekend Builders');
    await page.getByLabel('Description').fill('Build your idea');
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByRole('heading', { name: 'Weekend Builders' })).toBeVisible();
    await page.getByRole('button', { name: 'Publish event' }).click();
    const url = await page.getByRole('link', { name: 'View event page' }).getAttribute('href');
    await page.getByRole('link', { name: 'Announcements' }).click();
    await page.getByRole('button', { name: 'New announcement' }).click();
    await page.getByLabel('Title').fill('Bring your computer');
    await page.getByLabel('Details').fill('See you on Saturday.');
    await page.getByRole('button', { name: 'Post announcement' }).click();
    await expect(page.getByText('See you on Saturday.')).toBeVisible();
    const guest = await browser.newPage({ viewport: { width: 390, height: 844 } });
    guest.on('pageerror', (e) => errors.push(e.message));
    await guest.goto(url!);
    await expect(guest.getByText('See you on Saturday.')).toBeVisible();
    await guest.getByLabel('Full name').fill('Alex Guest');
    await guest.getByLabel('Email address').fill('alex@example.org');
    await guest.getByLabel('Team name').fill('Team Data');
    await guest.getByRole('button', { name: 'Register' }).click();
    await expect(guest.getByText('Registration confirmed')).toBeVisible();
    await guest.getByLabel('Project name').fill('Solar');
    await guest.getByLabel('Project URL').fill('https://example.org');
    await guest.getByRole('button', { name: 'Submit project' }).click();
    await expect(guest.getByText('Project submitted')).toBeVisible();
    await guest.close();
    await page.reload();
    await page.getByRole('link', { name: 'Judging' }).click();
    await page.getByRole('button', { name: 'Score', exact: true }).click();
    await page.getByLabel('Score out of 100').fill('94');
    await page.getByRole('button', { name: 'Save score' }).click();
    await expect(page.getByText('94/100')).toBeVisible();
    await page.getByRole('link', { name: 'Participants' }).click();
    await page.getByRole('button', { name: 'Check in' }).click();
    await expect(page.getByText('Checked in', { exact: true }).last()).toBeVisible();
    await page.getByRole('link', { name: 'My events' }).click();
    await page.getByRole('button', { name: 'Actions for Weekend Builders' }).click();
    await page.getByRole('menuitem', { name: 'Archive' }).click();
    await page.getByRole('button', { name: 'Archive', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Restore as draft' })).toBeVisible();
    await page.getByRole('button', { name: 'User menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/login/);
    await page.goto('/app/events');
    await page.getByLabel('Email address').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByLabel('Password').press('Enter');
    await expect(page).toHaveURL(/app\/events/);
    await page.getByRole('button', { name: 'Archived' }).click();
    await expect(page.getByText('Weekend Builders')).toBeVisible();
    await page.getByRole('button', { name: 'Restore as draft' }).click();
    await page.getByRole('button', { name: 'Restore', exact: true }).click();
    await expect(page.getByText('Draft', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Manage event' }).click();
    await expect(page.getByRole('heading', { name: 'Weekend Builders' })).toBeVisible();
    await page.getByRole('link', { name: 'Judging' }).click();
    await expect(page.getByText('94/100')).toBeVisible();
    expect(errors).toEqual([]);
  });
});
