import { test, expect } from "@playwright/test";
test("TENZ previews, persistence, playback order and cancellation", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const engine = new EventTarget();
    // Native voice setters accept only platform-owned SpeechSynthesisVoice objects.
    Object.defineProperty(SpeechSynthesisUtterance.prototype, "voice", {
      value: null,
      writable: true,
    });
    const history: Array<{
      text: string;
      pitch: number;
      rate: number;
      name: string;
    }> = [];
    let active: SpeechSynthesisUtterance | undefined;
    Object.assign(engine, {
      getVoices: () =>
        ["Samantha", "Microsoft David"].map((name) => ({
          name,
          voiceURI: name,
          lang: "en-US",
        })),
      speak: (u: SpeechSynthesisUtterance) => {
        active = u;
        history.push({
          text: u.text,
          pitch: u.pitch,
          rate: u.rate,
          name: u.voice?.name ?? "",
        });
        document.body.dataset.speech = JSON.stringify(history);
        u.dispatchEvent(new Event("start"));
      },
      cancel: () => {
        active = undefined;
        document.body.dataset.cancelled = "yes";
      },
    });
    window.addEventListener("next-sentence", () => {
      active?.dispatchEvent(new Event("end"));
    });
    Object.defineProperty(window, "speechSynthesis", { value: engine });
  });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const history = async () =>
    JSON.parse(
      (await page.locator("body").getAttribute("data-speech")) ?? "[]",
    );
  const next = () =>
    page.evaluate(() => {
      dispatchEvent(new Event("next-sentence"));
    });
  const open = async () => {
    await page.locator(".launch").click();
    await click("Voice settings");
  };
  await page.goto("/");
  await open();
  expect(await history()).toHaveLength(0);
  await expect(page.getByLabel("Pitch")).toHaveValue("0.55");
  await expect(page.getByLabel("Speed")).toHaveValue("0.92");
  await page.screenshot({ path: info.outputPath("settings.png") });
  expect(
    await page
      .locator(".voice-settings")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  for (const name of ["Transformer", "Friendly AI", "Young Bot", "Narrator"]) {
    await click("Preview " + name);
    await expect(page.locator(".panel .avatar")).toHaveAttribute(
      "data-pose",
      "talking",
    );
    await click("Stop preview of " + name);
  }
  expect((await history())[0]).toMatchObject({
    name: "Microsoft David",
    pitch: expect.closeTo(0.55),
    rate: expect.closeTo(0.92),
  });
  await click("Narrator");
  await page.locator("select").selectOption("Samantha");
  await page.getByLabel("Pitch").press("ArrowRight");
  await page.reload();
  await open();
  await expect(page.getByLabel("Pitch")).toHaveValue("0.89");
  await expect(page.locator("select")).toHaveValue("Samantha");
  await click("Back to chat");
  await click("Read replies aloud");
  await click("What is his tech stack?");
  await expect.poll(async () => (await history()).length).toBe(1);
  expect((await history())[0].name).toBe("Samantha");
  await next();
  await expect.poll(async () => (await history()).length).toBe(2);
  await click("Read replies aloud");
  await next();
  expect(await history()).toHaveLength(2);
  await expect(page.locator(".panel .avatar")).toHaveAttribute(
    "data-pose",
    "idle",
  );
  await click("Voice settings");
  await click("Preview Transformer");
  await click("Close chat");
  await next();
  expect(await history()).toHaveLength(3);
  await expect(page.locator(".launch")).toBeFocused();
});
