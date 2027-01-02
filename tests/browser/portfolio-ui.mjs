// Browser regression harness. Renders production components with in-memory CMS data.
// Next Link/Image adapters replace framework routing/optimization only; no DB is contacted.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, readFile, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "node:http";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || "playwright");
const root = process.cwd();
const scratch = await mkdtemp(path.join(tmpdir(), "portfolio-ui-"));
const output = path.resolve(process.env.UI_ARTIFACT_DIR || path.join(scratch, "evidence"));
await mkdir(output, { recursive: true });

await build({
  entryPoints: ["tests/browser/portfolio-fixture.tsx"],
  outfile: path.join(scratch, "app.js"), bundle: true, platform: "browser",
  jsx: "automatic", tsconfigRaw: { compilerOptions: { jsx: "react-jsx", baseUrl: root, paths: { "@/*": ["src/*"] } } },
  define: { "process.env": JSON.stringify({ NODE_ENV: "development" }) },
  plugins: [{
    name: "next-browser-adapters",
    setup(builder) {
      builder.onResolve({ filter: /^next\/(link|image|navigation)$/ }, (args) => ({ path: args.path, namespace: "next-adapter" }));
      builder.onLoad({ filter: /.*/, namespace: "next-adapter" }, ({ path: name }) => ({
        loader: "jsx", resolveDir: root,
        contents: name.endsWith("navigation") ? 'export const usePathname = () => location.pathname;' :
          name.endsWith("link") ? 'import React from "react"; export default function Link(props) { return <a {...props}/>; }' :
          'import React from "react"; export default function Image({fill, priority, unoptimized, sizes, ...props}) { return <img {...props} style={{...(fill ? {position:"absolute",height:"100%",width:"100%",inset:0} : {}), ...props.style}}/>; }',
      }));
    },
  }],
});
const css = spawnSync(process.execPath, ["node_modules/tailwindcss/lib/cli.js", "-i", "src/styles/globals.css", "-o", path.join(scratch, "style.css")], { cwd: root, encoding: "utf8" });
assert.equal(css.status, 0, css.stderr);
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/app.js" || pathname === "/app.css" || pathname === "/style.css") {
      res.setHeader("Content-Type", pathname.endsWith("js") ? "text/javascript" : "text/css");
      res.end(await readFile(path.join(scratch, pathname.slice(1))));
    } else if (pathname.startsWith("/uploads/")) {
      const asset = path.resolve(root, "public", "." + pathname);
      assert.ok(asset.startsWith(path.join(root, "public") + path.sep));
      res.setHeader("Content-Type", pathname.endsWith(".png") ? "image/png" : "image/jpeg");
      res.end(await readFile(asset));
    } else {
      res.setHeader("Content-Type", "text/html");
      res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/app.css"></head><body><div id="root"></div><script src="/app.js"></script></body></html>');
    }
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ headless: true });
const records = [];
const errors = [];
const browserContext = await browser.newContext();
const page = await browserContext.newPage();
page.on("pageerror", (error) => errors.push(error.message));
await page.route("**/*", (route) => route.request().url().startsWith(base) ? route.continue() : route.abort());
await page.addInitScript(() => localStorage.removeItem("ui-theme"));

