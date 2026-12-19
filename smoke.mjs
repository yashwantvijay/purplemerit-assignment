import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.env.CHROME ? { executablePath: process.env.CHROME } : {},
);
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(7000);
  p.on("pageerror", (e) => console.error(e));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const fill = (name, v) => p.getByPlaceholder(name).fill(v);
  async function shot(name) {
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "screens/" + name + ".png" });
    await p.setViewportSize({ width: 390, height: 844 });
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= 390),
      name,
    );
    await p.setViewportSize({ width: 1440, height: 1024 });
  }
  await p.goto(new URL('/auth', process.env.URL || "http://localhost:5173").toString());
  await p.getByText("Welcome to Creators.app").waitFor();
  await shot("login");
  await fill("you@email.com", "demo@example.com");
  await click("Continue with Email");
  await fill("Enter your password", "Creator@123");
  await click("Forgot password?");
  await click("Send Reset Link");
  await click("Back to Log In");
  await fill("Enter your password", "Creator@123");
  await click("Log In");
  await shot("intro");
  await click("Set up bookings");
  await shot("availability");
  await click("Add unavailable days");
  await p.getByRole("button", { name: "October 20, 2026" }).click();
  await p.getByRole("button", { name: "October 22, 2026" }).click();
  await p.getByText("2 booked calls fall on these days").waitFor();
  await click("Cancel");
  await click("Copy");
  await click("Copy to 4 days");
  await click("Bookings");
  await click("Save and leave");
  await p.getByText("Priya Sharma").first().waitFor();
  await p.locator(".booking-toast").waitFor({ state: "hidden" });
  await shot("calls");
  await click("View details");
  await p.locator(".booking-details").getByText("Decline", { exact: true }).click();
  await p.getByText("Other", { exact: true }).click();
  await click("Decline request");
  await click("Accept");
  await p.getByText("You’re all caught up.").waitFor();
  await p.evaluate(() => sessionStorage.clear());
  await p.goto(new URL('/auth', process.env.URL || "http://localhost:5173").toString());
  await click("Use Mobile Number");
  await fill("+91 00000 00000", "9876543210");
  await click("Send Code");
  await p.getByLabel("Digit 1").fill("123456");
  await click("Verify");
  await fill("First name", "Test");
  await fill("Last name", "User");
  await fill("Choose a username", "testuser");
  await click("Continue");
  await p.getByText("A profile photo is required").waitFor();
  await p.locator("input[type=file]").setInputFiles("public/kabir.png");
  await p.locator("#crop").evaluate((img) => img.decode());
  await click("Save photo");
  await click("Continue");
  await click("Skip to Dashboard");
  console.log("PASS");
} finally {
  await browser.close();
}
