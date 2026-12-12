import {banner,cream,gold,ink,jewel,title,tune} from './shared'
let x=77,y=78,count=0,state='title',time=0
const gems=[[22,71],[132,49],[113,111],[49,41],[25,110]]
const tree=['...a...','..aba..','.abcca.','aabccaa','.abba..','abbccca','aaabaaa','...d...']
const mage=['...c...','..cbc..','.ccbbc.','ccccccc','.addda.','.aebea.','..bbb..','.cbabc.','..a.a..']
export default function frame(p:Pocket){
 if(p.tapped('Start')||p.tapped('A')&&state!=='playing'){state='playing';count=0;x=77;y=78;time=1200}
 if(state==='playing'){
   const pace=p.pressed('B')?1.7:1
   x=Math.min(137,Math.max(15,x+pace*(+p.pressed('Right')-+p.pressed('Left'))))
   y=Math.min(113,Math.max(21,y+pace*(+p.pressed('Down')-+p.pressed('Up'))))
   tune(p,[330,392,494,588,660,494,392,370])
   if(Math.hypot(x-gems[count][0],y-gems[count][1])<8){count++;p.tone(660+count*99,120)}
   if(count===5)state='LIGHT RESTORED!'
   else if(!--time)state='TIME UP'
 }
 const r=p.rect
 p.clear('#15454a')
 for(let i=0;i<195;i++){
  let a=i*37%160,b=i*i*7%143
  r(a,b,3,2,'#235a53');r(a+1,b-1,1,1,'#54a766')
 }
 for(let i=0;i<11;i++)for(const b of [0,124])p.sprite(tree,i*16-5,b-3+i%4,{a:'#0d293c',b:'#19826c',c:'#7ac963',d:ink},3)
 for(let i=0;i<8;i++)for(const a of [-6,143])p.sprite(tree,a,i*16+4,{a:'#0d293c',b:'#19826c',c:'#43b277',d:ink},3)
 for(let i=0;i<24;i++)r(16+i*31%128,25+(i*51)%92+Math.sin(p.frame*.04+i)*4,1,1,gold)
 if(count<5){
  let [a,b]=gems[count];r(a-2,b-2,12,12,'#628952');r(a,b,8,8,'#c5ba59');jewel(p,a+2,b+Math.sin(p.frame*.1))
 }
 p.sprite(mage,x,y,{a:ink,b:'#fa7d67',c:'#ffca59',d:'#523758',e:cream})
 if(state==='title'){title(p,'MOSSLIGHT','#009884',28);banner(p,'A TO EXPLORE')}
 else if(state==='playing'){r(36,4,88,11,ink);p.text('LIGHT '+count+'/5  TIME '+Math.ceil(time/60),43,7,cream)}
 else banner(p,state+'  A RETRY')
}
