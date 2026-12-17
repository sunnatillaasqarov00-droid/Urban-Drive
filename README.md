# URBAN DRIVE — 3D Open City Driving

A browser-first 3D driving game built with Three.js and packaged for Windows with Electron. It includes the supplied Castelia City OBJ environment and two supplied car OBJ models.

## Run locally
1. Install Node.js 20+.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev` and open the local URL shown by Vite.

## Build an Android APK
On a machine with Android Studio / Android SDK installed:
```bash
npm install
npm run build
npx cap add android
npx cap sync android
```
Open the generated `android/` folder in Android Studio, then choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**. The game includes touch steering / throttle controls for mobile.

## Build a Windows EXE
On Windows (recommended):
```bash
npm install
npm run dist:win
```
The installer will be created in `release/Urban Drive Setup x.x.x.exe`.

You can also run the desktop wrapper during development:
```bash
npm run build
npm run desktop
```

## Controls
- W / Up: accelerate
- S / Down: brake / reverse
- A / Left and D / Right: steer
- Space / Shift: handbrake
- C: cycle chase / close / cinematic camera
- Esc: pause / resume

## Included
- Garage with Koenigsegg Agera and Ford Mustang selection
- Arcade driving model with acceleration, braking, drag, reverse, steering, and handbrake drift response
- Speedometer, RPM indicator, gear display and minimap
- Graphics quality setting and camera options
- Electron desktop packaging configuration

## GitHub Actions builds
- Push a tag such as `v1.0.0` or manually run **Build Windows EXE** from the Actions tab to generate a Windows installer.
- The Android workflow can be manually run to generate a debug APK artifact.

## Notes / current limitations
- Multiplayer is shown as a planned feature; this build is single-player free roam and does not include networking or matchmaking.
- The driving physics are an arcade-style custom simulation, not a full tire/suspension simulation.
- The city source is a large OBJ. Initial loading can take a while and performance depends heavily on GPU/RAM. If its original MTL texture references do not resolve, the city is rendered with neutral materials.
- The supplied car archives did not contain the referenced MTL files, so clean procedural metallic materials are applied.
- A Windows EXE cannot be cross-compiled reliably from every host. Build it on Windows using the command above; GitHub Actions workflow is also included.
