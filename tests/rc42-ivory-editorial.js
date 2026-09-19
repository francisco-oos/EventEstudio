"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const readJson=rel=>JSON.parse(fs.readFileSync(path.join(root,rel),"utf8"));
const text=rel=>fs.readFileSync(path.join(root,rel),"utf8");
const engine=require("../src/design-engine");

const defaults=readJson("config/default-settings.json");
const experiences=readJson("config/experiences.json");
const recipes=readJson("config/design/recipes.json");
const assets=readJson("config/design/assets-manifest.json");
const photos=readJson("config/design/photo_presentations.json");
assert(Object.prototype.hasOwnProperty.call(defaults.media,"footerImage"),"footerImage must be event media");
assert(experiences.openings.some(x=>x.id==="ivory-side-fold"&&x.seal?.compatible===true),"side fold opening registered with seal support");
const recipe=recipes.recipes.find(x=>x.id==="ivory-editorial-letter");
assert(recipe,"ivory editorial recipe missing");
assert.equal(recipe.design.openingId,"ivory-side-fold");
assert.equal(recipe.design.photoPresentationId,"ivory-paper-mat");
assert.equal(recipe.design.texture,"ivory-fiber");
assert.equal(recipe.design.footerMedia.enabled,true);
assert(!JSON.stringify(recipe).includes("lovestorymx.com"),"recipe must not contain source-template URLs");
assert(photos.some(x=>x.id==="ivory-paper-mat"),"photo presentation missing");
for(const id of ["wedding.ivory-editorial.divider.001","wedding.ivory-editorial.corner.001"]){
  const asset=assets.assets.find(x=>x.id===id);assert(asset&&asset.source==="eventstudio-original-rc42",`${id} provenance`);assert(fs.existsSync(path.join(root,"public",asset.url.replace(/^\//,""))),`${id} file`);
}
assert(engine.surfaceTextures.some(x=>x.id==="ivory-fiber"),"declarative texture missing");
assert(engine.validateCatalog().pass,engine.validateCatalog().issues.join("; "));
const normalized=engine.normalizeRecipe(recipe,recipe);assert.equal(normalized.design.footerMedia.minHeightVh,72);assert.equal(normalized.design.footerMedia.contentMode,"hidden");
const server=text("src/server.js"),pub=text("public/design-engine.js"),app=text("public/app.js"),css=text("public/styles.css"),admin=text("public/admin.js");
assert(server.includes('/api/admin/media/footer'),"footer media endpoint missing");
assert(server.includes('designEngine.surfaceTextures.map'),"textures must be driven by registry");
assert(pub.includes('function styleFooterMedia'),"public footer renderer missing");
assert(pub.includes('"es-layout-ivory-editorial"'),"new layout must be removable when switching Recipes");
assert(app.includes("'ivory-side-fold'"),"opening timing missing");
assert(css.includes('.opening-ivory-side-fold'),"opening CSS missing");
assert(admin.includes("single('footerForm','footerFile','/api/admin/media/footer')"),"admin footer upload missing");
assert(!fs.existsSync(path.join(root,'.claude')),"Claude launcher must not ship in RC42");
console.log("RC42 ivory editorial integration: PASS");
