import {newQuickJSWASMModuleFromVariant} from 'quickjs-emscripten-core'
import {raster} from './screen.mjs'

// This function is stringified into a fresh QuickJS realm. It references
// no host objects. The only bridge is a bounded string of drawing commands.
function install(){
 let previous=[],frame=0
 return function tick(keys){
  const out=[]
  const p={frame:frame++,pressed:k=>keys.includes(k),tapped:k=>keys.includes(k)&&!previous.includes(k),
    clear:c=>out.push([0,0,0,160,144,c]),
    rect:(...a)=>out.push([0,...a]),
    text:(s,x,y,c,z=1)=>out.push([1,String(s),x,y,c,z]),
    tone:(hz,ms=80,wave='square')=>out.push([2,hz,ms,wave]),
    sprite:(rows,x,y,palette,z=1)=>rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(palette[row[i]])p.rect(x+i*z,y+j*z,z,z,palette[row[i]])
    })}
  Cartridge.default(p)
  previous=keys
  return JSON.stringify(out)
 }
}
export async function createVM(code,variant){
 if(typeof code!=='string'||!code.length||code.length>131072)throw Error('Invalid program size')
 const module=await newQuickJSWASMModuleFromVariant(variant)
 const vm=module.newContext()
 let deadline=0
 vm.runtime.setMemoryLimit(12*1024*1024)
 vm.runtime.setMaxStackSize(256*1024)
 vm.runtime.setInterruptHandler(()=>performance.now()>deadline)
 function run(program,ms){
   deadline=performance.now()+ms
   const result=vm.evalCode(program)
   if(result.error){result.error.dispose();throw Error('Cartridge stopped. Check the game code and frame budget.')}
   const value=result.value
   try{
    if(vm.typeof(value)!=='string')throw Error('Expected a frame')
    const raw=vm.getString(value)
    if(raw.length>100000)throw Error('Frame too large')
    return raw
   }finally{value.dispose()}
 }
 try{run(code+'\n;const __tick=('+install.toString()+')(); "ready"',120)}
 catch(e){vm.dispose();throw e}
 return {step(keys=[]){
   const commands=JSON.parse(run('__tick('+JSON.stringify(keys)+')',40))
   return raster(commands)
 },dispose:()=>vm.dispose()}
}
