import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import http from 'node:http'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import variant from '@jitl/quickjs-singlefile-mjs-release-sync'
import {PNG} from 'pngjs'
import {createVM} from '../sdk/runtime.mjs'
import {validate,limit,repoPattern} from '../sdk/format.mjs'

const [cmd='build',arg,flag]=process.argv.slice(2)
const read=file=>fs.readFileSync(file,'utf8')
const json=file=>JSON.parse(read(file))
const write=(file,text)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text)}
const save=(file,obj)=>write(file,JSON.stringify(obj,null,2)+'\n')
const png=pixels=>PNG.sync.write({width:160,height:144,data:Buffer.from(pixels)})
const catalog=json('games/catalog.json')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,16)
const site='https://clay.now/pocket/'
async function native(entry){
 const {outputFiles}=await build({entryPoints:[entry],bundle:true,format:'iife',globalName:'Cartridge',platform:'neutral',target:'es2020',write:false,legalComments:'none'})
 return outputFiles[0].text
}
async function play(program){
 if(program.code)return createVM(program.code,variant)
 const {default:init,GameBoy,PadKey}=await import('boytacean')
 await init({module_or_path:fs.readFileSync(new URL('../node_modules/boytacean/boytacean_bg.wasm',import.meta.url))})
 const data=new Uint8Array(Buffer.from(program.rom,'base64'))
 const gb=new GameBoy(data[323]&128?2:1)
 gb.load_unsafe(false);gb.load_rom_wa(data).free();gb.boot()
 let held=[]
 return {dispose:()=>gb.free(),step(keys=[]){
   for(const key of held)if(!keys.includes(key))gb.key_lift(PadKey[key])
   for(const key of keys)if(!held.includes(key))gb.key_press(PadKey[key])
   held=keys
   gb.clocks_cycles(gb.speed()?140448:70224)
   const rgb=gb.frame_buffer_eager(),pixels=new Uint8ClampedArray(160*144*4)
   for(let i=0,j=0;i<rgb.length;i+=3){pixels[j++]=rgb[i];pixels[j++]=rgb[i+1];pixels[j++]=rgb[i+2];pixels[j++]=255}
   return {pixels,notes:gb.audio_buffer_eager(true).some(x=>x!==0)?[1]:[]}
 }}
}
async function pack(meta=json('cartridge.json'),file='src/game.ts',out='dist/game.pocket'){
 const program=meta.romFile?{rom:fs.readFileSync(meta.romFile).toString('base64')}:{code:await native(file)}
 const game=await play(program)
 let frame
 try{for(let i=0;i<(program.rom?90:1);i++)frame=game.step()}finally{game.dispose()}
 const cover=meta.coverFile?fs.readFileSync(meta.coverFile):png(frame.pixels)
 const decoded=PNG.sync.read(cover)
 if(decoded.width!==160||decoded.height!==144)throw Error('Cover must be 160 × 144')
 const result=validate({...meta,...program,cover:cover.toString('base64'),format:'pocket-1'})
 const text=JSON.stringify(result)
 if(Buffer.byteLength(text)>limit)throw Error('Cartridge exceeds 460 KB')
 write(out,text)
 if(out==='dist/game.pocket')write('dist/cover.png',cover)
 console.log(result.title,out,Buffer.byteLength(text),'bytes')
 return result
}
async function test(cart){
 const steps=json('tests/play.json'),run=async(input)=>{
   let frame=0,tones=0
   const engine=await play(cart),frames=[]
   try{
    for(const step of steps){
      if(!Number.isInteger(step.frames)||step.frames<1||frame+step.frames>3600||!Array.isArray(step.keys)||step.keys.some(k=>!['Left','Right','Up','Down','A','B','Start','Select'].includes(k)))throw Error('Invalid play trace')
      let result
      for(let i=0;i<step.frames;i++){
        result=engine.step(input?step.keys:[])
        frame++;tones+=result.notes.length
      }
      const digest=hash(result.pixels)
      if(input)write('test-output/'+frame+'.png',png(result.pixels))
      if(input&&step.expect&&digest!==step.expect)throw Error('Unexpected pixels on frame '+frame)
      frames.push({frame,digest})
    }
    return {frames,tones}
   }finally{engine.dispose()}
 }
 const active=await run(true),idle=await run(false)
 const changed=active.frames.some((f,i)=>f.digest!==idle.frames[i].digest)
 save('test-output/report.json',{...active,inputChangedPixels:changed,baseline:idle.frames})
 if(!changed)throw Error('Trace had no visible effect vs idle. Check controls or change tests/play.json.')
 if(new Set(active.frames.map(f=>f.digest)).size<2)throw Error('Screen stayed static')
 console.log('PASS',active.frames.length,'checkpoints,',active.tones,'sound events. Inspect test-output/.')
}
if(cmd==='start'){
 const starter=catalog.find(g=>g.slug===arg)
 if(!starter)throw Error('Choose cloudstep, slipstream or mosslight')
 const source=name=>read('games/'+name+'.ts').replace("'./shared'","'../games/shared'")
 const current=json('cartridge.json')
 if(flag!=='--replace'&&(!catalog.some(g=>JSON.stringify(g)===JSON.stringify(current))||!catalog.some(g=>read('src/game.ts')===source(g.slug))))throw Error('Back up your work first. Explicit replacement needs --replace.')
 save('cartridge.json',starter);write('src/game.ts',source(arg));await pack()
}else if(cmd==='library'){
 for(const item of catalog)await pack(item,'games/'+item.slug+'.ts','dist/'+item.slug+'.pocket')
}else if(cmd==='dev'){
 const page=read('scripts/preview.html')
 const server=http.createServer(async(req,res)=>{
  if(req.headers.host!=='127.0.0.1:'+server.address().port){res.writeHead(403).end();return}
  res.setHeader('Cache-Control','no-store')
  if(req.url==='/'){res.setHeader('Content-Type','text/html');return res.end(page)}
  if(req.url!=='/game.pocket'){res.writeHead(404).end();return}
  try{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(await pack()))}
  catch(e){res.writeHead(422).end(e.message)}
 })
 server.listen(4179,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:4179'))
}else if(cmd==='rom'){
 if(!arg||!/[.]gbc?$/i.test(arg))throw Error('Provide a homebrew .gb or .gbc file')
 await test(await pack({...json('cartridge.json'),romFile:arg}))
}else if(cmd==='test'||cmd==='publish'){
 const cart=await pack();await test(cart)
 if(cmd==='publish'){
   const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
   const repo=git('remote','get-url','origin').replace(/^.*github[.]com[:/]/,'').replace(/[.]git$/,'')
   if(!repoPattern.test(repo))throw Error('Set a public GitHub origin')
   if(git('status','--porcelain','--','dist/game.pocket','src','cartridge.json','games'))throw Error('Commit the game and dist/game.pocket and push to your default branch first.')
   const bytes=fs.readFileSync('dist/game.pocket')
   const remote=await fetch('https://raw.githubusercontent.com/'+repo+'/HEAD/dist/game.pocket')
   if(!remote.ok||!bytes.equals(Buffer.from(await remote.arrayBuffer())))throw Error('Push the tested dist/game.pocket to your public default branch.')
   console.log('Review this build and confirm publication on Clay:',site+'?import='+repo)
 }
}else if(cmd==='build')await pack()
else throw Error('Unknown command')
