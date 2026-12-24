import sharp from 'sharp';
import {mkdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
const [folder,sheet,stem,cols,rows,start='1',calibration] = process.argv.slice(2);
const base = join(folder,sheet);
const {width,height} = await sharp(base).metadata();
const offsets=calibration?JSON.parse(await readFile(calibration,'utf8')):{};
console.log(stem,width,height);
const count = Number(cols)*Number(rows);
await mkdir('public/collection',{recursive:true});
for(let n=0;n<count;n++){
  const col=n%Number(cols),row=Math.floor(n/Number(cols));
  const x=i=>offsets.x?.[i]??Math.round(width*i/Number(cols)),y=i=>offsets.y?.[i]??Math.round(height*i/Number(rows));
  const left=x(col)+2,top=y(row)+2;
  const crop={left,top,width:x(col+1)-left-2,height:y(row+1)-top-2};
  await sharp(base).extract(crop).webp({quality:93,effort:5}).toFile(join('public/collection',stem+'-'+(Number(start)+n)+'.webp'))
}