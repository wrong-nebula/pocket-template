import {banner,cream,gold,ink,title,tune} from './shared'
let x=80,dist=0,active=false,over=''
const ride=['..aaaaa..','.abbcbba.','addddddda','abbbbbbba','abdeeedba','abeeeeeba','abdddddba','accccccca','afaaaaafa','aa.....aa']
function car(p:Pocket,x:number,y:number,col:string){
 p.rect(x-7,y+3,18,19,ink)
 p.sprite(ride,x-9,y,{a:ink,b:col,c:cream,d:'#3e3968',e:'#77ceff',f:'#ff7350'},2)
}
export default function frame(p:Pocket){
 if(p.tapped('Start')||p.tapped('A')&&(!active||over)){x=80;dist=0;active=true;over=''}
 if(active&&!over){
  x=Math.min(123,Math.max(37,x+2*(+p.pressed('Right')-+p.pressed('Left'))))
  dist+=p.pressed('B')?.95:p.pressed('A')?2.65:1.64
  tune(p,[165,220,165,330,165,294,247,220])
 }
 const r=p.rect
 p.clear('#813452')
 for(let i=0;i<25;i++){
   const y=(i*13+dist*.65)%162-17
   for(const a of [0,137]){
    r(a,y,23,7,'#a64848');r(a+3,y+3,14,7,'#cd534b')
    if(i%4===0){r(a+9,y,4,16,'#442443');r(a+7,y+5,8,6,'#ff9363');r(a+6,y+2,7,5,gold)}
   }
 }
 r(24,0,112,144,ink);r(29,0,102,144,'#343050')
 for(let i=0;i<9;i++){
   let y=(i*20+dist)%180-20
   for(let a of [24,131]){r(a,y,5,10,'#ff4b57');r(a,y+10,5,10,cream)}
   for(let a of [62,96])r(a,y,2,10,'#aba7be')
 }
 for(let i=0;i<3;i++){
   const s=i*70+dist+45,y=s%210-24,lane=(i*2+Math.floor(s/210)*2)%3,ax=46+lane*34
   car(p,ax,y,['#55efd9','#bb7afe','#fc9846'][i])
   if(active&&!over&&y>83&&y<120&&Math.abs(x-ax)<16){over='CRASH!  A RETRY';p.tone(92,300)}
 }
 car(p,x,102,'#ff4257')
 if(active&&!over&&dist>=1500){over='FINISH!  A AGAIN';p.tone(990,250)}
 if(!active){r(0,11,160,31,'#321d49');r(0,13,160,1,'#ff6959');title(p,'SLIPSTREAM','#ff5c49',19);banner(p,'A TO RACE')}
 else if(over)banner(p,over)
 else{r(31,4,98,8,ink);r(32,5,dist/1500*96,6,gold)}
}
