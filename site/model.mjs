export const PALETTE=Object.freeze({
  black:"#000000",white:"#FFFFFF",gray:"#777777",silver:"#999999",
  navy:"#18263A",cream:"#F3E4BC",cobalt:"#243AA5",crimson:"#C63826"
});
export const NAMES=Object.freeze(Object.keys(PALETTE));
export const DEFAULT=Object.freeze({fg:"black",bg:"white",size:16,weight:400});
export const PRESETS=Object.freeze({
  ink:DEFAULT,
  silver:Object.freeze({fg:"gray",bg:"white",size:16,weight:400}),
  cobalt:Object.freeze({fg:"cobalt",bg:"cream",size:24,weight:400}),
  vermilion:Object.freeze({fg:"crimson",bg:"white",size:19,weight:700})
});
export const decode=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
export function luminance(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex)) throw new RangeError("Expected opaque six-digit sRGB hex");
  const rgb=[1,3,5].map(i=>decode(parseInt(hex.slice(i,i+2),16)/255));
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
}
export function ratio(a,b){
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
export function normalize(raw={}){
  const n=Number(raw.size);
  return {
    fg:Object.hasOwn(PALETTE,raw.fg)?raw.fg:"black",
    bg:Object.hasOwn(PALETTE,raw.bg)?raw.bg:"white",
    size:Number.isFinite(n)?Math.min(32,Math.max(16,Math.round(n))):16,
    weight:Number(raw.weight)===700?700:400
  };
}
export function measure(raw){
  const s=normalize(raw),large=s.size>=24||(s.weight===700&&s.size>=19);
  const aa=large?3:4.5,aaa=large?4.5:7;
  const value=ratio(PALETTE[s.fg],PALETTE[s.bg]);
  const matrix=NAMES.map(fg=>NAMES.map(bg=>{
    const r=ratio(PALETTE[fg],PALETTE[bg]);
    return {fg,bg,ratio:r,aa:r>=aa,aaa:r>=aaa};
  }));
  return {...s,large,aa,aaa,value,meetsAA:value>=aa,meetsAAA:value>=aaa,
    fgL:luminance(PALETTE[s.fg]),bgL:luminance(PALETTE[s.bg]),matrix,
    passAA:matrix.flat().filter(x=>x.aa).length,passAAA:matrix.flat().filter(x=>x.aaa).length};
}
export function createBench(input=DEFAULT){
  let current=normalize(input),history=[];
  return Object.freeze({
    get state(){return {...current};},
    get depth(){return history.length;},
    apply(raw){
      const next=normalize(raw);
      if(JSON.stringify(next)===JSON.stringify(current)) return false;
      history.push(current);
      if(history.length>32) history.shift();
      current=next;
      return true;
    },
    undo(){
      if(!history.length) return false;
      current=history.pop();
      return true;
    },
    reset(){current=normalize(input);history=[];}
  });
}
