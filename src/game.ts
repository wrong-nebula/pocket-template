import {banner,cream,gold,ink,jewel,title,tune} from '../games/shared'
let x=10,y=104,v=0,done='',playing=false,score=0
const platforms=[[0,112,36],[45,94,26],[83,79,24],[119,63,41]]
const rabbit=['.a.a...','.a.a...','.aaaaa.','.aabaab','.aaaaa.','.ccacc.','..ccc..','.aa.aa.']
export default function frame(p:Pocket){
 const r=p.rect,t=p.frame
 if(p.tapped('Start')||p.tapped('A')&&(!playing||done)){x=10;y=104;v=0;score=0;done='';playing=true}
 if(playing&&!done){
  tune(p,[294,370,440,554,494,440,370,330])
  x=Math.max(0,Math.min(153,x+1.35*(+p.pressed('Right')-+p.pressed('Left'))))
  const grounded=platforms.some(([a,b,w])=>y+8===b&&x+6>a&&x<a+w)
  if(p.tapped('A')&&grounded){v=-4.8;p.tone(760)}
  v+=.25
  for(const [a,b,w] of platforms)if(x+6>a&&x<a+w&&y+8<=b&&y+v+8>=b){y=b-8;v=0}
  y+=v
  platforms.forEach(([a,b],i)=>{if(i>0&&!(score&1<<i)&&Math.abs(x-a-9)<7&&Math.abs(y-b+12)<8){score|=1<<i;p.tone(1050)}})
  if(y>145){done='FELL  /  A RETRY';p.tone(110,320)}
  if(x>144&&y===55){done=score===14?'PERFECT!  A AGAIN':'SUMMIT!  A AGAIN';p.tone(1100,300)}
 }
 ;['#1b1b57','#292872','#353899','#584ac0','#7762d4','#ae7be0','#eea5df','#fbc1c0'].forEach((col,i)=>r(0,18*i,160,18,col))
 for(let i=0;i<40;i++)r((i*37)%160,i*13%77,i%3?1:2,1,cream)
 for(let j=-15;j<=15;j++){let w=Math.sqrt(229-j*j);r(121-w,46+j,w*2+1,1,'#fff6b6')}
 for(let i=0;i<11;i++){
   let a=(i*67+t*.08)%200-35,b=52+i*17%47
   r(a,b,22,2,'#f7b3df');r(a+5,b-2,10,2,'#ffe0ed')
 }
 for(let i=0;i<20;i++){
   const h=16+(i*17)%42
   r(i*9,145-h,9,h,'#574399');r(i*9+1,143-h,5,3,'#574399')
   for(let j=0;j<h-4;j+=6)r(i*9+2,148-h+j,2,2,'#ffa1c6')
 }
 platforms.forEach(([a,b,w],i)=>{
  r(a,b,w,9,ink);r(a,b,w,4,'#58cfe8');r(a,b,w,2,cream)
  for(let j=0;j<w-4;j+=6)r(a+j,b+5,4,6+j%5,'#34306b')
  if(i&&!(score&1<<i))jewel(p,a+10,b-13+Math.sin(t/9+i)*2)
 })
 r(151,40,1,23,cream);r(141,40,10,7,'#ff557d');r(144,41,3,3,gold)
 p.sprite(rabbit,x,y,{a:cream,b:ink,c:'#ff577f'})
 if(!playing){title(p,'CLOUDSTEP','#ee679c');banner(p,'A TO LEAP')}
 else if(done)banner(p,done)
 else p.text('GEMS '+[2,4,8].filter(n=>n&score).length+'/3',5,5,cream)
}
