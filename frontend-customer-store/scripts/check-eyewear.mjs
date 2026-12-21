import fs from "node:fs";
const dir="src/assets/hero/studio";
for(const f of fs.readdirSync(dir)){
 const b=fs.readFileSync(dir+"/"+f);let p=13+768, count=0;
 while(p<b.length && b[p]!==0x3b){
  if(b[p]===0x21){p+=2;while(b[p])p+=1+b[p];p++;continue;}
  if(b[p++]!==0x2c)throw Error("block "+p);
  p+=9;const min=b[p++];let chunks=[];while(b[p]){let n=b[p++];chunks.push(b.subarray(p,p+n));p+=n;}p++;
  const data=Buffer.concat(chunks);let bit=0,size=min+1,next=(1<<min)+2,prev=-1,len=0,table=[];
  const clear=1<<min,end=clear+1;
  while(bit+size<=data.length*8){
   let code=0;for(let k=0;k<size;k++,bit++)code|=((data[bit>>3]>>(bit&7))&1)<<k;
   if(code===clear){size=min+1;next=clear+2;prev=-1;table=[];continue;}
   if(code===end)break;
   let n=code<clear?1:code===next&&prev>=0?table[prev]+1:table[code];
   if(!n)throw Error(f+" bad code "+code+" at frame "+count);
   table[code]=n;len+=n;
   if(prev>=0){table[next++]=table[prev]+1;if(next===(1<<size)&&size<12)size++;}
   prev=code;
  }
  if(len!==560*340)throw Error(f+" length "+len);
  count++;
 }
 console.log(f,count,"decoded frames");
}
