import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',Q=e.MAKEFUN_OUTPUT_DIR??'/output';
const X=c=>{throw{e:c}},Y=v=>{throw v},isE=v=>v&&typeof v=='object'&&v.e;
let m,u;
const N=v=>typeof v=='number'?v:v===null?0:isE(v)?Y(v):typeof v=='boolean'?(v?1:0):(m=/^ *([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?) *(%)? *$/.exec(v))?(m[2]?+m[1]/100:+m[1]):X('#VALUE!'),
T=v=>typeof v=='string'?v:v===null?'':isE(v)?Y(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15)),
B=v=>typeof v=='boolean'?v:isE(v)?Y(v):v===null?false:typeof v=='number'?v!==0:(u=v.toUpperCase())=='TRUE'||u=='FALSE'?u=='TRUE':X('#VALUE!'),
R=v=>typeof v=='number'?0:typeof v=='string'?1:2,
O=(a,b)=>{isE(a)&&Y(a);isE(b)&&Y(b);if(a===null&&typeof b=='string')a='';if(b===null&&typeof a=='string')b='';let x=a===null?R(b):R(a),y=b===null?R(a):R(b);if(x!=y)return x<y?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0},
ST=(a,b)=>a!==null&&b!==null&&!isE(a)&&!isE(b)&&R(a)==R(b),
RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(s){
let t=[],x,i=0;RX.lastIndex=0;
while(RX.lastIndex<s.length&&(x=RX.exec(s))){let g=1;while(x[g]===undefined)g++;t.push([g,x[g]])}
const isO=v=>t[i]&&t[i][0]==5&&t[i][1]==v,
BN=(n,ops)=>{let a=n();while(t[i]&&t[i][0]==5&&ops.includes(t[i][1])){let o=t[i++][1];a=['b',o,a,n()]}return a},
cl=s=>[s.charCodeAt(0)-64,+s.slice(1)],
P=()=>{let x=t[i++];if(x[0]<3)return['l',x[0]==1?+x[1]:x[1].slice(1,-1).replaceAll('""','"')];if(x[0]==3){let a=x[1].replaceAll('$','').split(':'),p=cl(a[0]),q=a[1]?cl(a[1]):p;return a[1]?['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]]:['r',p[0],p[1]]}if(x[0]==4){let w=x[1].toUpperCase();if(isO('(')){i++;let a=[];if(!isO(')')){a.push(C());while(isO(',')){i++;a.push(C())}}i++;return['f',w,a]}return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['x',w]}let e=C();return i++,e},
U=()=>isO('-')||isO('+')?['n',t[i++][1],U()]:P(),
Q=()=>{let a=U();while(isO('%')){i++;a=['p',a]}return a},
C=()=>BN(()=>BN(()=>BN(()=>BN(()=>BN(Q,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return C()}
function workbook(text){
const cells=new Map();
for(const line of text.split('\n'))if(line){let[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,rf:ref};if(s[0]=='='){x.f=1;x.ast=parse(s.slice(1))}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;cells.set(r*32+c,x)}
const F=[...cells.values()].filter(x=>x.f),
wk=n=>!Array.isArray(n)?[]:n[0]=='r'?[[n[1],n[2],n[1],n[2]]]:n[0]=='g'?[n[1]]:n.flatMap(wk),
dep=f=>{let g=wk(f.ast);return F.filter(y=>g.some(q=>y.c>=q[0]&&y.c<=q[2]&&y.r>=q[1]&&y.r<=q[3]))},
circ=new Set();
for(const f of F)f.d=dep(f);
for(const f of F){let s=new Set([f]),q=[...f.d],x;while(x=q.pop()){if(x===f){circ.add(f);break}if(!s.has(x)){s.add(x);q.push(...x.d)}}}
const CV=(c,r)=>{let x=cells.get(r*32+c);if(!x)return null;if(!x.f)return x.v;if(circ.has(x))return{e:'#CIRC!'};if(x.v===undefined){try{x.v=ev(x.ast)}catch(e){x.v=e.e?e:{e:'#VALUE!'}}if(x.v==null)x.v=0}return x.v},
Rc=n=>n[0]=='g'?n[1]:n[0]=='r'?[n[1],n[2],n[1],n[2]]:null,
cls=q=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(CV(c,r));return o},
L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){let x=l[k];if(!ST(x,v))continue;let o=O(x,v);if(t==0?o==0:t==1?o<=0:o>=0){if(t==0)return k;f=k}else if(t)break}return f},
lk=(v,q,t,c)=>{let l=c?cls([q[0],q[1],q[0],q[3]]):cls(q),k=L(v,l,t);if(k<0)X('#N/A');return c?CV(q[0]+c-1,q[1]+k):k+1},
nums=a=>{let o=[];for(let n of a){let q=Rc(n);if(q){for(let v of cls(q)){isE(v)&&Y(v);typeof v=='number'&&o.push(v)}}else o.push(N(ev(n)))}return o},
sm=a=>{let x=nums(a);return[x.reduce((s,v)=>s+v,0),x.length]},
ex=(a,h)=>{let x=nums(a);return x.length?x.reduce((m,v)=>h?Math.max(m,v):Math.min(m,v)):0},
J=a=>Math.trunc(N(ev(a))),
fin=x=>Number.isFinite(x)?x:X('#NUM!'),
A2=(a,x,y)=>{if(a.length<x||a.length>y)X('#VALUE!')},
side=(a,l)=>{A2(a,1,2);let t=T(ev(a[0])),n=a.length==2?J(a[1]):1;if(n<0)X('#VALUE!');return l?t.slice(0,n):n==0?'':t.slice(-n)},
part=(a,k)=>{A2(a,1,1);let n=Math.floor(N(ev(a[0])));if(n<61||n>2958465)X('#NUM!');let d=new Date(n*864e5-2209161600000);return k==0?d.getUTCFullYear():k==1?d.getUTCMonth()+1:d.getUTCDate()},
FN={
SUM:a=>fin(sm(a)[0]),
AVERAGE:a=>{let r=sm(a);if(!r[1])X('#DIV/0!');return fin(r[0]/r[1])},
MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(let x of a){let q=Rc(x);if(q){for(let v of cls(q))typeof v=='number'&&n++}else try{let v=ev(x);n+=typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&(N(v),1)?1:0}catch{}}return n},
IF:a=>{A2(a,2,3);return B(ev(a[0]))?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{A2(a,3,4);let v=ev(a[0]);isE(v)&&Y(v);if(v===null)X('#N/A');let q=Rc(a[1]);if(!q)X('#VALUE!');let c=J(a[2]),p=a.length==4?B(ev(a[3])):true;if(c<1)X('#VALUE!');if(c>q[2]-q[0]+1)X('#REF!');return lk(v,q,p?1:0,c)},
INDEX:a=>{A2(a,2,3);let q=Rc(a[0]);if(!q)X('#VALUE!');let r=J(a[1]),c=1;if(a.length==3)c=J(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)X('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)X('#REF!');return CV(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{A2(a,2,3);let v=ev(a[0]);isE(v)&&Y(v);if(v===null)X('#N/A');let q=Rc(a[1]);if(!q)X('#VALUE!');let t=1;if(a.length==3)t=Math.sign(J(a[2]));if(q[1]!=q[3]&&q[0]!=q[2])X('#N/A');return lk(v,q,t)},
CONCAT:a=>{let s='';for(let x of a){let q=Rc(x);for(let v of q?cls(q):[ev(x)])s+=T(v)}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{A2(a,1,1);return T(ev(a[0])).length},
DATE:a=>{A2(a,3,3);let p=[];for(let x of a)p.push(J(x));if(p[0]<1900||p[0]>9999)X('#NUM!');let s=(Date.UTC(p[0],p[1]-1,p[2])+2209161600000)/864e5;if(!(s>=61&&s<=2958465))X('#NUM!');return s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(n){
let k=n[0];
if(k=='l')return n[1];
if(k=='r')return CV(n[1],n[2]);
if(k=='g'||k=='x')X(k=='g'?'#VALUE!':'#NAME?');
if(k=='n')return n[1]=='+'?ev(n[2]):-N(ev(n[2]))||0;
if(k=='p')return N(ev(n[1]))/100;
if(k=='f'){let f=FN[n[1]];if(!f)X('#NAME?');return f(n[2])}
let o=n[1],a=ev(n[2]);
if(o=='&')return T(a)+T(ev(n[3]));
if(o=='='||o=='<>'||o=='<'||o=='>'||o=='<='||o=='>='){let b=ev(n[3]),c=O(a,b);return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
let x=N(a),y=N(ev(n[3]));
if(o!='^')return o=='+'?fin(x+y):o=='-'?fin(x-y):o=='*'?fin(x*y):y==0?X('#DIV/0!'):fin(x/y);
if(x==0&&y==0)X('#NUM!');
if(x==0&&y<0)X('#DIV/0!');
let p=Math.pow(x,y);if(Number.isNaN(p))X('#NUM!');return fin(p)}
return F.map(x=>{let v=CV(x.c,x.r);return x.rf+'\t'+(isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+v)+'\n'}).join('')}
for(const id of fs.readdirSync(I)){let d=Q+'/'+id;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
