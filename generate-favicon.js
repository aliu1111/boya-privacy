const sharp = require('sharp');
const fs = require('fs');

async function generateFavicon() {
  try {
    // 32x32 favicon
    await sharp('resources/icon.png')
      .resize(32, 32)
      .toFile('public/favicon-32x32.png');
    
    // 16x16 favicon
    await sharp('resources/icon.png')
      .resize(16, 16)
      .toFile('public/favicon-16x16.png');
    
    // 192x192 for manifest
    await sharp('resources/icon.png')
      .resize(192, 192)
      .toFile('public/logo192.png');
    
    // 512x512 for manifest
    await sharp('resources/icon.png')
      .resize(512, 512)
      .toFile('public/logo512.png');
    
    // Apple touch icon
    await sharp('resources/icon.png')
      .resize(180, 180)
      .toFile('public/apple-touch-icon.png');
    
    console.log('✅ Favicon ve icon\'lar oluşturuldu!');
  } catch (error) {
    console.error('❌ Hata:', error);
  }
}

generateFavicon();

