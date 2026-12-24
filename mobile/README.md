# FORM for iPhone

This Expo project uses the same listing data and photos as the FORM website. Keep `mobile/` inside the FORM repository so Metro can read `../src/data.ts` and `../public/`.

## Work on the interface

From the repository root with Node 24 and npm installed, run these commands.

```sh
cd mobile
npm ci
npm run web
```

Open the URL Expo prints, usually [localhost:8081](http://localhost:8081/). Save a file in your editor to see the change. Wide windows show a phone frame. Narrow windows show the interface edge to edge.

| To change | Edit |
| --- | --- |
| Feed order, search, size and price options | `catalog.ts` |
| Feed header, tabs, filters, favorites and profile | `Browse.tsx` |
| Logo, item tiles, hearts, spacing and colors | `ui.tsx`, `theme.ts` |
| Item details, tagged looks and bag | `Details.tsx` |
| Listing form and conversations | `Sell.tsx`, `Inbox.tsx` |
| Bottom tabs and screen transitions | `App.tsx` |
| Desktop preview frame only | `Phone.web.tsx`, `phone.css` |

## Preview on a device

Run `npm start` from `mobile/` on a trusted local network. If your iPhone has an Expo Go version compatible with this project's Expo SDK, scan the terminal QR code while connected to the same Wi-Fi. The web preview command binds to this computer only. See [Expo's guide to running on a device](https://docs.expo.dev/get-started/start-developing/).

## Check the prototype

- `npm run typecheck` checks the mobile TypeScript files.
- `npm run export:ios` creates a JavaScript bundle and image assets in `dist/ios`. Installing a standalone app requires a separate signed build.
- `npm run preview` creates `dist/FORM iOS Preview.html`. Open it directly in a desktop browser. Run the command again after changes to refresh this snapshot.
- `npm run check:preview` exercises the exported HTML offline using the parent project's Playwright and Chromium. If needed, run `npm ci` and `npx playwright install chromium` in the parent folder first.

Favorites for catalog pieces and looks, followed sellers, and the bag are saved locally. Messages, custom photos and new listings last for the current session. No messages, payments, uploads or orders leave the preview. The browser frame simulates an iPhone, and native iOS supplies its own status bar. Check the photo picker, keyboard and safe areas on a physical iPhone before release.
