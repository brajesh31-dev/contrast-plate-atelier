const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/contrast-plate-atelier/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent();
  await l("matrix").locator("td").first().waitFor({state:"visible"});
  async function receipt(value,aa,aaa,passes,fg,bg,size,weight){
    assert.equal(await read("ratio"),value);
    assert.equal(await read("aa"),aa);
    assert.equal(await read("aaa"),aaa);
    assert.equal(await read("passes"),passes);
    const style=await l("sample").evaluate(e=>{
      const s=getComputedStyle(e);
      return {color:s.color,background:s.backgroundColor,size:s.fontSize,weight:s.fontWeight};
    });
    assert.deepEqual(style,{color:fg,background:bg,size:size+"px",weight:String(weight)});
    const cells=l("matrix").locator("td");
    assert.equal(await cells.count(),64);
    assert.equal(await l("matrix").locator('td[data-aa="true"]').count(),Number(passes.split(" ")[0]));
    assert.equal(await l("matrix").locator('td[data-aaa="true"]').count(),Number(passes.split(" · ")[1].split(" ")[0]));
    assert.equal(await l("matrix").locator(".selected-cell button").textContent(),value);
  }
  const black="rgb(0, 0, 0)",white="rgb(255, 255, 255)",gray="rgb(119, 119, 119)";
  const regular="20 / 64 AA · 14 / 64 AAA",large="32 / 64 AA · 20 / 64 AAA";
  await receipt("21.00:1","Meets 4.5:1","Meets 7:1",regular,black,white,16,400);
  assert.equal(await read("fg-lum"),"0.000000");
  assert.equal(await read("bg-lum"),"1.000000");
  const cell=(fg,bg)=>page.locator('td[data-fg="'+fg+'"][data-bg="'+bg+'"]');
  assert.equal(await cell("black","white").locator("button").textContent(),"21.00:1");
  assert.equal(await cell("white","black").locator("button").textContent(),"21.00:1");
  assert.equal(await cell("gray","gray").locator("button").textContent(),"1.00:1");
  const scroll=await l("table-scroll").evaluate(e=>({w:e.clientWidth,s:e.scrollWidth}));
  if(width<=390){
    assert.ok(scroll.s>scroll.w);
    await l("table-scroll").evaluate(e=>{e.scrollLeft=e.scrollWidth;});
    assert.ok(await l("table-scroll").evaluate(e=>e.scrollLeft>0));
    await l("table-scroll").evaluate(e=>{e.scrollLeft=0;});
  }
  await cell("gray","white").locator("button").click();
  assert.equal(await l("fg").inputValue(),"gray");
  await receipt("21.00:1","Meets 4.5:1","Meets 7:1",regular,black,white,16,400);
  const apply=page.getByRole("button",{name:"Apply proof"});
  if(width<=390) await apply.tap(); else await apply.click();
  await receipt("4.48:1","Below 4.5:1","Below 7:1",regular,gray,white,16,400);
  assert.equal(await read("fg-lum"),"0.184475");
  await l("size").focus();
  for(let i=0;i<3;i++) await page.keyboard.press("ArrowRight");
  await l("weight").selectOption("700");
  await receipt("4.48:1","Below 4.5:1","Below 7:1",regular,gray,white,16,400);
  await apply.click();
  await receipt("4.48:1","Meets 3:1","Below 4.5:1",large,gray,white,19,700);
  assert.equal(await cell("gray","white").getAttribute("data-aa"),"true");
  await l("swap").click();
  await apply.click();
  await receipt("4.48:1","Meets 3:1","Below 4.5:1",large,white,gray,19,700);
  await cell("gray","gray").locator("button").click();
  await apply.click();
  await receipt("1.00:1","Below 3:1","Below 4.5:1",large,gray,gray,19,700);
  await l("undo").click();
  await receipt("4.48:1","Meets 3:1","Below 4.5:1",large,white,gray,19,700);
  await l("reset").click();
  await receipt("21.00:1","Meets 4.5:1","Meets 7:1",regular,black,white,16,400);
  assert.ok(await l("undo").isDisabled());
  await fit(page,width,motion);
  await page.goto(url+"work.html");
  await page.getByRole("link",{name:"Open Cobalt / cream ↗"}).click();
  await page.waitForURL("**/bench.html#cobalt");
  await l("matrix").locator("td").first().waitFor({state:"visible"});
  await receipt("7.48:1","Meets 3:1","Meets 4.5:1",large,
    "rgb(36, 58, 165)","rgb(243, 228, 188)",24,400);
  assert.equal(await l("size").inputValue(),"24");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try {
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [1280,768,390,320]) {
      for(const motion of ["reduce","no-preference"]) await journey(browser,url,width,motion);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
