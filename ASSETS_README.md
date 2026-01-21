# Assets Generation Guide

This document describes the assets generated for the Boliye app and how to regenerate them.

## Generated Assets

All assets are generated from `assets/images/icon.svg` using the `generate-assets` script.

### iOS Assets
- **icon.png** (1024x1024) - Main iOS app icon
  - Used for App Store and device home screen
  - Location: `assets/images/icon.png`

### Android Assets
- **android-icon-foreground.png** (1024x1024) - Adaptive icon foreground
  - The main icon content that appears on top of the background
  - Location: `assets/images/android-icon-foreground.png`

- **android-icon-background.png** (1024x1024) - Adaptive icon background
  - Solid color background (#E6F4FE - light blue)
  - Location: `assets/images/android-icon-background.png`

- **android-icon-monochrome.png** (1024x1024) - Monochrome icon variant
  - Used for Android 13+ themed icons
  - Location: `assets/images/android-icon-monochrome.png`

### Splash Screen Assets
- **splash-icon.png** (400x400) - Splash screen icon
  - Displayed during app launch
  - Location: `assets/images/splash-icon.png`
  - Configured in `app.json` with light (#E6F4FE) and dark (#000000) backgrounds

### Web Assets
- **favicon.png** (32x32) - Main web favicon
  - Location: `assets/images/favicon.png`

- **favicon-*.png** - Multiple sizes for different contexts
  - Sizes: 16x16, 32x32, 48x48, 64x64, 128x128, 256x256
  - Location: `assets/images/favicon-{size}.png`

## Regenerating Assets

To regenerate all assets from the SVG source:

```bash
npm run generate-assets
```

This script will:
1. Read the source SVG from `assets/images/icon.svg`
2. Generate all required PNG assets in the correct sizes
3. Apply proper padding and backgrounds as needed
4. Output all files to `assets/images/`

## Asset Specifications

### Icon Requirements

#### iOS
- **Size**: 1024x1024 pixels
- **Format**: PNG
- **No transparency**: Icon should fill the entire canvas
- **No rounded corners**: iOS applies these automatically

#### Android Adaptive Icon
- **Foreground**: 1024x1024 pixels, 66% safe area (centered)
- **Background**: 1024x1024 pixels, solid color
- **Monochrome**: 1024x1024 pixels, grayscale version
- **Format**: PNG with transparency (foreground and monochrome)

#### Splash Screen
- **Size**: 400x400 pixels (recommended)
- **Format**: PNG
- **Background**: Configurable in app.json
  - Light mode: #E6F4FE
  - Dark mode: #000000

#### Web Favicon
- **Sizes**: 16x16, 32x32, 48x48, 64x64, 128x128, 256x256
- **Format**: PNG
- **Main**: 32x32 pixels

## Color Scheme

The app uses the following color scheme:
- **Primary Background**: #E6F4FE (Light blue)
- **Dark Background**: #000000 (Black)
- **Light Background**: #FFFFFF (White)
- **Icon Color**: #868686 (Gray from SVG)

## Configuration

All asset paths and configurations are defined in `app.json`:

- `expo.icon` - iOS icon path
- `expo.splash` - Splash screen configuration
- `expo.android.adaptiveIcon` - Android adaptive icon configuration
- `expo.web.favicon` - Web favicon path

## Notes

- The source SVG should maintain its aspect ratio
- All generated PNGs are optimized for their respective platforms
- Android adaptive icons use a 66% safe area to ensure proper display on all devices
- The splash screen icon is sized at 400x400 for optimal display across devices

## Troubleshooting

If assets don't appear correctly:

1. **Clear Expo cache**: `npx expo start -c`
2. **Regenerate assets**: `npm run generate-assets`
3. **Check file paths** in `app.json` match actual file locations
4. **Verify file sizes** match specifications above
5. **Rebuild native projects** if using EAS Build or local builds

## Production Checklist

Before releasing to app stores:

- [ ] All assets generated and verified
- [ ] iOS icon is 1024x1024 and looks good
- [ ] Android adaptive icons display correctly on test devices
- [ ] Splash screen appears correctly on launch
- [ ] Web favicon displays in browser tabs
- [ ] All asset paths in app.json are correct
- [ ] Assets are optimized (file sizes are reasonable)
- [ ] Test on actual devices (not just simulators)
