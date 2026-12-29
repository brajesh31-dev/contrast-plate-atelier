import test from "node:test";
import assert from "node:assert/strict";
import {PALETTE,NAMES,DEFAULT,decode,luminance,ratio,normalize,measure,createBench}
  from "../site/model.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,a+" != "+b);
function independent(hex){
  const number=Number("0x"+hex.slice(1));
  const bytes=[number>>16&255,number>>8&255,number&255];
  const c=bytes.map(b=>b<=10?b/(255*12.92):Math.pow((b+14.025)/269.025,2.4));
  return (2126*c[0]+7152*c[1]+722*c[2])/10000;
}
function reference(a,b){
  const pair=[independent(a)+.05,independent(b)+.05].sort((x,y)=>x-y);
  return pair[1]/pair[0];
}
test("independent all palette pairs and applied typography thresholds",()=>{
  let pairs=0,settings=0,matrixCells=0;
  for(const fg of NAMES) for(const bg of NAMES){
    const a=PALETTE[fg],b=PALETTE[bg],r=reference(a,b);
    near(luminance(a),independent(a));
    near(ratio(a,b),r);
    near(ratio(a,b),ratio(b,a));
    assert.ok(r>=1&&r<=21+1e-12);
    for(let size=16;size<=32;size++) for(const weight of [400,700]){
      const x=measure({fg,bg,size,weight}),pt=size*72/96;
      const large=pt>=18||(weight===700&&pt>=14);
      assert.equal(x.large,large);
      const aa=large?3:4.5,aaa=large?4.5:7;
      near(x.value,r);
      assert.equal(x.meetsAA,r>=aa);
      assert.equal(x.meetsAAA,r>=aaa);
      let aCount=0,bCount=0;
      for(const row of x.matrix) for(const cell of row){
        const expected=reference(PALETTE[cell.fg],PALETTE[cell.bg]);
        near(cell.ratio,expected);
        assert.equal(cell.aa,expected>=aa);
        assert.equal(cell.aaa,expected>=aaa);
        aCount+=Number(cell.aa);
        bCount+=Number(cell.aaa);
        matrixCells++;
      }
      assert.equal(x.passAA,aCount);
      assert.equal(x.passAAA,bCount);
      settings++;
    }
    pairs++;
  }
  assert.equal(pairs,64);
  assert.equal(settings,2176);
  assert.equal(matrixCells,139264);
});
test("monotone neutral ramp, exact boundaries and draft transactions",()=>{
  near(ratio("#000000","#FFFFFF"),21);
  near(ratio("#777777","#777777"),1);
  assert.ok(ratio("#777777","#FFFFFF")<4.5);
  let previous=-1;
  for(let i=0;i<=255;i++){
    const hex="#"+i.toString(16).padStart(2,"0").repeat(3);
    const value=luminance(hex);
    near(value,independent(hex));
    near(decode(i/255),value);
    assert.ok(value>previous);
    previous=value;
  }
  assert.equal(measure({fg:"gray",bg:"white",size:18,weight:700}).large,false);
  assert.equal(measure({fg:"gray",bg:"white",size:19,weight:700}).large,true);
  assert.equal(measure({fg:"gray",bg:"white",size:23,weight:400}).large,false);
  assert.equal(measure({fg:"gray",bg:"white",size:24,weight:400}).large,true);
  assert.deepEqual(normalize({fg:"__proto__",bg:"bad",size:99,weight:500}),
    {fg:"black",bg:"white",size:32,weight:400});
  assert.throws(()=>luminance("#123"));
  const b=createBench();
  assert.equal(b.apply(DEFAULT),false);
  assert.ok(b.apply({fg:"gray",bg:"white",size:19,weight:700}));
  assert.ok(b.undo());
  assert.deepEqual(b.state,DEFAULT);
  for(let i=0;i<40;i++) b.apply({...DEFAULT,size:16+i%17});
  assert.equal(b.depth,32);
  b.reset();
  assert.deepEqual(b.state,DEFAULT);
  assert.equal(b.depth,0);
});
