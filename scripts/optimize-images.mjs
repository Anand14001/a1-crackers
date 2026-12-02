// Creates compressed WebP versions of the public/assets images.
import sharp from 'sharp';
const dir = 'public/assets/';
await sharp(dir + 'schemes-poster.jpeg').resize({ width: 1000 }).webp({ quality: 82 }).toFile(dir + 'schemes-poster.webp');
await sharp(dir + 'A1 Sivakasi Crackers Location.png').resize({ width: 1000 }).webp({ quality: 80 }).toFile(dir + 'location.webp');
console.log('done (run `npm run make-logo` for the logo + favicon)');
