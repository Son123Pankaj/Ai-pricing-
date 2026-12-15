const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4187/aipricing/';
const output = __dirname;

function current(page) {
  return page.locator('.promo-panel[data-active="true"]').getAttribute('aria-label');
}

async function realRotation(browser) {
  const page = await browser.newPage();
  try {
    await page.goto(url, {waitUntil:'domcontentloaded'});
    await page.locator('.promo-controls').waitFor();
    await page.mouse.move(0, 0);
    const samples = await page.evaluate(() => new Promise((resolve, reject) => {
      const stage = document.querySelector('.promo-stage');
      const active = () => stage.querySelector('[data-active=true]').ariaLabel;
      const times = [{slide:active(), ms:performance.now(), height:stage.offsetHeight}];
      const timeout = setTimeout(() => {observer.disconnect();reject(Error('Carousel did not finish a full loop'));},32000);
      const observer = new MutationObserver(() => {
        times.push({slide:active(),ms:performance.now(),height:stage.offsetHeight});
        if(times.length===5){clearTimeout(timeout);observer.disconnect();resolve(times);}
      });
      observer.observe(stage,{subtree:true,attributes:true,attributeFilter:['data-active']});
    }));
    assert.deepEqual(samples.map(x=>x.slide[0]), ['1','2','1','2','1']);
    assert.equal(new Set(samples.map(x=>x.height)).size,1);
    const intervals=samples.slice(1).map((x,i)=>Math.round(x.ms-samples[i].ms));
    intervals.slice(1).forEach(ms=>assert.ok(ms>=5000 && ms<=8000, 'Unexpected interval '+ms));
    console.log('Actual autoplay intervals (ms)',intervals,'constant height',samples[0].height);
  } finally {await page.close();}
}

async function interactionChecks(browser) {
  const page=await browser.newPage();
  try {
    await page.clock.install();
    await page.addInitScript(()=>{window.dataLayer=[];});
    await page.goto(url,{waitUntil:'domcontentloaded'});
    const slider=page.locator('.promo-slider');
    await slider.waitFor();
    await slider.hover(); await page.clock.runFor(6500);
    assert.match(await current(page),/^1/);
    await slider.focus(); await page.mouse.move(1,1);await page.clock.runFor(6500);
    assert.match(await current(page),/^1/);
    await page.keyboard.press('End'); assert.match(await current(page),/^2/);
    await page.keyboard.press('ArrowRight'); assert.match(await current(page),/^1/);
    await page.getByLabel('Previous promotion',{exact:true}).click();assert.match(await current(page),/^2/);
    await page.getByLabel('Next promotion',{exact:true}).click();assert.match(await current(page),/^1/);
    await page.locator('.promo-dot').nth(1).click();assert.match(await current(page),/^2/);
    await page.getByLabel('Pause automatic rotation').click();
    await page.evaluate(()=>document.activeElement.blur());await page.mouse.move(1,1);await page.clock.runFor(6700);
    assert.match(await current(page),/^2/);
    await page.getByLabel('Resume automatic rotation').click();
    await page.evaluate(()=>document.activeElement.blur());await page.mouse.move(1,1);await page.clock.runFor(6200);
    assert.match(await current(page),/^1/);
    assert.equal(await page.locator('.promo-panel[inert]').count(),1);
    await page.emulateMedia({reducedMotion:'reduce'});await page.getByLabel('Resume automatic rotation').waitFor();
    await page.clock.runFor(6800);assert.match(await current(page),/^1/);
    await page.locator('.promo-dot').nth(1).click();
    assert.equal(await page.locator('.hero-secondary-cta').getAttribute('href'),'tel:+918560000600');
    await page.locator('.hero-primary-cta').click();
    await page.waitForURL(/#pricing$/);
    await page.waitForFunction(()=>Math.abs(document.querySelector('#pricing').getBoundingClientRect().top)<160);
    await page.locator('.promo-dot').first().click();
    await page.locator('.promo-panel[data-active=true] .voice-price').click();await page.waitForURL(/#pricing$/);
    await page.waitForFunction(()=>Math.abs(document.querySelector('#pricing').getBoundingClientRect().top)<160);
    await page.locator('.promo-panel[data-active=true] .voice-demo').click();await page.waitForURL(/contact#demo-request$/);
    await page.locator('#demo-request').waitFor();
    const actions=await page.evaluate(()=>window.dataLayer.map(e=>e.action));
    for(const action of ['previous','next','pagination','keyboard','pause','resume','pricing','demo'])assert.ok(actions.includes(action),action);
    console.log('PASS controls, keyboard, hover/focus, pause/resume, reduced motion, CTA destinations and analytics.');
  } finally {await page.close();}
}

async function layout(browser,width,height,file) {
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<800,reducedMotion:'reduce'});
  try {
    const bad=[];page.on('pageerror',error=>bad.push(error.message));
    page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)bad.push(r.url());});
    await page.goto(url,{waitUntil:'domcontentloaded'});
    const stage=page.locator('.promo-stage');
    await page.locator('.voice-art img').first().evaluate(i=>i.decode());
    await page.locator('header img').first().evaluate(i=>i.decode());
    await page.waitForTimeout(800);
    assert.equal(await page.locator('.promo-dot').count(),2);
    assert.equal(await page.locator('.voice-trust li').count(),6);
    assert.equal(await page.locator('.promo-panel[data-active=true] .voice-features li').count(),6);
    if(file)await page.screenshot({path:path.join(output,file)});
    const initial=(await stage.boundingBox()).height;
    for(let i=0;i<2;i++) {
      await page.locator('.promo-dot').nth(i).click();
      assert.match(await current(page),new RegExp('^'+(i+1)));
      assert.equal((await stage.boundingBox()).height,initial);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const panel = page.locator('.promo-panel[data-active=true]');
      const title = i === 0 ? 'AI Voice & Chat Agents' : 'Smarter Calls. Stronger Customer Connections.';
      assert.equal(await panel.getByRole('heading', {name:title,exact:true}).count(),1);
      assert.equal(await page.locator('.hero-voice-studio-section').count(),1);
      assert.ok(await panel.locator(i === 0 ? '.voice-price' : '.hero-primary-cta').isVisible());
      if (file && i === 1) {
        await page.locator('.hero-girl-img').evaluate(img=>img.decode());
        await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        await page.screenshot({path:path.join(output,file.replace('after','smarter-calls'))});
      }
    }
    assert.deepEqual(bad,[]);
    console.log('PASS both panels at',width,'×',height);
  } finally {await page.close();}
}

async function swipe(browser) {
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  try {
    await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('.voice-intro').first().waitFor();
    const box=await page.locator('.voice-art').first().boundingBox();
    const cdp=await page.context().newCDPSession(page);
    const y=box.y+box.height/2;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:300,y}]});
    for(const x of [270,220,165,90])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.match(await current(page),/^2/);assert.equal(page.url(),url);
    console.log('PASS mobile horizontal touch gesture.');
  } finally {await page.close();}
}

(async()=>{
  const browser=await chromium.launch();
  try {
    await realRotation(browser);
    await interactionChecks(browser);
    await swipe(browser);
    for(const [width,height,file] of [[1440,960,'after-desktop.png'],[390,844,'after-mobile.png'],[320,740],[1920,1080]])
      await layout(browser,width,height,file);
  } finally {await browser.close();}
  const safari=await webkit.launch();
  try {await layout(safari,375,812);await layout(safari,768,1024);}finally{await safari.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
