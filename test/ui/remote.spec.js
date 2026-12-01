import { test, expect } from '@playwright/test';

const command = (page, key) => page.locator('[data-command="' + key + '"]');

test('browser shows remote controls and remembers the chosen profile', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'StripBeam' })).toBeVisible();
  await expect(page.locator('#availability')).toHaveText('A browser cannot send infrared signals.');
  await expect(page.locator('button[data-command]')).toHaveCount(24);
  await expect(page.getByText(/light preview|last command|free \/ no ads|check IR access/i)).toHaveCount(0);
  await command(page, 'red').click();
  await expect(page.getByRole('status')).toHaveText('No infrared signal sent.');
  await page.getByLabel('Remote profile').selectOption('rgb44');
  await expect(page.locator('button[data-command]:visible')).toHaveCount(30);
  await page.getByText('More controls', { exact: true }).click();
  await expect(page.locator('button[data-command]:visible')).toHaveCount(44);
  await page.reload();
  await expect(page.getByLabel('Remote profile')).toHaveValue('rgb44');
  expect(errors).toEqual([]);
});

test('native controls transmit the selected profile codes and handle failure', async ({ page }) => {
  await page.addInitScript(() => {
    window.sentCodes = [];
    window.PlainIR = {
      capabilities: () => '{"available":true}',
      transmitHex: code => {
        window.sentCodes.push(code);
        return JSON.stringify({ ok: code !== '00F720DF' });
      },
    };
  });
  await page.goto('/');
  await expect(page.locator('#availability')).toBeHidden();
  await command(page, 'on').click();
  await expect(page.getByRole('status')).toHaveText('On command sent.');
  await command(page, 'red').click();
  await expect(page.getByRole('alert')).toHaveText('Could not send the command. Try again.');
  await page.getByLabel('Remote profile').selectOption('rgb44');
  await command(page, 'red').click();
  await expect(page.getByRole('status')).toHaveText('Red command sent.');
  await expect(page.getByRole('alert')).toBeHidden();
  expect(await page.evaluate(() => window.sentCodes)).toEqual(['00F7C03F', '00F720DF', '00FF1AE5']);
});

test('native device without an emitter disables all remote keys', async ({ page }) => {
  await page.addInitScript(() => {
    window.PlainIR = {
      capabilities: () => '{"available":false}',
      transmitHex: () => { throw Error('must not transmit'); },
    };
  });
  await page.goto('/');
  await expect(page.locator('#availability')).toHaveText('This phone cannot send infrared signals.');
  await expect(command(page, 'on')).toBeDisabled();
});

for (const width of [320, 400, 768, 1024, 1440]) {
  test('remote fits at ' + width + 'px and supports keyboard and reduced motion', async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const boxes = await page.locator('button[data-command]:visible').evaluateAll(
      buttons => buttons.map(button => button.getBoundingClientRect().toJSON()),
    );
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(48);
      expect(box.height).toBeGreaterThanOrEqual(48);
    }
    const on = command(page, 'on');
    await on.focus();
    expect(await on.evaluate(button => getComputedStyle(button).transitionDuration)).toBe('0s');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('No infrared signal sent.');
    if (width === 400) await page.screenshot({ path: 'artifacts/remote-v2-web.png', fullPage: true });
  });
}


test('40-key profile sends its own effect codes and keeps the selection', async ({ page }) => {
  await page.addInitScript(() => {
    window.sentCodes = [];
    window.PlainIR = {
      capabilities: () => '{"available":true}',
      transmitHex: code => { window.sentCodes.push(code); return '{"ok":true}'; },
    };
  });
  await page.goto('/');
  await page.getByLabel('Remote profile').selectOption('rgb40');
  await expect(page.locator('button[data-command]')).toHaveCount(40);
  await command(page, 'jump3').click();
  await page.getByText('More controls', { exact: true }).click();
  await command(page, 'white50').click();
  expect(await page.evaluate(() => window.sentCodes)).toEqual(['00FF30CF', '00FF8877']);
  await page.reload();
  await expect(page.getByLabel('Remote profile')).toHaveValue('rgb40');
});

test('colour loop spends tall-screen space and stops when the app pauses', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 829 });
  await page.clock.install();
  await page.addInitScript(() => {
    window.sentCodes = [];
    window.PlainIR = {
      capabilities: () => '{"available":true}',
      transmitHex: code => { window.sentCodes.push(code); return '{"ok":true}'; },
    };
  });
  await page.goto('/');
  const loop = page.getByRole('button', { name: 'Colour loop' });
  await expect(loop).toBeVisible();
  expect((await loop.boundingBox()).y).toBeGreaterThan(650);
  expect((await loop.boundingBox()).y + (await loop.boundingBox()).height).toBeLessThanOrEqual(829);
  const logo = page.locator('.mark');
  await expect.poll(() => logo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await loop.click();
  await expect(loop).toHaveAttribute('aria-pressed', 'true');
  await page.clock.fastForward(1900);
  await page.evaluate(() => window.dispatchEvent(new Event('plainledpause')));
  await expect(loop).toHaveAttribute('aria-pressed', 'false');
  await page.clock.fastForward(5000);
  expect(await page.evaluate(() => window.sentCodes)).toEqual(['00F720DF', '00F730CF']);
  await loop.click();
  await command(page, 'off').click();
  await expect(loop).toHaveAttribute('aria-pressed', 'false');
  await page.clock.fastForward(5000);
  expect(await page.evaluate(() => window.sentCodes.slice(2))).toEqual(['00F720DF', '00F740BF']);
});

test('AMOLED starts black and remembers a switch to graphite', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 845 });
  await page.goto('/');
  const appearance = page.getByRole('switch', { name: 'AMOLED black' });
  const root = page.locator('html');
  await expect(appearance).toBeChecked();
  await expect(root).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(command(page, 'red')).toHaveCSS('background-image', /linear-gradient/);
  await appearance.focus();
  await page.keyboard.press('Space');
  await expect(root).toHaveCSS('background-color', 'rgb(19, 23, 27)');
  await page.reload();
  await expect(appearance).not.toBeChecked();
  await appearance.check();
  await expect(root).toHaveCSS('background-color', 'rgb(0, 0, 0)');
});
