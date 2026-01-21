const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets', 'images');
const SVG_PATH = path.join(ASSETS_DIR, 'icon.svg');

// Ensure assets directory exists
if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

// Color scheme based on the app
const COLORS = {
  primary: '#E6F4FE', // Light blue background
  dark: '#000000',
  light: '#FFFFFF',
  icon: '#868686', // Gray from the SVG
};

async function generateIcon(size, outputPath, options = {}) {
  const { padding = 0, backgroundColor = null, resizeMode = 'contain' } = options;
  
  const paddingInt = Math.floor(padding);
  const actualSize = size - (paddingInt * 2);
  
  let image = sharp(SVG_PATH)
    .resize(actualSize, actualSize, {
      fit: resizeMode === 'contain' ? 'contain' : 'cover',
      background: backgroundColor || { r: 0, g: 0, b: 0, alpha: 0 }
    });

  if (backgroundColor || paddingInt > 0) {
    // Create a background canvas
    const bgColor = backgroundColor || { r: 0, g: 0, b: 0, alpha: 0 };
    const canvas = sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: bgColor
      }
    });

    // Composite the icon on the background
    const iconBuffer = await image.png().toBuffer();
    image = canvas.composite([{
      input: iconBuffer,
      top: paddingInt,
      left: paddingInt
    }]);
  }

  await image.png().toFile(outputPath);
  console.log(`✓ Generated ${path.basename(outputPath)} (${size}x${size})`);
}

async function generateAndroidForeground() {
  // Android foreground should be the icon centered on transparent background
  // Safe area is typically 66% of the icon size
  const size = 1024;
  const safeArea = Math.floor(size * 0.66);
  const padding = Math.floor((size - safeArea) / 2);
  
  await generateIcon(size, path.join(ASSETS_DIR, 'android-icon-foreground.png'), {
    padding: padding,
    resizeMode: 'contain'
  });
}

async function generateAndroidBackground() {
  // Android background is a solid color
  const size = 1024;
  const canvas = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: COLORS.primary
    }
  });
  
  await canvas.png().toFile(path.join(ASSETS_DIR, 'android-icon-background.png'));
  console.log(`✓ Generated android-icon-background.png (${size}x${size})`);
}

async function generateAndroidMonochrome() {
  // Monochrome version - convert to grayscale
  const size = 1024;
  const safeArea = Math.floor(size * 0.66);
  const padding = Math.floor((size - safeArea) / 2);
  
  let image = sharp(SVG_PATH)
    .resize(safeArea, safeArea, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .greyscale();

  const canvas = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  });

  const iconBuffer = await image.png().toBuffer();
  await canvas.composite([{
    input: iconBuffer,
    top: padding,
    left: padding
  }]).png().toFile(path.join(ASSETS_DIR, 'android-icon-monochrome.png'));
  
  console.log(`✓ Generated android-icon-monochrome.png (${size}x${size})`);
}

async function generateSplashIcon() {
  // Splash icon - smaller version for splash screen
  await generateIcon(400, path.join(ASSETS_DIR, 'splash-icon.png'), {
    resizeMode: 'contain'
  });
}

async function generateFavicon() {
  // Favicon for web - multiple sizes
  const sizes = [16, 32, 48, 64, 128, 256];
  
  for (const size of sizes) {
    await generateIcon(size, path.join(ASSETS_DIR, `favicon-${size}.png`), {
      resizeMode: 'contain'
    });
  }
  
  // Main favicon (32x32 is standard)
  await generateIcon(32, path.join(ASSETS_DIR, 'favicon.png'), {
    resizeMode: 'contain'
  });
}

async function main() {
  console.log('🎨 Generating app assets from icon.svg...\n');

  try {
    // Check if SVG exists
    if (!fs.existsSync(SVG_PATH)) {
      throw new Error(`SVG file not found at ${SVG_PATH}`);
    }

    // Generate iOS icon (1024x1024)
    console.log('📱 Generating iOS icon...');
    await generateIcon(1024, path.join(ASSETS_DIR, 'icon.png'), {
      resizeMode: 'contain'
    });

    // Generate Android adaptive icons
    console.log('\n🤖 Generating Android adaptive icons...');
    await generateAndroidForeground();
    await generateAndroidBackground();
    await generateAndroidMonochrome();

    // Generate splash screen icon
    console.log('\n✨ Generating splash screen icon...');
    await generateSplashIcon();

    // Generate favicon
    console.log('\n🌐 Generating favicon...');
    await generateFavicon();

    console.log('\n✅ All assets generated successfully!');
    console.log('\n📋 Generated files:');
    console.log('  - icon.png (1024x1024) - iOS icon');
    console.log('  - android-icon-foreground.png (1024x1024)');
    console.log('  - android-icon-background.png (1024x1024)');
    console.log('  - android-icon-monochrome.png (1024x1024)');
    console.log('  - splash-icon.png (400x400)');
    console.log('  - favicon.png (32x32)');
    console.log('  - favicon-*.png (multiple sizes)');

  } catch (error) {
    console.error('❌ Error generating assets:', error.message);
    process.exit(1);
  }
}

main();
