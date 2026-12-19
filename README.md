# Creators.app — login and bookings

Frontend exercise in React, TypeScript, Vite and Geist. Use Node 22.12+ or 24.
Run npm ci then npm run dev. Open the printed localhost URL.
For production run npm run build then npm run preview. The compiled site lives in dist.
For Vercel import the GitHub repository containing package.json at its root, select Vite and publish dist. No environment variables needed.

## Demo walkthrough

Use only test details. Sign in with demo@example.com and Creator@123.
Any valid address starting with new or signup opens registration instead. Try new@example.com and an eight-character password including a letter, number and symbol. Try aanya for a taken username. Phone mode accepts 9876543210 with code 123456. Google and Apple simulate profile entry. No real credentials, external authentication, password reset messages or SMS are used.

On first entry, choose Set up bookings. Edit a day or copy Monday to weekdays, then save. Click Bookings to return. The sidebar Bookings shortcut also opens the populated example directly. Inspect a request, accept or decline it. The account button signs out. To reset demo data clear site storage or use a fresh private window.

## Testing

With the app running on port 5173, run npx playwright install chromium and npm test in a second terminal. URL and CHROME can override the server and browser executable. Screenshots go to screens/. Use an isolated demo origin. The script clears session storage in its own test context.

For the 45 frame capture manifest, run `npm run test:visual` with the dev server running, then `npm run test:visual:compare`. The runner writes screenshots named by Figma node ID and a bounds report to `tests/visual/output/`. `URL`, `CHROME` and `NODES` (comma-separated IDs such as `1:2413,1:3628`) can select a server, browser or subset. Captures use isolated browser contexts and a fixed demo clock. Run `npm run test:booking:interactions` for booking workflows and `npm run test:availability` for hours, copying, saving, unsaved changes and unavailable days. `ASSET_INVENTORY.md` lists embedded Figma images, and the phase reports record implementation and limits. The visual report requires authentic Figma exports for any raster accuracy claim.

## Scope

Browser-only simulation. Calls, availability, request decisions and notification preferences use localStorage scoped to each demo identity on this device. Notifications appear inside the app; no real bookings, payments, external notifications, messages, video, or refunds are issued. Timezone selection changes the displayed preference and does not convert sample call times. Demo calls use a schedule relative to the first session so call states remain reachable. Saving hours returns to the list when you select Bookings. The Pricing tab offers only a summary because the supplied references have no dedicated pricing editor; AI and unrelated sidebar pages also have no dedicated editor. The website preview, avatar cropping and mobile adaptation are approximations. The starting screen is the login overlay. Do not use as production authentication.

## VS Code on Windows

Extract the ZIP first. Open the folder containing package.json with File > Open Folder. In Terminal > New Terminal run npm.cmd ci. Press F5 and select Start Creators.app, or run npm.cmd run dev. A terminal launch opens the local site in your default browser. Stop the server with Ctrl+C.

The registration path requires a JPG or PNG up to 5 MB. For testing use public/kabir.png. To verify the sample availability warning select October 20 through 22, 2026. The conflict data uses fixed sample dates. Use DESIGN.md for a frame-by-frame manual review. It is a list of design references, not a record of passing tests.

The five example portraits were extracted from the supplied design. Only use them for this exercise. Keep the source Figma file out of the published repository.
