import { chromium } from '@playwright/test';
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:500}});
await page.setContent(`<body style="margin:0;display:flex;background:#eee">${[13,14,15,16,17,18].map(i=>`<div style="width:240px"><h3>street-${i}</h3><img style="width:240px;height:420px;object-fit:cover" src="http://127.0.0.1:5173/images/street-${i}.jpg" /></div>`).join('')}</body>`);
await page.waitForLoadState('networkidle');await page.screenshot({path:'screenshots/asset-review.png'});await browser.close();
