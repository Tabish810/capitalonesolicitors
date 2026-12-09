import sharp from 'sharp';
for(const name of ['london','office'])for(const width of [320,480,640,960,1300]){
 await sharp(`audit/source-images/${name}-source.jpg`).resize({width,withoutEnlargement:true}).webp({quality:72}).toFile(`public/images/${name}-${width}.webp`);
}
console.log('Responsive WebP variants created.');
