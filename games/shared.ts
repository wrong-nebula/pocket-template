export const cream='#fff6d5',ink='#201934',gold='#ffcb52'
export function title(p:Pocket,label:string,accent:string,y=17){
 const z=label.length>9?3:4,x=80-(label.length*4-1)*z/2
 p.text(label,x+1,y+3,ink,z);p.text(label,x,y+2,accent,z);p.text(label,x,y,cream,z)
}
export function banner(p:Pocket,label:string){
 const w=label.length*4+13
 p.rect(80-w/2,123,w,13,ink);p.rect(80-w/2,136,w,1,gold)
 p.text(label,87-w/2,127,cream)
}
export function jewel(p:Pocket,x:number,y:number){
 p.sprite(['..a..','.aba.','abbba','.aca.','..a..'],x,y,{a:'#ff8c52',b:'#ffef78',c:cream})
}
export function tune(p:Pocket,notes:number[]){
 if(p.frame%20===0)p.tone(notes[Math.floor(p.frame/20)%notes.length],115,'triangle')
}