async function settle() {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function open(options = {}, viewport = { width: 1440, height: 900 }, motion = "no-preference") {
  if (page.url().startsWith(base)) await page.evaluate(() => localStorage.removeItem("portfolio-motion-preferences:v1"));
  await page.setViewportSize(viewport);
  await page.emulateMedia({ reducedMotion: motion });
  await page.goto(base + "/?" + new URLSearchParams(options), { waitUntil: "networkidle" });
  await page.locator("header").waitFor();
  await page.waitForTimeout(1200); // Initial entrance animation, not scroll-driven timing.
}
async function scroll(top) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
  await settle();
}
async function geometry() {
  return page.evaluate(() => {
    const header = document.querySelector("header");
    const stage = document.querySelector(".hero-about-transition__stage");
    const visual = document.querySelector(".hero-about-transition__visual");
    const about = document.querySelector("#about");
    const cover = document.querySelector(".hero-about-transition__cover");
    const aboutContainer = about?.querySelector(".container");
    const aboutContent = about?.querySelector(".container > div");
    const heroBottomFade = document.querySelector(".hero-bottom-fade");
    const coverBlur = cover && getComputedStyle(cover, "::before");
    const rect = (node) => node?.getBoundingClientRect();
    return {
      y: scrollY, headerTop: rect(header).top, headerHeight: rect(header).height,
      headerPosition: getComputedStyle(header).position, headerBackground: getComputedStyle(header).backgroundColor,
      aboutCoverBackground: cover && getComputedStyle(cover).backgroundImage,
      aboutCoverBlur: coverBlur && (coverBlur.backdropFilter || coverBlur.webkitBackdropFilter),
      aboutCoverBlurDisplay: coverBlur && coverBlur.display,
      aboutEdgeCount: about?.querySelectorAll(".hero-about-transition__edge").length,
      aboutEdgeDisplay: about?.querySelector(".hero-about-transition__edge") &&
        getComputedStyle(about.querySelector(".hero-about-transition__edge")).display,
      aboutEdgePath: about?.querySelector(".hero-about-transition__edge path")?.getAttribute("d"),
      aboutContentLeft: rect(aboutContent)?.left,
      aboutInnerLeft: aboutContainer && rect(aboutContainer).left + parseFloat(getComputedStyle(aboutContainer).paddingLeft),
      aboutContentWidth: rect(aboutContent)?.width,
      aboutInnerWidth: aboutContainer && rect(aboutContainer).width -
        parseFloat(getComputedStyle(aboutContainer).paddingLeft) -
        parseFloat(getComputedStyle(aboutContainer).paddingRight),
      heroImage: document.querySelector(".hero-about-transition__visual img")?.currentSrc,
      heroImageFit: document.querySelector(".hero-about-transition__visual img") &&
        getComputedStyle(document.querySelector(".hero-about-transition__visual img")).objectFit,
      heroBottomFade: heroBottomFade && getComputedStyle(heroBottomFade).backgroundImage,
      heroBottomFadeMask: heroBottomFade && getComputedStyle(heroBottomFade).maskImage,
      aboutTop: rect(about)?.top, stageTop: rect(stage)?.top, stageHeight: rect(stage)?.height,
      stagePosition: stage && getComputedStyle(stage).position,
      transform: visual && getComputedStyle(visual).transform,
      opacity: visual && Number(getComputedStyle(visual).opacity),
      scale: visual && new DOMMatrixReadOnly(getComputedStyle(visual).transform).a,
      translateY: visual && new DOMMatrixReadOnly(getComputedStyle(visual).transform).m42,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      aboutAbove: about && rect(about).top < innerHeight &&
        document.elementFromPoint(innerWidth / 2, Math.max(120, rect(about).top + 20))?.closest("#about") !== null,
    };
  });
}
async function screenshot(name) { await page.screenshot({ path: path.join(output, name + ".png"), animations: "disabled" }); }

