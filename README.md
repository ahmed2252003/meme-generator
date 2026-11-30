# Meme Generator

Upload or pick an image, add draggable top and bottom text, adjust font size and outline, use classic layout presets, reset, and download the finished image.

One shared web app, wrapped for each platform.

| Platform | Folder | How it is built |
| --- | --- | --- |
| Web | `web/` | Static files, deployed to GitHub Pages by `pages.yml` |
| Windows | `desktop/` | Electron + electron-builder, built by `windows.yml` |
| Android | `mobile/` | Capacitor, built by `android.yml` |

Live web app: https://ahmed2252003.github.io/meme-generator/

## Features
- Upload an image or pick a built-in sample
- Drag top and bottom text (mouse and touch)
- Font size, outline width, text and outline colors
- Presets: Classic, Top only, Bottom only, Middle band, Big & bold, Small caption
- Reset and Download PNG (on Android the button opens the share sheet)
- Works on desktop and mobile screens

## Run it
- **Web:** open `web/index.html` in a browser.
- **Windows (dev):** `cd desktop && npm install && npm start`
- **Windows (installer):** `cd desktop && npm install && npm run dist`, or download the `.exe` from the latest run of the "Build Windows app" workflow (Actions tab). The build is unsigned, so Windows SmartScreen may warn.
- **Android:** download `app-debug.apk` from the latest run of the "Build Android APK" workflow (Actions tab) and install it. It is a debug build, not signed for the Play Store.

## Layout
```
web/       the app (HTML, CSS, JS)
desktop/   Electron wrapper for Windows
mobile/    Capacitor wrapper for Android
.github/   build and deploy workflows
```
