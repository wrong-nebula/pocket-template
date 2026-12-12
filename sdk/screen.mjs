// 3 x 5 pixel glyphs, stored as horizontal bit masks.
const glyphs={}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?-+./:<>'
const patterns=[
 '25755','65656','34443','65556','74647','74644','34553','55755','72227','11152','55655','44447','57755','57775','25552','65644','25573','65655','34216','72222','55557','55552','55775','55255','55222','71247',
 '75557','26227','71647','71217','55711','74617','34757','71122','75757','75716','22202','61202','00700','02720','00002','11244','02020','12421','42124']
for(let i=0;i<alphabet.length;i++)glyphs[alphabet[i]]=patterns[i]
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
function color(s){
 if(typeof s!=='string'||!/^#[0-9a-f]{6}$/i.test(s))throw Error('Colors must be #rrggbb')
 const n=parseInt(s.slice(1),16)
 return (0xff000000|(n&255)<<16|n&65280|n>>>16)>>>0
}
export function raster(commands){
 if(!Array.isArray(commands)||commands.length>2048)throw Error('Maximum 2048 draw calls')
 const pixels=new Uint32Array(160*144).fill(0xff000000),notes=[]
 let budget=550000
 function fill(x,y,w,h,c){
  const l=clamp(x,0,160),r=clamp(x+w,0,160),t=clamp(y,0,144),b=clamp(y+h,0,144)
  if(r<=l||b<=t)return
  if((budget-=(r-l)*(b-t)+8)<0)throw Error('Too much overdraw')
  for(let i=t;i<b;i++)pixels.fill(c,i*160+l,i*160+r)
 }
 const num=n=>{if(!Number.isFinite(n))throw Error('Invalid coordinate');return clamp(Math.floor(n),-4096,4096)}
 for(const op of commands){
   if(!Array.isArray(op))throw Error('Invalid instruction')
   const [type,a,b,c,d,e]=op
   if(type===0)fill(num(a),num(b),num(c),num(d),color(e))
   else if(type===1){
    if(typeof a!=='string'||a.length>80)throw Error('Label too long')
    const col=color(d),x=num(b),y=num(c),s=clamp(num(e),1,6)
    let i=0
    for(const ch of a.toUpperCase()){
      const g=glyphs[ch]
      if(g)for(let j=0;j<5;j++)for(let q=0;q<3;q++)if(g[j]&(4>>q))fill(x+(4*i+q)*s,y+j*s,s,s,col)
      i++
    }
   }else if(type===2){
     if(notes.length>=4||!['sine','square','triangle','sawtooth'].includes(c))throw Error('Invalid sound')
     notes.push([clamp(num(a),30,4000),clamp(num(b),8,500),c])
   }else throw Error('Invalid instruction')
 }
 return {pixels:new Uint8ClampedArray(pixels.buffer),notes}
}
