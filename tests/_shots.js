const { chromium, devices } = require('playwright');
const [dir,base,...pages]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7'],deviceScaleFactor:1,serviceWorkers:'block',colorScheme:process.env.SCHEME||'light'});
for(const p of pages){const pg=await c.newPage();await pg.route(/^https?:\/\//,r=>r.request().url().startsWith(base)?r.continue():r.abort());await pg.goto(base+p);await pg.waitForTimeout(250);
const ov=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(ov)console.log('DESBORDA',p);
await pg.screenshot({path:dir+'/'+p.replace('.html','')+'.png',fullPage:true});await pg.close()}
await b.close()})();
