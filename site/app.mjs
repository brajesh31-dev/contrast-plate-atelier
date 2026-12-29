import {PALETTE,NAMES,PRESETS,createBench,measure} from "./model.mjs";
const $=id=>document.getElementById(id),keys=["fg","bg","size","weight"];
const preset=location.hash.slice(1);
const bench=createBench(Object.hasOwn(PRESETS,preset)?PRESETS[preset]:PRESETS.ink);
const verdict=x=>x?"Meets":"Below";
function sync(){
  for(const k of keys) $(k).value=String(bench.state[k]);
  $("size-out").textContent=$("size").value+" px";
}
function element(tag,value){
  const e=document.createElement(tag);
  e.textContent=value;
  return e;
}
function render(msg){
  const m=measure(bench.state),sample=$("sample"),matrix=$("matrix");
  sample.style.color=PALETTE[m.fg];
  sample.style.backgroundColor=PALETTE[m.bg];
  sample.style.fontSize=m.size+"px";
  sample.style.fontWeight=String(m.weight);
  $("ratio").textContent=m.value.toFixed(2)+":1";
  $("fg-lum").textContent=m.fgL.toFixed(6);
  $("bg-lum").textContent=m.bgL.toFixed(6);
  $("applied").textContent=m.fg+" / "+m.bg+" / "+m.size+"px / "+m.weight;
  $("aa").textContent=verdict(m.meetsAA)+" "+m.aa+":1";
  $("aaa").textContent=verdict(m.meetsAAA)+" "+m.aaa+":1";
  $("classification").textContent=m.large?"Large-text arithmetic":"Regular-text arithmetic";
  $("passes").textContent=m.passAA+" / 64 AA · "+m.passAAA+" / 64 AAA";
  matrix.replaceChildren();
  for(const row of m.matrix){
    const tr=element("tr",""),th=element("th",row[0].fg);
    th.scope="row";
    tr.append(th);
    for(const cell of row){
      const td=element("td","");
      td.dataset.fg=cell.fg;
      td.dataset.bg=cell.bg;
      td.dataset.aa=String(cell.aa);
      td.dataset.aaa=String(cell.aaa);
      if(cell.fg===m.fg&&cell.bg===m.bg) td.className="selected-cell";
      const b=element("button",cell.ratio.toFixed(2)+":1");
      b.type="button";
      b.dataset.fg=cell.fg;
      b.dataset.bg=cell.bg;
      b.setAttribute("aria-label","Draft "+cell.fg+" on "+cell.bg+" "+cell.ratio.toFixed(2)+
        " to one; AA "+verdict(cell.aa)+", AAA "+verdict(cell.aaa));
      td.append(b,element("small",(cell.aa?"AA ✓":"AA –")+" / "+(cell.aaa?"AAA ✓":"AAA –")));
      tr.append(td);
    }
    matrix.append(tr);
  }
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("status").textContent=msg;
}
function draftRead(){
  $("size-out").textContent=$("size").value+" px";
  $("status").textContent="Draft changed. Apply to proof colors.";
}
$("form").addEventListener("input",draftRead);
$("swap").addEventListener("click",()=>{
  const fg=$("fg").value;
  $("fg").value=$("bg").value;
  $("bg").value=fg;
  draftRead();
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const next=Object.fromEntries(keys.map(k=>[k,$(k).value]));
  const changed=bench.apply(next);
  sync();
  render(changed?"Contrast proof applied.":"No change.");
});
$("matrix").addEventListener("click",e=>{
  const b=e.target.closest("button[data-fg]");
  if(!b||!NAMES.includes(b.dataset.fg)||!NAMES.includes(b.dataset.bg)) return;
  $("fg").value=b.dataset.fg;
  $("bg").value=b.dataset.bg;
  draftRead();
  $("fg").focus();
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous proof restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  sync();
  render("Opening proof restored.");
});
sync();
render("Opening proof.");
