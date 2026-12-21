import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "src/assets/hero/studio");
fs.mkdirSync(output, { recursive: true });
const W = 560, H = 340, SS = 1.5, rw = Math.round(W * SS), rh = Math.round(H * SS);
const styles = [
  { name: "Browline", shape: "brow", metal: [191,151,82], rim: [49,32,25], lens: [112,146,155], thickness: .092 },
  { name: "Aviator", shape: "aviator", metal: [207,172,103], rim: [207,172,103], lens: [69,99,83], thickness: .047 },
  { name: "Cat Eye", shape: "cat", metal: [192,148,92], rim: [106,36,49], lens: [135,105,104], thickness: .095 },
  { name: "Midnight", shape: "square", metal: [111,123,137], rim: [27,31,40], lens: [48,65,82], thickness: .10 },
  { name: "Champagne", shape: "round", metal: [207,168,108], rim: [181,130,77], lens: [158,157,140], thickness: .065 },
];
const add = (a,b) => a.map((v,i)=>v+b[i]);
const sub = (a,b) => a.map((v,i)=>v-b[i]);
const mul = (a,s) => a.map(v=>v*s);
const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
const norm = a => mul(a,1/(Math.sqrt(dot(a,a))||1));
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const light = norm([-.5,.85,1]);
const highlight = norm([-.35,.65,1]);
function geometry(style) {
  const tris = [];
  const tri = (a,b,c,col,gloss=1) => tris.push([a,b,c,col,gloss]);
  function tube(points,r,col,closed=false) {
    const rings = points.map((p,i) => {
      const prev = points[closed?(i+points.length-1)%points.length:Math.max(0,i-1)];
      const next = points[closed?(i+1)%points.length:Math.min(points.length-1,i+1)];
      const t=norm(sub(next,prev));
      const ref=Math.abs(t[2])>.9?[0,1,0]:[0,0,1];
      const u=norm(cross(t,ref)), v=norm(cross(t,u));
      return Array.from({length:10},(_,j)=>add(p,add(mul(u,r*Math.cos(j*Math.PI/5)),mul(v,r*Math.sin(j*Math.PI/5)))));
    });
    for(let i=0;i<(closed?rings.length:rings.length-1);i++) for(let j=0;j<10;j++){
      const a=rings[i][j],b=rings[i][(j+1)%10],c=rings[(i+1)%rings.length][(j+1)%10],d=rings[(i+1)%rings.length][j];
      tri(a,b,c,col);tri(a,c,d,col);
    }
  }
  for(const side of [-1,1]) {
    const center=side*1.04;
    const outline = Array.from({length:72},(_,i)=>{
      const t=i*Math.PI*2/72, co=Math.cos(t), si=Math.sin(t);
      let x,y;
      if(style.shape==="round"){x=.83*co;y=.77*si;}
      else if(style.shape==="aviator"){x=.83*co*(1+.13*si);y=.76*si-.12*(1-si*si);}
      else if(style.shape==="cat"){x=.84*Math.sign(co)*Math.pow(Math.abs(co),.72);y=.63*Math.sign(si)*Math.pow(Math.abs(si),.8)+.27*side*co;}
      else {x=.84*Math.sign(co)*Math.pow(Math.abs(co),.53);y=.65*Math.sign(si)*Math.pow(Math.abs(si),.62)+ (style.shape==="brow"?.05*side*co:0);}
      return [center+x,y,.14-.08*Math.pow(center+x,2)];
    });
    tube(outline,style.thickness,style.rim,true);
    if(style.shape==="brow"){
      const upper=outline.filter(p=>p[1]>.18);
      // Continuous upper brow follows the upper arc in angular order.
      tube(upper,.12,style.rim);
    }
    // Curved, softly reflective lenses.
    const mid=[center,0,.22-.08*center*center];
    let previous=Array(72).fill(mid);
    for(let k=1;k<=8;k++){
      const f=k/8;
      const ring=outline.map(p=>[center+(p[0]-center)*f,p[1]*f,mid[2]+(p[2]-mid[2])*f*f]);
      for(let j=0;j<72;j++){
        const n=(j+1)%72;
        tri(previous[j],ring[j],ring[n],style.lens,2);
        tri(previous[j],ring[n],previous[n],style.lens,2);
      }
      previous=ring;
    }
    const outer=side*1.88;
    tube([[outer,.25,-.13],[side*2.03,.25,-.19],[side*2.08,.22,-.42],[side*2.03,.18,-1.15],[side*1.93,.08,-1.85],[side*1.83,-.22,-2.18]],.063,style.metal);
    tube([[side*1.93,.08,-1.85],[side*1.83,-.22,-2.18],[side*1.76,-.33,-2.25]],.09,style.rim);
    tube([[side*.23,.16,.14],[side*.22,.25,.15],[side*.28,.29,.13]],.037,style.metal);
  }
  tube(Array.from({length:15},(_,i)=>{let t=i/14;return [-.25+.5*t,.22+.14*Math.sin(t*Math.PI),.15];}),.06,style.metal);
  return tris;
}
function makePalette(style) {
  const colors = [[0,0,0]];
  for (const base of [style.metal, style.rim, style.lens]) {
    for (let i=0;i<84;i++) {
      const t=i/83;
      colors.push(base.map(v=>Math.round(Math.min(255, v*(.35+ .85*t)+Math.pow(t,5)*105))));
    }
  }
  while(colors.length<256) colors.push([255,255,255]);
  const cache=new Map();
  function nearest(r,g,b) {
    const key=(Math.round(r/4)<<12)|(Math.round(g/4)<<6)|Math.round(b/4);
    if(cache.has(key)) return cache.get(key);
    let best=1,dist=Infinity;
    for(let i=1;i<colors.length;i++){
      const c=colors[i],d=(r-c[0])**2+(g-c[1])**2+(b-c[2])**2;
      if(d<dist){dist=d;best=i;}
    }
    cache.set(key,best);return best;
  }
  return { colors, nearest };
}
function render(tris, angle, palette) {
  const depth=new Float32Array(rw*rh).fill(-Infinity);
  const rgba=new Uint8Array(rw*rh*4);
  const ca=Math.cos(angle),sa=Math.sin(angle), cx=Math.cos(.12),sx=Math.sin(.12);
  function rotate(p) {
    let x=p[0]*ca+p[2]*sa,z=-p[0]*sa+p[2]*ca,y=p[1];
    return [x,y*cx-z*sx,y*sx+z*cx];
  }
  function project(p) {
    const f=7/(7-p[2]);
    return [rw/2+p[0]*f*rw/5.65,rh*.49-p[1]*f*rw/5.65,p[2]];
  }
  for(const [a,b,c,col,gloss] of tris) {
    const r=[a,b,c].map(rotate);
    const normal=norm(cross(sub(r[1],r[0]),sub(r[2],r[0])));
    const facing=normal[2]<0?mul(normal,-1):normal;
    const diffuse=Math.max(0,dot(facing,light));
    const spec=Math.pow(Math.max(0,dot(facing,highlight)),gloss===2?45:24)*(gloss===2?75:125);
    const rim=Math.pow(1-Math.abs(facing[2]),3)*32;
    const shade=col.map(v=>Math.min(255,Math.max(0,v*(.44+.64*diffuse)+spec+rim)));
    const [p,q,s]=r.map(project);
    const den=(q[1]-s[1])*(p[0]-s[0])+(s[0]-q[0])*(p[1]-s[1]);
    if(Math.abs(den)<1e-6) continue;
    const xmin=Math.max(0,Math.floor(Math.min(p[0],q[0],s[0]))),xmax=Math.min(rw-1,Math.ceil(Math.max(p[0],q[0],s[0])));
    const ymin=Math.max(0,Math.floor(Math.min(p[1],q[1],s[1]))),ymax=Math.min(rh-1,Math.ceil(Math.max(p[1],q[1],s[1])));
    for(let y=ymin;y<=ymax;y++) for(let x=xmin;x<=xmax;x++){
      const u=((q[1]-s[1])*(x+.5-s[0])+(s[0]-q[0])*(y+.5-s[1]))/den;
      const v=((s[1]-p[1])*(x+.5-s[0])+(p[0]-s[0])*(y+.5-s[1]))/den;
      const w=1-u-v;
      if(u<0||v<0||w<0) continue;
      const z=u*p[2]+v*q[2]+w*s[2],i=y*rw+x;
      if(z>depth[i]) {depth[i]=z;rgba.set([...shade,255],i*4);}
    }
  }
  const indices=new Uint8Array(W*H);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    let r=0,g=0,b=0,n=0,total=0;
    const x0=Math.floor(x*SS),x1=Math.floor((x+1)*SS),y0=Math.floor(y*SS),y1=Math.floor((y+1)*SS);
    for(let yy=y0;yy<y1;yy++) for(let xx=x0;xx<x1;xx++){
      const k=(yy*rw+xx)*4;total++;
      if(rgba[k+3]) {r+=rgba[k];g+=rgba[k+1];b+=rgba[k+2];n++;}
    }
    if(n===0 || n/total<.5) continue;
    indices[y*W+x]=palette.nearest(r/n,g/n,b/n);
  }
  return indices;
}
// GIF89a with a shared color palette and LZW compression.
function encodeGif(frames, colors) {
  const parts=[Buffer.from("GIF89a")];
  const word=n=>Buffer.from([n&255,n>>8&255]);
  parts.push(word(W),word(H),Buffer.from([0xf7,0,0]));
  const palette=Buffer.alloc(768);
  colors.forEach((c,i)=>{palette[i*3]=c[0];palette[i*3+1]=c[1];palette[i*3+2]=c[2];});
  parts.push(palette,Buffer.from([0x21,0xff,0x0b]),Buffer.from("NETSCAPE2.0"),Buffer.from([3,1,0,0,0]));
  function lzw(data) {
    const bytes=[];let bits=0,acc=0,size=9,next=258,dict=new Map();
    function emit(code){acc|=code<<bits;bits+=size;while(bits>=8){bytes.push(acc&255);acc>>>=8;bits-=8;}}
    emit(256);
    let prefix=data[0];
    for(let i=1;i<data.length;i++){
      const c=data[i],key=prefix*256+c;
      if(dict.has(key)){prefix=dict.get(key);continue;}
      emit(prefix);
      if(next<4096){
        dict.set(key,next++);
        if(next>(1<<size) && size<12) size++;
      } else {emit(256);dict=new Map();size=9;next=258;}
      prefix=c;
    }
    emit(prefix);emit(257);if(bits) bytes.push(acc&255);
    return Buffer.from(bytes);
  }
  for(const frame of frames){
    parts.push(Buffer.from([0x21,0xf9,4,0x09,4,0,0,0,0x2c]),word(0),word(0),word(W),word(H),Buffer.from([0,8]));
    const compressed=lzw(frame);
    for(let i=0;i<compressed.length;i+=255){const block=compressed.subarray(i,i+255);parts.push(Buffer.from([block.length]),block);}
    parts.push(Buffer.from([0]));
  }
  parts.push(Buffer.from([0x3b]));return Buffer.concat(parts);
}
for(const style of styles){
  const mesh=geometry(style);
  const palette=makePalette(style);
  const frames=Array.from({length:72},(_,i)=>render(mesh, .16+i*Math.PI*2/72, palette));
  fs.writeFileSync(path.join(output,style.name+".gif"),encodeGif(frames, palette.colors));
  console.log("Rendered",style.name);
}
