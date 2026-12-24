import { mkdir, writeFile } from 'node:fs/promises';
const assets = {
  'street-1': '1539109136881-3be0616acf4b',
  'street-2': '1483985988355-763728e1935b',
  'street-3': '1617137968427-85924c800a22',
  'street-4': '1485230895905-ec40ba36b9bc',
  'street-5': '1483985988355-763728e1935b',
  'street-6': '1515886657613-9f3515b0c78f',
  'street-7': '1524504388940-b1c1722653e1',
  'street-8': '1525507119028-ed4c629a60a3',
  'street-9': '1509631179647-0177331693ae',
  'street-10': '1487222477894-8943e31ef7b2',
  'street-11': '1534528741775-53994a69daeb',
  'street-12': '1506794778202-cad84cf45f1d',
  'street-13': '1488161628813-04466f872be2',
  'street-14': '1516257984-b1b4d707412e',
  'street-15': '1511196044526-5cb3bcb7071b',
  'street-16': '1512353087810-25dfcd100962',
  'street-17': '1503341455253-b2e723bb3dbb',
  'street-18': '1503342217505-b0a15ec3261c',
  'jacket': '1551028719-00167b16eac5',
  'denim': '1542272604-787c3835535d',
  'sneaker': '1549298916-b41d501d3772',
  'boot': '1520639888713-7851133b1ed0',
  'tee': '1521572163474-6864f9cf17ab',
  'knit': '1434389677669-e08b4cac3105',
  'shirt': '1598033129183-c4f50c736f10',
  'bag': '1553062407-98eeb64c6a62',
  'coat': '1544923246-77307dd654cb',
  'hoodie': '1556821840-3a63f95609a7',
  'sandal': '1562273138-f46be4ebdf33',
  'cap': '1521369909029-2afed882baee',
};
await mkdir('public/images', { recursive: true });
const entries = Object.entries(assets);
let next = 0;
await Promise.all(Array.from({length: 4}, async () => {
  while (next < entries.length) {
    const [name, id] = entries[next++];
    try {
      const response = await fetch(`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=85`);
      if (!response.ok) throw new Error(`${response.status}`);
      await writeFile(`public/images/${name}.jpg`, Buffer.from(await response.arrayBuffer()));
      console.log(`${name}: OK`);
    } catch (error) { console.error(`${name}: ${error.message}`); }
  }
}));
await writeFile('public/images/credits.json', JSON.stringify(Object.fromEntries(entries.map(([name,id])=>[`${name}.jpg`,{licenseUrl:'https://unsplash.com/license',image:`https://images.unsplash.com/photo-${id}`,license:'Unsplash License — demonstration imagery, not actual inventory'}])),null,2));
