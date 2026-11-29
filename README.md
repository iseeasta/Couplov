# Two of Us — Starter Prototype

This is Milestone 1: a browser-based, procedural 3D isometric starter house.

## Run without installing anything locally
1. Create a GitHub repository named `two-of-us-game`.
2. Upload the contents of this folder to the repository root.
3. In GitHub, open Settings → Pages.
4. Under Build and deployment, choose Deploy from a branch.
5. Select `main` and `/ (root)`, then Save.
6. Wait for the GitHub Pages URL and open it on Android Chrome.

The app uses Three.js from jsDelivr via an import map. Internet access is required for the first load and the 3D library. The service worker caches the app shell, but the Three.js CDN dependency still needs network access unless separately cached.

## Controls
- Drag: orbit the house.
- Pinch / wheel: zoom.
- Tap room cards: focus a room.
- Tap furniture: inspect its name.
- Whole home: reset to the complete house view.

## Current scope
- Real 3D scene with procedural geometry.
- Living room, kitchen, bedroom, bathroom, nursery and garden.
- Whole-house and room-focused camera modes.
- Responsive mobile interface.
- Placeholder navigation for future systems.

## Not included yet
Accounts, cloud saves, multiplayer, economy, baby simulation, AI-generated assets, or a native APK.

## Important
This is a starter prototype, not a finished production game. The first milestone should be tested on your actual Android device before expanding it.