try {
  if (!process.env.UI_ONLY_CMS) for (const template of ["floating", "standard"]) {
    for (const theme of ["light", "dark"]) {
      for (const viewport of [{width:1440,height:900},{width:820,height:1180},{width:390,height:844},{width:1280,height:420}]) {
        console.log("UI case", template, theme, viewport.width, viewport.height);
        await open({template,theme},viewport);
        const initial = await geometry();
        assert.equal(initial.headerPosition,"fixed");
        assert.equal(initial.overflow,false);
        assert.match(initial.heroBottomFade,/linear-gradient/);
        assert.equal(initial.aboutEdgeCount,1);
        assert.match(initial.aboutEdgePath,/1440 96/);
        if(viewport.width >= 1024) {
          assert.match(initial.aboutCoverBackground,/linear-gradient/);
          assert.match(initial.aboutCoverBackground,/50%/);
          assert.match(initial.aboutCoverBackground,/65%/);
          assert.match(initial.aboutCoverBlur,/blur/);
          assert.ok(Math.abs(initial.aboutContentLeft-initial.aboutInnerLeft)<1);
          assert.ok(initial.aboutContentWidth<=initial.aboutInnerWidth*0.61);
          assert.match(initial.heroBottomFadeMask,/58%/);
          assert.match(initial.heroImage,/banner1-enh\.png/);
          assert.equal(initial.heroImageFit,"contain");
        } else {
          assert.equal(initial.aboutCoverBackground,"none");
          assert.equal(initial.aboutCoverBlurDisplay,"none");
          assert.equal(initial.aboutEdgeDisplay,"none");
          assert.ok(initial.aboutContentWidth>initial.aboutInnerWidth*0.9);
          assert.match(initial.heroImage,/profile1\.png/);
          assert.equal(initial.heroImageFit,"cover");
        }
        assert.equal(await page.locator("#skills-heading").evaluate((el) => getComputedStyle(el.parentElement).position), viewport.width >= 1024 ? "sticky" : "static");
        assert.equal(initial.opacity,1);
        if(template === "standard") assert.notEqual(initial.headerBackground,"rgba(0, 0, 0, 0)");
        if(viewport.width === 1440) await screenshot(template+"-"+theme+"-start");
        await page.evaluate(() => { window.heroNode = document.querySelector(".hero-about-transition__visual img"); });
        const start = await page.locator(".hero-about-transition__cover").evaluate((el) => el.getBoundingClientRect().top + scrollY);
        const middle = start - viewport.height / 2;
        await scroll(middle);
        await page.waitForTimeout(350); // Header compact-state transition.
        const mid = await geometry();
        assert.ok(Math.abs(mid.aboutTop - viewport.height / 2) < 2);
        assert.ok(mid.opacity > 0.85 && mid.opacity < 0.9);
        assert.ok(Math.abs(mid.scale - 0.97) < 0.001);
        assert.ok(Math.abs(mid.translateY + viewport.height * 0.06) < 1);
        assert.equal(mid.headerTop,0);
        assert.equal(mid.aboutAbove,true);
        if(template === "standard") assert.ok(mid.headerHeight < initial.headerHeight);
        assert.equal(await page.evaluate(() => window.heroNode === document.querySelector(".hero-about-transition__visual img")),true);
        if(viewport.width === 1440) await screenshot(template+"-"+theme+"-middle");
        await scroll(start);
        const end = await geometry();
        assert.ok(Math.abs(end.opacity - 0.75) < 0.001);
        assert.ok(Math.abs(end.scale - 0.94) < 0.001);
        assert.ok(Math.abs(end.translateY + viewport.height * 0.12) < 1);
        assert.ok(end.aboutTop <= 1);
        if(viewport.width === 1440) await screenshot(template+"-"+theme+"-covered");
        if (viewport.width === 390 && theme === "light") await screenshot(template+"-mobile-covered");
        await scroll(middle);
        assert.ok(Math.abs((await geometry()).opacity - mid.opacity) < 0.001);
        await scroll(0);
        assert.equal((await geometry()).opacity,1);
        // Keyboard drawer entry, focus cycling, Escape and focus restoration.
        const menu = page.getByRole("button",{name:"Open menu",exact:true});
        await menu.focus();
        await page.keyboard.press("Enter");
        const drawer = page.getByRole("dialog");
        await drawer.waitFor();
        await page.keyboard.press("Shift+Tab");
        assert.equal(await page.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null),true);
        await page.keyboard.press("Escape");
        assert.equal(await menu.evaluate((el) => el === document.activeElement),true);
        // Native About anchor must land below either header.
        await page.evaluate(() => { location.hash = "about"; });
        await page.waitForTimeout(1000);
        const anchored = await geometry();
        assert.ok(anchored.aboutTop >= anchored.headerHeight, JSON.stringify(anchored));
        assert.equal(await page.locator('nav[aria-label="Primary navigation"] a[href="#about"]').getAttribute("aria-current"), "location");
        // Stable Home anchor is outside the animated/sticky visual.
        await page.evaluate(() => { location.hash = "home"; });
        await page.waitForTimeout(1000);
        assert.equal((await geometry()).opacity,1);
        records.push({template,theme,...viewport,status:"passed"});
      }
    }
  }
  for (const layout of ["hidden-about","hidden-hero","separated","reversed","hidden-between"]) {
    await open({layout,template:"standard"});
    assert.equal(await page.locator(".hero-about-transition").count(), layout === "hidden-between" ? 1 : 0);
    assert.equal(await page.locator("#home").count(),layout === "hidden-hero" ? 0 : 1);
    if (layout === "hidden-hero" || layout === "reversed") {
      const heading = await page.locator("main h2").first().boundingBox();
      assert.ok(heading.y >= (await geometry()).headerHeight);
      await screenshot("cms-" + layout);
    }
    records.push({layout,status:"passed"});
  }
  await open({template:"standard",parallax:"disabled"});
  assert.equal(await page.locator(".hero-about-transition").count(),0);
  assert.equal(await page.locator("#home").count(),1);
  assert.equal(await page.locator("#about").count(),1);
  records.push({heroAboutParallax:"disabled",status:"passed"});

  await page.setViewportSize({width:1280,height:900});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(base + "/?admin=yes", {waitUntil:"networkidle"});
  assert.equal(await page.getByRole("button", {name:"Saved", exact:true}).isDisabled(), true);
  const sidebar=page.getByRole("navigation",{name:"Admin workspace"});
  const website=sidebar.getByRole("button",{name:"Website content",exact:true});
  assert.equal(await website.getAttribute("aria-expanded"),"false");
  assert.equal(await page.getByRole("button",{name:"Open content editor"}).count(),0);
  await website.click();
  assert.equal(await website.getAttribute("aria-expanded"),"true");
  const sectionMenu=page.locator("#website-content-sections");
  assert.equal(await sectionMenu.getByRole("button").count(),16);
  const workBounds=await page.locator("#admin-content").boundingBox();
  const sidebarBounds=await page.locator("aside").boundingBox();
  assert.ok(Math.abs(workBounds.x-(sidebarBounds.x+sidebarBounds.width))<1);
  assert.ok(Math.abs(workBounds.x+workBounds.width-1280)<1);
  await screenshot("admin-website-desktop");
  for(const name of ["Profile","Header & navigation","Hero","About","Skills","Education","Projects","Experience","Services","Testimonials","Contact","Projects & writing page","Project placement","Footer","Custom sections"]) {
    await sectionMenu.getByRole("button",{name:new RegExp("^"+name+"(?: [0-9]+)?$")}).click();
    await page.getByRole("heading",{name,exact:true,level:2}).waitFor();
    assert.equal(await page.getByRole("dialog").count(),0);
    assert.equal(await sectionMenu.locator('button[aria-current="page"]').count(),1);
  }
  await sectionMenu.getByRole("button",{name:"Profile",exact:true}).click();
  const nameField=page.getByLabel("Name",{exact:true}).first();
  const originalName=await nameField.inputValue();
  await nameField.fill(originalName+" edited");
  await sectionMenu.getByRole("button",{name:/^Skills/}).click();
  await sectionMenu.getByRole("button",{name:"Profile",exact:true}).click();
  assert.equal(await nameField.inputValue(),originalName+" edited");
  await website.click();
  assert.equal(await website.getAttribute("aria-expanded"),"false");
  assert.equal(await sectionMenu.isVisible(),false);
  assert.equal(await nameField.inputValue(),originalName+" edited");
  await website.focus();
  await page.keyboard.press("Enter");
  assert.equal(await website.getAttribute("aria-expanded"),"true");
  await screenshot("admin-section-editor-desktop");
  await page.setViewportSize({width:1920,height:1080});
  const wideBounds=await page.locator("#admin-content").boundingBox();
  assert.ok(Math.abs(wideBounds.x+wideBounds.width-1920)<1);
  assert.ok(wideBounds.width>1600);
  await screenshot("admin-content-wide");
  await page.setViewportSize({width:1280,height:900});
  await nameField.fill(originalName);
  records.push({adminContentNavigation:"15 inline editors, disclosure keyboard/collapse, selection and unsaved edit retention",status:"passed"});
  assert.equal(await sidebar.getByRole("button",{name:"Appearance",exact:true}).count(),0);
  await nameField.fill(originalName+" saved");
  let savedRequest;
  await page.route("**/api/admin/site-content",async route => {
    savedRequest=route.request().postDataJSON();
    await route.fulfill({json:{content:savedRequest.content,version:2}});
  });
  await page.getByRole("button",{name:"Save changes",exact:true}).click();
  await page.getByRole("status").waitFor();
  assert.equal(savedRequest.version,1);
  assert.equal(savedRequest.content.profile.name,originalName+" saved");
  await page.getByRole("status").getByRole("button").click();
  await page.setViewportSize({width:390,height:844});
  if(await website.getAttribute("aria-expanded")!=="true") await website.click();
  await sectionMenu.getByRole("button",{name:"Profile",exact:true}).click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.equal(await website.getAttribute("aria-expanded"),"false");
  await screenshot("admin-content-mobile");
  records.push({adminContentSave:"content still saves, motion controls removed",status:"passed"});

  let preferenceApiWrites=0;
  page.on("request", request => {
    if(request.url().includes("/api/admin/") && ["PUT","POST","DELETE"].includes(request.method())) preferenceApiWrites++;
  });
  async function openDrawerSettings(target) {
    if(await target.getByRole("dialog").count()===0) await target.getByRole("button",{name:"Open menu",exact:true}).click();
    await target.getByRole("tab",{name:"Settings",exact:true}).click();
    await target.getByRole("tabpanel",{name:"Settings",exact:true}).waitFor();
  }
  for(const template of ["floating","standard"]) {
    await open({template});
    await scroll(100);
    const unchangedUrl=page.url();
    const unchangedScroll=await page.evaluate(()=>scrollY);
    await page.getByRole("button",{name:"Open menu",exact:true}).click();
    const menuTab=page.getByRole("tab",{name:"Menu",exact:true});
    const settingsTab=page.getByRole("tab",{name:"Settings",exact:true});
    await menuTab.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await settingsTab.getAttribute("aria-selected"),"true");
    assert.equal(page.url(),unchangedUrl);
    assert.equal(await page.evaluate(()=>scrollY),unchangedScroll);
    assert.equal(await page.evaluate(()=>document.body.style.overflow),"hidden");
    const parallax=page.getByRole("checkbox",{name:/Enable Hero-to-About parallax/});
    const override=page.getByRole("checkbox",{name:/Ignore reduced-motion preference/});
    assert.equal(await parallax.isChecked(),true);
    assert.equal(await override.isChecked(),true);
    await override.focus();
    await page.keyboard.press("Tab");
    assert.equal(await page.getByRole("dialog").getByRole("button",{name:"Close menu",exact:true}).evaluate(el=>el===document.activeElement),true);
    await page.keyboard.press("Shift+Tab");
    assert.equal(await override.evaluate(el=>el===document.activeElement),true);
    await screenshot("drawer-settings-"+template);
    await parallax.uncheck();
    await override.uncheck();
    await menuTab.click();
    assert.equal(await page.getByRole("checkbox",{name:/Enable Hero-to-About parallax/}).count(),0);
    await settingsTab.click();
    assert.equal(await parallax.isChecked(),false);
    await page.keyboard.press("Escape");
    assert.equal(await page.getByRole("button",{name:"Open menu",exact:true}).evaluate(el=>el===document.activeElement),true);
    assert.equal(await page.evaluate(()=>document.body.style.overflow),"");
    await page.reload({waitUntil:"networkidle"});
    await openDrawerSettings(page);
    assert.equal(await parallax.isChecked(),false);
    assert.equal(await override.isChecked(),false);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".hero-about-transition").count(),0);

    const fresh=await page.context().newPage();
    fresh.on("pageerror",error=>errors.push(error.message));
    await fresh.route("**/*", route=>route.request().url().startsWith(base)?route.continue():route.abort());
    await fresh.goto(base,{waitUntil:"networkidle"});
    assert.equal(await fresh.locator(".hero-about-transition").count(),0);
    await fresh.emulateMedia({reducedMotion:"reduce"});
    await openDrawerSettings(page);
    await parallax.check();
    await fresh.locator(".hero-about-transition").waitFor();
    assert.equal(await fresh.locator(".hero-about-transition__stage").evaluate(el=>getComputedStyle(el).position),"static");
    await override.check();
    await fresh.waitForFunction(()=>document.querySelector(".hero-about-transition").dataset.motionOverride==="true");
    assert.equal(await fresh.locator(".hero-about-transition__stage").evaluate(el=>getComputedStyle(el).position),"sticky");
    await parallax.uncheck();
    await fresh.locator(".hero-about-transition").waitFor({state:"detached"});
    await fresh.close();
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    await screenshot("drawer-settings-mobile-"+template);
    await page.setViewportSize({width:1280,height:420});
    await override.focus();
    const focusedBounds=await override.boundingBox();
    assert.ok(focusedBounds.y>=0 && focusedBounds.y+focusedBounds.height<=420);
    await screenshot("drawer-settings-short-"+template);
    records.push({localMotion:template,persistence:"drawer tabs, keyboard trap, no navigation, reload, fresh tab and live tab sync",status:"passed"});
  }
  assert.equal(preferenceApiWrites,0);

  const blockedContext=await browser.newContext();
  await blockedContext.addInitScript(()=>{
    const get=Storage.prototype.getItem, set=Storage.prototype.setItem;
    Storage.prototype.getItem=function(key){if(key==="portfolio-motion-preferences:v1")throw new DOMException("Blocked","SecurityError");return get.call(this,key);};
    Storage.prototype.setItem=function(key,value){if(key==="portfolio-motion-preferences:v1")throw new DOMException("Blocked","SecurityError");return set.call(this,key,value);};
  });
  const blocked=await blockedContext.newPage();
  blocked.on("pageerror",error=>errors.push(error.message));
  await blocked.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await blocked.goto(base,{waitUntil:"networkidle"});
  await openDrawerSettings(blocked);
  assert.equal(await blocked.getByRole("checkbox",{name:/Enable Hero-to-About parallax/}).isChecked(),true);
  await blocked.getByRole("checkbox",{name:/Enable Hero-to-About parallax/}).uncheck();
  assert.match(await blocked.getByRole("status").textContent(),/storage is unavailable/);
  assert.equal(await blocked.getByRole("checkbox",{name:/Enable Hero-to-About parallax/}).isChecked(),false);
  await blockedContext.close();
  records.push({localMotion:"blocked storage handled without API writes",status:"passed"});

  await open({legacyEffects:"disabled"}, {width:1440,height:900}, "reduce");
  assert.equal((await geometry()).stagePosition,"sticky");
  const aboutTop=await page.locator("#about").evaluate(el=>el.getBoundingClientRect().top+scrollY);
  await scroll(aboutTop-450);
  assert.ok((await geometry()).scale<1);
  await page.evaluate(()=>window.updateFixture({override:"no"}));
  await settle();
  assert.equal((await geometry()).stagePosition,"static");
  assert.equal((await geometry()).transform,"none");
  records.push({reducedMotionOverride:"enables motion and restores static layout when disabled",status:"passed"});

  await open({template:"standard"});
  await page.evaluate(() => window.updateFixture({layout:"separated"}));
  await settle();
  assert.equal(await page.locator(".hero-about-transition").count(),0);
  await page.evaluate(() => window.updateFixture({layout:"default"}));
  await settle();
  assert.equal(await page.locator(".hero-about-transition").count(),1);
  records.push({layout:"live CMS reorder",status:"passed"});

  if (!process.env.UI_ONLY_CMS) for (const viewport of [{width:1440,height:900},{width:820,height:1180},{width:390,height:667},{width:1280,height:420}]) {
    await open({template:"standard",long:"yes",longNav:"yes"},viewport);
    assert.equal((await geometry()).overflow,false);
    const stage = await page.locator(".hero-about-transition__stage").boundingBox();
    assert.ok(stage.height > viewport.height);
    await scroll(stage.height - viewport.height);
    const before = await geometry();
    assert.ok(Math.abs(before.opacity - 1) < 0.001);
    assert.ok(before.stageTop < 0);
    await scroll(stage.height - viewport.height / 2);
    assert.ok((await geometry()).opacity < 1);
    await screenshot("long-content-"+viewport.width);
    const control = page.locator(".hero-about-transition__visual button").first();
    await control.focus();
    await settle();
    const focusBounds = await control.boundingBox();
    assert.ok(focusBounds.y >= (await geometry()).headerHeight);
    assert.ok(focusBounds.y + focusBounds.height <= viewport.height);
    assert.equal(await control.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }), true);
    await page.getByRole("button", {name:"Open menu", exact:true}).focus();
    await settle();
    records.push({longContent:true,...viewport,status:"passed"});
  }
  if (!process.env.UI_ONLY_CMS) for (const template of ["floating","standard"]) {
    await open({template,long:"yes",override:"no"},{width:390,height:667},"reduce");
    const reduced = await geometry();
    assert.equal(reduced.stagePosition,"static");
    assert.equal(reduced.transform,"none");
    const start = await page.locator("#about").evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await scroll(start-200);
    assert.equal((await geometry()).opacity,1);
    await screenshot(template+"-reduced-motion");
    await page.emulateMedia({reducedMotion:"no-preference"});
    await settle();
    assert.equal((await geometry()).stagePosition,"sticky");
    await page.emulateMedia({reducedMotion:"reduce"});
    await settle();
    assert.equal((await geometry()).transform,"none");
    records.push({template,reducedMotion:true,status:"passed"});
  }
  assert.deepEqual(errors,[]);
  await writeFile(path.join(output,"results.json"),JSON.stringify(records,null,2));
  console.log(JSON.stringify({passed:records.length,output},null,2));
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
