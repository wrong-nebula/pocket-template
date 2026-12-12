type Button = 'Left'|'Right'|'Up'|'Down'|'A'|'B'|'Start'|'Select'
interface Pocket {
 readonly frame:number
 pressed(key:Button):boolean
 tapped(key:Button):boolean
 clear(color:string):void
 rect(x:number,y:number,width:number,height:number,color:string):void
 text(label:string,x:number,y:number,color:string,scale?:number):void
 sprite(rows:string[],x:number,y:number,palette:Record<string,string>,scale?:number):void
 tone(hz:number,ms?:number,wave?:'square'|'triangle'|'sine'|'sawtooth'):void
}
