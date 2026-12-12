import variant from '@jitl/quickjs-singlefile-browser-release-sync'
import {createVM} from './runtime.mjs'
let game
self.onmessage=async({data})=>{
 try{
   if(data.code)game=await createVM(data.code,variant)
   const {pixels,notes}=game.step(data.keys)
   self.postMessage({pixels,notes},[pixels.buffer])
 }catch(e){self.postMessage({error:e.message});self.close()}
}
