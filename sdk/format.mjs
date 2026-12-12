export const limit=460000
export const slugPattern=/^[a-z0-9][a-z0-9-]{0,37}$/
export const repoPattern=/^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,99}$/
export function validate(data){
 if(!data||data.format!=='pocket-1')throw Error('Choose a Pocket v1 cartridge.')
 const {slug,title,genre,color,controls,cover,code,rom,parent}=data
 const label=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[\x00-\x1f]/.test(s)
 if(!label(slug,38)||!slugPattern.test(slug)||!label(title,42)||!label(genre,22)||!label(controls,220)||!label(color,7)||!/^#[0-9a-f]{6}$/i.test(color))throw Error('Check cartridge title, slug, controls, genre and color.')
 if(parent&&(!label(parent,140)||!repoPattern.test(parent)))throw Error('Parent must be owner/repo.')
 if(!label(cover,75000)||!/^iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(cover))throw Error('Supply a PNG cover under 55 KB.')
 const bytes=atob(cover.slice(0,32))
 if(bytes.slice(12,24)!=='IHDR\x00\x00\x00\xa0\x00\x00\x00\x90')throw Error('Cover must be 160 × 144.')
 const meta={format:'pocket-1',slug,title,genre,color,controls,cover,parent:parent||''}
 if(typeof code==='string'&&code.length&&code.length<=131072&&!rom)return {...meta,code}
 if(typeof rom==='string'&&rom.length<=349528&&!code&&/^[a-zA-Z0-9+/]+=*$/.test(rom)){
   const buf=atob(rom)
   let sum=0
   for(let i=308;i<=332;i++)sum=(sum-buf.charCodeAt(i)-1)&255
   if(buf.length>=32768&&buf.length===32768*2**buf.charCodeAt(328)&&buf.charCodeAt(333)===sum&&[0,1,2,3,5,6,8,9,15,16,17,18,19,25,26,27,28,29,30].includes(buf.charCodeAt(327)))return {...meta,rom}
 }
 throw Error('Program missing or over budget. Use up to 128K characters of code or a supported homebrew ROM up to 256 KiB.')
}
