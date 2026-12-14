import fs from 'node:fs';
// Fast top-10: single pass over buffer, Map counts, partial sort
function solve(buf){
  const counts=new Map();let start=-1;
  for(let i=0;i<=buf.length;i++){
    const c=i<buf.length?buf[i]:32;
    if(c>32){if(start<0)start=i;}
    else if(start>=0){
      const w=buf.toString('ascii',start,i);
      counts.set(w,(counts.get(w)||0)+1);start=-1;
    }
  }
  const arr=[...counts.entries()].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));
  return arr.slice(0,10).map(([w,n])=>w+' '+n).join('\n')+(arr.length?'\n':'');
}
const ins=fs.existsSync('/input')?fs.readdirSync('/input').filter(f=>f.endsWith('.in')).sort():[];
if(ins.length){
  fs.mkdirSync('/output',{recursive:true});
  for(const f of ins)fs.writeFileSync('/output/'+f.slice(0,-3)+'.out',solve(fs.readFileSync('/input/'+f)));
}else{
  process.stdout.write(solve(fs.readFileSync(0)));
}
