(function(root){
'use strict';
const W=14,H=10,DIRS=[[1,0],[0,-1],[-1,0],[0,1]], key=(x,y)=>y*W+x, x=p=>p%W,y=p=>Math.floor(p/W);
function parse(l){return {...l,solid:new Set(l.terrain),hazard:new Set(l.spikes||[])};}
function initial(l){return {body:l.body.slice(),apples:l.apples.slice(),blocks:(l.blocks||[]).slice(),won:false,dead:false};}
function advance(l,s,d){if(s.won||s.dead)return null;const [dx,dy]=DIRS[d],h=s.body[0],nx=x(h)+dx,ny=y(h)+dy;if(nx<0||nx>=W||ny<0||ny>=H)return ny>=H?{...s,dead:true}:null;const p=key(nx,ny),a=s.apples.includes(p),b=s.blocks.slice();if(l.solid.has(p)||s.body.slice(0,a?s.body.length:s.body.length-1).includes(p))return null;let bi=b.indexOf(p);if(bi>=0){let bx=nx+dx,by=ny+dy;if(bx<0||bx>=W||by<0||by>=H)return null;let q=key(bx,by);if(l.solid.has(q)||l.hazard.has(q)||b.includes(q)||s.body.includes(q)||s.apples.includes(q)||q===l.exit)return null;b[bi]=q;}
const n={body:[p,...s.body.slice(0,a?s.body.length:s.body.length-1)],apples:a?s.apples.filter(v=>v!==p):s.apples.slice(),blocks:b,won:false,dead:false};const frames=[{body:n.body.slice(),blocks:n.blocks.slice()}];
function check(){if(n.body.some(v=>l.hazard.has(v)||v>=W*H)){n.dead=true;return true;}if(n.body[0]===l.exit){n.won=true;return true;}return false;}
if(!check())for(let iter=0;iter<H*3;iter++){
 let moved=false;
 // Lower blocks fall first. They rest on platforms, other blocks, or the worm.
 let order=n.blocks.map((v,i)=>i).sort((i,j)=>n.blocks[j]-n.blocks[i]);
 for(const i of order){let v=n.blocks[i];if(v<0)continue;let q=v+W;if(!l.solid.has(q)&&!n.blocks.includes(q)&&!n.body.includes(q)&&!n.apples.includes(q)&&q!==l.exit){n.blocks[i]=q>=W*H?-1:q;moved=true;}}
 n.blocks=n.blocks.filter(v=>v>=0);
 const supported=n.body.some(v=>l.solid.has(v+W)||n.blocks.includes(v+W));
 if(!supported){n.body=n.body.map(v=>v+W);moved=true;}
 if(moved)frames.push({body:n.body.slice(),blocks:n.blocks.slice()});
 if(check()||!moved)break;
 }
 n.frames=frames;return n;
}
function solve(l,limit=30000){let start=initial(l),queue=[{s:start,path:[]}],seen=new Set();let hash=s=>s.body.join(',')+'|'+s.apples.join(',')+'|'+s.blocks.slice().sort((a,b)=>a-b).join(',');seen.add(hash(start));for(let i=0;i<queue.length&&i<limit;i++){let {s,path}=queue[i];for(let d=0;d<4;d++){let n=advance(l,s,d);if(!n||n.dead)continue;let path2=path.concat(d);if(n.won)return {path:path2,apples:start.apples.length-n.apples.length,blocks:n.blocks.join(',')!==start.blocks.join(',')};let k=hash(n);if(!seen.has(k)){seen.add(k);queue.push({s:n,path:path2});}}}return null;}
const api={W,H,DIRS,key,x,y,parse,initial,advance,solve};if(typeof module!=='undefined')module.exports=api;else root.WormEngine=api;
})(typeof window!=='undefined'?window:globalThis);
