'use strict';
/* The single permitted archive is shipped with the site. Reject any other byte
   sequence before decompression. No API access, uploads or personal files. */
const dataUrl = new URL('revision-proof.zip',self.location.href);
function zipEntries(buf) {
 const d=new DataView(buf), files=new Map(), decoder=new TextDecoder('utf-8',{fatal:true});
 const u16=p=>d.getUint16(p,true),u32=p=>d.getUint32(p,true);
 let p=0;
 while(p+30<d.byteLength && u32(p)===0x04034b50){
  const off=p+30+u16(p+26)+u16(p+28),size=u32(p+18), bytes=u32(p+22);
  if(u16(p+8)!==8 || u16(p+6)&9 || !size || off+size>d.byteLength || bytes>2400000 || files.size>7) throw Error('archive');
  files.set(decoder.decode(new Uint8Array(buf,p+30,u16(p+26))),new Uint8Array(buf,off,size));
  p=off+size;
 }
 if(files.size!==8)throw Error('pairs');
 return files;
}
async function decode(f,w,h,ctx) {
 const raw = new Blob([f]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
 const png=await new Response(raw,{headers:{'Content-Type':'image/png'}}).blob();
 const im=await createImageBitmap(png,{colorSpaceConversion:'none'});
 try{
  if(im.width!==w || im.height!==h) throw Error('size');
  ctx.drawImage(im,0,0);
  return new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer);
 }finally{im.close()}
}
async function measure(pair,files) {
 const {w,h,file}=pair,canvas=new OffscreenCanvas(w,h);
 const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false});
 if(!ctx)throw Error('unsupported');
 const a=await decode(files.get('v1/'+file),w,h,ctx);
 const b=await decode(files.get('v2/'+file),w,h,ctx);
 let n=0, x0=w, y0=h, x1=-1, y1=-1;
 for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
  n++;
  const x=i%w,y=(i/w)|0;
  if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
 }
 canvas.width=canvas.height=1;
 return {id:pair.id,n,bbox:n?[x0,y0,x1,y1]:[]};
}
self.onmessage=async({data})=>{
 try{
  if(!self.OffscreenCanvas || !self.DecompressionStream || !self.createImageBitmap || !self.crypto?.subtle)throw Error('unsupported');
  try{new DecompressionStream('deflate-raw')}catch{throw Error('unsupported')}
  self.postMessage({step:'load'});
  const res=await fetch(dataUrl,{credentials:'omit',redirect:'error'});
  if(!res.ok)throw Error('network');
  const buf=await res.arrayBuffer();
  if(buf.byteLength!==data.size)throw Error('changed');
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf))).map(n=>n.toString(16).padStart(2,'0')).join('');
  if(hash!==data.sha)throw Error('changed');
  const entries=zipEntries(buf),out=[];
  for(const pair of data.pairs){
   self.postMessage({step:'read',n:out.length+1});
   out.push(await measure(pair,entries));
  }
  self.postMessage({step:'done',out});
 }catch(err){self.postMessage({step:'failed',reason:err.message})}
};
