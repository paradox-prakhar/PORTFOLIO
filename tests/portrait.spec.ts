import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test("portrait video playback at " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const video = page.locator(".portrait video");
    const toggle = page.locator(".portrait-toggle");
    await expect(toggle).toHaveAccessibleName("Pause portrait animation");
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0.4);
    expect(
      await video.evaluate((v: HTMLVideoElement) => [
        v.videoWidth,
        v.videoHeight,
        v.duration,
        v.loop,
        v.muted,
      ]),
    ).toEqual([
      width === 390 ? 640 : 960,
      width === 390 ? 800 : 1200,
      8,
      true,
      true,
    ]);
    await page.waitForTimeout(1200);
    if (width === 390) await page.locator(".portrait").scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("animated-hero.png") });
    await toggle.click();
    await expect(toggle).toHaveAccessibleName("Play portrait animation");
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.paused))
      .toBe(true);
    await toggle.click();
    await expect(toggle).toHaveAccessibleName("Pause portrait animation");
    await video.evaluate((v: HTMLVideoElement) => {
      v.currentTime = 7.8;
    });
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeLessThan(3);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.paused))
      .toBe(true);
    await page.evaluate(() => scrollTo(0, 0));
    await expect(toggle).toHaveAccessibleName("Pause portrait animation");
  });
}
test("reduced motion keeps the poster until a visitor presses play", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const video = page.locator(".portrait video");
  await expect(page.locator(".portrait img")).toBeVisible();
  await page.waitForTimeout(600);
  expect(await video.getAttribute("src")).toBeNull();
  await page.getByRole("button", { name: "Play portrait animation" }).click();
  await expect(
    page.getByRole("button", { name: "Pause portrait animation" }),
  ).toBeVisible();
});
