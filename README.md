# Business Empire

A browser-based AP Business study game. This first playable release follows a fictional Yeezy design studio through seven business decisions. The company name identifies the scenario. The characters, studio, dialogue, and financial values are original, and the game is unofficial.

## Run locally

Use Node.js 24 and npm. From the project root:

```sh
npm ci
npm run dev
```

Open the local URL shown by Vite. Choose **New Career**, select a slot, and open the studio. Unit 1 starts before launch. Unit 2 starts with additional stock and capital. Full Career carries one balance sheet across both. Custom Business runs the studio under your chosen name and repeats the decision sequence.

Click a spot on the floor to reposition the founder, or move with WASD or the arrow keys. Click the studio advisor or the objective button to open the current decision. In the shop, select equipment and place it on an open tile. Click installed equipment to move or store it. Use **R** to rotate the placement preview and **Escape** to cancel. Settings include fullscreen, graphics quality, volume, and save export. **Continue Career** can import a save into an empty slot. Export important saves before replacing a slot.

## Verify and deploy

```sh
npm test
npm run build
npm run preview
```

The engine tests cover reconciling inventory, cash and profit across every decision path, valid furniture placement and movement, and failure when the studio cannot cover its obligations. The Vite build outputs `dist/`.

For Vercel, push the source to a GitHub repository and import it as a Vite project. Set Root Directory to the repository root (leave the field empty), Framework Preset to Vite, Node.js Version to 24.x, Install Command to `npm ci`, Build Command to `npm run build`, and Output Directory to `dist`. The home page and invite URLs use the root path, and `/api/party` is a separate function. For GitHub-based static hosting, build with the appropriate Vite base path for the target URL, then publish the contents of `dist/`. No API credentials or server are needed. The supplied classroom and visual reference folders are ignored by Git, and Vite's production build includes only the game bundle.

## Project layout

- `src/curriculum.ts` contains source-linked topic data and original scenarios.
- `src/engine.ts` calculates trading, working capital, performance levels and room placement without a renderer.
- `src/store.ts` handles save slots, import validation, autosaving, and undo snapshots.
- `src/Studio.tsx` contains the authored 3D models, textures, lighting and controls.
- `src/audio.ts` generates temporary music and ambience. Replace the `soundtrack` implementation to load your own recordings while keeping the three volume controls.

Inventory is recorded at production cost. Weekly net profit deducts cost of goods sold from actual sales and then deducts overhead and decision spend. Cash deducts the whole production outlay when the batch is made. The prototype uses one fixed unit cost, aggregate demand, and a simple liquidity-based failure rule. The marketing funnel is simulated, and the case study uses a manual scoring rubric.

See [CURRICULUM.md](CURRICULUM.md) for the source inventory and playable coverage. Further work includes the other company campaigns, remaining Unit 1 and 2 decisions, independent dynamic events, full product and research tools, and multi-location expansion.

## Business Puffer Party

Enter **Business Puffer Party** from the main menu. Run the Vite development server and open two to six independent browser sessions at the same address to test a complete match. Local rooms live in the Vite server’s memory. Refreshing the same tab reconnects to its seat. The career save slots are separate.

For public multiplayer, use a Vercel deployment with a Supabase project:

1. Apply `supabase/migrations/202612070001_puffer_rooms.sql` in Supabase. It creates the server-only room table and a Realtime trigger that broadcasts version notifications. Leave public Realtime channels enabled. Channel names are randomly generated and clients only receive a version notification, then fetch an authenticated room view.
2. Set the four environment variables listed in `.env.example` in Vercel. Only the two `VITE_` variables go to the browser. Keep the legacy Supabase service-role JWT in the server environment.
3. Deploy and confirm that `POST /api/party` with `{"action":"list"}` returns a room list. Join the deployed URL from two sessions, then test creating and joining a room, entering answers, timing out, reconnecting, and starting a rematch.

The server validates answers and deadlines and conditionally updates the database row by its version. Browsers interpolate the countdown, fetch an authoritative snapshot after Realtime notifications, and poll as a fallback. The next state request processes an expired turn. A party without an active connection resumes timeout processing when a player reconnects. Private rooms can be joined by anyone with the invite code. The lobby uses nicknames and has no chat. The `vite preview` command serves only the frontend build. Use `npm run dev` to run a local party or deploy the Vercel function with Supabase to play over the internet.
### Music library

Add licensed or original MP3s to `src/music/` using distinct filenames. The game registers them automatically on the next development server restart or production build. Set the title, artist and front cover in the file’s ID3 tags to display them in the vinyl widget.

Players can open **Music library** in the widget to import MP3s and create playlists. Imported files and their artwork stay in IndexedDB on the current browser and site. Playlist and playback preferences are saved on the same browser.
