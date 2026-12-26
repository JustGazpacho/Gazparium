window.marineRegister=()=>{
const S=Math.sin,C=Math.cos;let g,T=0,M=null;
const lg=(h,...c)=>{const r=g.createLinearGradient(0,-h,0,h);c.forEach((v,i)=>r.addColorStop(i/(c.length-1),v));return r};
const line=()=>{g.strokeStyle='rgba(0,0,0,.24)';g.lineWidth=.6;g.stroke()};
function ov(x,y,a,b,f,r=0,o=1){g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill();if(o)line()}
function shape(d,f,al=1){const p=new Path2D(d);g.globalAlpha=al;g.fillStyle=f;g.fill(p);g.globalAlpha=1;g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.5;g.stroke(p)}
function st(d,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d))}
function taper(a,b,c,d,w0,w1,col){const at=(t,i)=>(1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i];g.strokeStyle=col;g.lineCap='round';for(let k=0;k<14;k++){g.lineWidth=w0+(w1-w0)*k/14;g.beginPath();g.moveTo(at(k/14,0),at(k/14,1));g.lineTo(at((k+1)/14,0),at((k+1)/14,1));g.stroke()}}
function lume(x,y,r,c){ov(x,y,r,r,c,0,0)}
const eye=(x,y,r=2.4,ring='#e8eef2')=>fishEye(g,x,y,r,ring);
function fish(o){
 const{L=38,hT=9,hB=8,tail=[9,10,.6],back,body,belly,fin}=o,w=S(T*5)*1.8;
 g.fillStyle=o.tc||fin;g.globalAlpha=.8;fishTail(g,-L/2,w,...tail);g.globalAlpha=1;
 for(let i=-2;i<3;i++)st(`M${-L/2} 0L${-L/2-tail[1]*.8} ${i*tail[0]*.35+w}`,'rgba(0,0,0,.18)',.4);
 o.under&&o.under(w);
 fishFins(g,hT,hB,w,fin);
 fishBody(g,L,hT,hB);g.fillStyle=lg(hT,back,body,belly);g.fill();
 g.save();fishBody(g,L,hT,hB);g.clip();o.pat&&o.pat();
 ov(2,-hT*.55,L*.3,hT*.16,'rgba(255,255,255,.22)',0,0);
 st(`M${L*.17} ${-hT*.6}q-4 ${hT*.6} 0 ${hT*1.2}`,'rgba(0,0,0,.2)',.6);g.restore();
 fishBody(g,L,hT,hB);line();
 shape(`M4 1Q${-4+w} 2 ${-3+w} 8Q2 7 5 3Z`,fin,.7);
 eye(L*.32,-hT*.18,o.er||2.5,o.ring);o.over&&o.over(w)}
const bar=(x,w,c,edge)=>{const d=`M${x} -30q${w} 30 0 60h${w}q${w} -30 0 -60Z`;g.fillStyle=c;g.fill(new Path2D(d));if(edge)st(d,edge,.9)};
const dot=(x,y,r,c)=>ov(x,y,r,r,c,0,0);
function spina(x,y,a,l,w){const c=C(a),s=S(a);g.fillStyle='#fff1c8';g.beginPath();g.moveTo(x-s*w,y+c*w);g.quadraticCurveTo(x+c*l*.5-s*w*.4,y+s*l*.5+c*w*.4,x+c*l,y+s*l);g.lineTo(x+s*w,y-c*w);g.closePath();g.fill();g.strokeStyle='#8a6a34';g.lineWidth=.3;g.stroke();dot(x,y,w*.5,'#8a6a34')}
function pelle(body,h,macchie){
 g.fillStyle=lg(h,'#8c6c2c','#d8a846','#f4d684');g.fill(body);g.save();g.clip(body);
 for(const[x,y,r]of macchie){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(58,34,8,.95)');q.addColorStop(.65,'rgba(74,46,12,.8)');q.addColorStop(1,'rgba(74,46,12,0)');dot(x,y,r,q)}
 ov(3,h*.95,30,h*.62,'#fffaea',0,0);
 for(let i=0;i<46;i++)dot(-22+i*29%45,-h+i*17%(h*1.35),.35+i%3*.2,'#2e1c06');
 ov(4,-h*.7,10,h*.13,'rgba(255,255,255,.35)',-.1,0);g.restore();g.strokeStyle='rgba(70,40,5,.45)';g.lineWidth=.6;g.stroke(body)}
function pinna(x,y,f){shape(`M${x} ${y}Q${x-10+f} ${y-6} ${x-11+f} ${y+2}Q${x-9+f} ${y+8} ${x} ${y+4}Z`,'#ffd870',.75);for(let i=0;i<4;i++)st(`M${x} ${y+2}L${x-9+f} ${y-3+i*3}`,'rgba(130,85,10,.55)',.35)}
function coda(x,w,k){g.save();g.translate(x,0);g.scale(k,k);shape(`M1 -2Q-6 ${-3+w*.4} -11 ${-7+w}Q-14 ${w} -11 ${7+w}Q-6 ${3+w*.4} 1 2Z`,'#e2aa3c',.9);for(let i=-2;i<3;i++)st(`M0 0L-11 ${i*2.8+w}`,'rgba(110,70,10,.5)',.35);g.restore()}
function riposo(){
 const w=S(T*4)*2,f=S(T*9)*1.6;
 coda(-21,w,1);shape(`M-15 -7Q${-20+w*.3} -17 -10 -15Q-6 -12 -6 -9Z`,'#e2aa3c',.9);shape(`M-15 6Q${-20+w*.3} 15 -10 13Q-6 11 -6 8Z`,'#e2aa3c',.9);
 pelle(new Path2D('M23 2C24 -8 17 -13 6 -12C-6 -11 -13 -5 -22 -2.5L-22 2.5C-13 5 -6 12 5 12C17 12 22 9 23 2Z'),12,[[-9,-6,6],[2,-10,6.5],[-17,-1,4],[1,0,4]]);
 for(let r=0;r<4;r++)for(let i=0;i<6;i++){const x=7-i*5-(r%2)*2.5,y=-8+r*4.6;if(x>5&&r<2)continue;if(x<-12&&(r<1||r>2))continue;st(`M${x} ${y}q-2 -.7 -4.6 .2`,'rgba(255,242,205,.85)',.65);dot(x,y,.55,'#6a4a1c')}
 eye(14,-4.5,2.8,'#d9a840');
 st('M19.5 4.2L23 3.8','#5a3410',.6);ov(22.6,3.2,1.5,1.8,'#e89070',.3);
 pinna(5,1,f)}
function agitato(k){
 const R=20,f=S(T*28)*3,body=new Path2D(`M${R} 0A${R} ${R} 0 1 1 ${-R} 0A${R} ${R} 0 1 1 ${R} 0Z`);
 coda(-R+1,S(T*16)*1.5,.7);
 for(let i=0;i<30;i++){const a=i*TAU/30+.1;spina(C(a)*(R-.8),S(a)*(R-.8),a,(i%2?8:10.5)*k,1.3)}
 pelle(body,R,[[-11,-11,8],[3,-17,8],[-19,1,6],[-6,-2,5]]);
 for(let i=1;i<40;i++){const r=Math.sqrt(i/40)*R*.9,a=i*2.4,x=C(a)*r,y=S(a)*r;if(x>-1&&x<19&&y>-12&&y<13)continue;spina(x,y,a,(1.5+r*.2)*k,.9)}
 eye(10,-5,3.2,'#d9a840');
 ov(17.500,6,2.400,3,'#e89070');ov(17.800,6.200,1.100,1.700,'#5a1610',0,0);
 pinna(1,3,f)}
function puffer(p){
 g.save();if(p<.3){const s=1+p*.6;g.scale(s,s*(1+p*.5));riposo()}else{const q=Math.min(1,(p-.3)/.7),s=.74+.26*q+S(q*Math.PI)*.1;g.translate(q>.9?S(T*40)*.35:0,0);g.scale(s,s);agitato(q)}g.restore()}
const ease=v=>v*v*(3-2*v);
const ph=()=>M??T*4;
const gait=(i,a=2)=>S(ph()+i*2.1)*a;
function arto(p,w,c,c2){for(let i=0;i<p.length-1;i++){g.strokeStyle=i===p.length-2&&c2?c2:c;g.lineWidth=w*(1-i*.28);g.lineCap='round';g.beginPath();g.moveTo(...p[i]);g.lineTo(...p[i+1]);g.stroke()}}
const rg=(x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q};
const grana=(n,x,y,w,h,r,c)=>{const f=v=>{const q=S(v)*43758.5;return q-Math.floor(q)};for(let i=1;i<=n;i++)dot(x+f(i*12.9)*w,y+f(i*78.2)*h,r*(.5+f(i*3.7)*.8),c)};
function murena(){const N=44,P=[];for(let i=0;i<=N;i++){const u=i/N,q=1-u;P.push([-48+u*76,S(u*10+T*4)*(1.5+q*7)-u*u*u*14+4,.4+Math.min(1,u*2.2)*3.3])}
 const up=P.map(([x,y,r])=>`${x} ${y-r}`),dn=P.map(([x,y,r])=>`${x} ${y+r}`).reverse(),fin=P.map(([x,y,r])=>`${x} ${y-r-.6-r*.55}`).reverse();
 shape('M'+up.join('L')+'L'+fin.join('L')+'Z','#e8c428',.95);
 shape('M'+up.join('L')+'L'+dn.join('L')+'Z',lg(20,'#062a72','#0e55c4','#3a8ae0'));
 const[x,y]=P[N];shape(`M${x-3} ${y-3.7}Q${x+5} ${y-5.500} ${x+13} ${y-2.500}L${x+4} ${y-.5}L${x+11} ${y+2.500}Q${x+3} ${y+5} ${x-3} ${y+3.7}Z`,'#0e55c4');
 st(`M${x+1} ${y-4.4}Q${x+7} ${y-4.500} ${x+13} ${y-2.500}L${x+4} ${y-.5}L${x+11} ${y+2.500}`,'#f0cc30',1);
 st(`M${x+12} ${y-3}q1 -3 3.500 -2.500`,'#f0cc30',1);eye(x+4,y-2.800,1.3,'#e8d040')}
function medusa(){const p=Math.pow(S(T*2.2)*.5+.5,2),w=17-p*3,h=15+p*3;
 for(let i=0;i<8;i++){const x=(i-3.5)*w/4;taper([x,1],[x*1.2+S(T*1.5+i)*4,13],[x*.6-S(T*1.5+i*2)*5,25],[x+S(T+i)*3,40],.55,.2,'rgba(235,170,205,.75)')}
 for(let i=0;i<4;i++){const x=(i-1.5)*3.500,s=S(T*1.8+i)*3;taper([x,-1],[x*2+s,9],[x-s,17],[x*2.200+s,27],3.4,.4,'rgba(214,130,180,.55)')}
 shape(`M${-w} 1C${-w} ${-h*1.35} ${w} ${-h*1.35} ${w} 1Q${w*.6} 4 ${w*.3} 1Q0 5 ${-w*.3} 1Q${-w*.6} 4 ${-w} 1Z`,rg(0,-h*.6,w*1.3,'rgba(255,190,230,.75)','rgba(180,110,180,.5)','rgba(150,100,190,.3)'));
 for(const x of[-.35,.05,.4])ov(x*w,-h*.45,2.400,4,'rgba(150,60,120,.55)',x,0);
 for(const d of look(J?semeDi(J):1).dots)dot(-d.u*w*.9,1-d.v*h*.9,d.r*.35,'rgba(120,50,100,.55)');st(`M${-w*.7} ${-h*.35}Q${-w*.55} ${-h*.9} 2 ${-h*.95}`,'rgba(255,255,255,.55)',1)}
function polpo(){const br=1+S(T*1.6)*.04;
 const A=[[-10,-2,-27,1,-31,15,1],[-6,13,-16,25,-27,20,1],[2,14,-5,22,2,23,1],[13,4,17,22,30,19,1],
  [-13,6,-19,20,-35,20,0],[-4,11,-6,21,-15,23,0],[7,11,12,25,19,21,0],[15,-2,29,9,28,17,0]];
 A.forEach(([x1,y1,x2,y2,x3,y3,back],i)=>{const k=gait(i,2.5),p=[[(i%4-1.5)*3,1],[x1,y1+k],[x2+k,y2],[x3+k,y3-Math.abs(k)*.6]];
  taper(...p,back?6:7,.6,back?'#7a3a26':'#a85a38');
  if(!back)for(let j=1;j<9;j++){const t=j/10,q=n=>(1-t)**3*p[0][n]+3*(1-t)**2*t*p[1][n]+3*(1-t)*t*t*p[2][n]+t**3*p[3][n];dot(q(0),q(1)+2.2-t*1.7,1.05-t*.7,'#ecc8ac')}});
 const m=`M-6 5C-12 0 -14 -7 -20 -14C${-27*br} -26 ${-12*br} -31 -3 -23C3 -17 7 -14 10 -9Q15 -1 7 5Q1 8 -6 5Z`;shape(m,rg(-10,-19,28,'#d08a5c','#a85634','#6e2e1c'));
 g.save();g.clip(new Path2D(m));grana(70,-24,-29,36,34,1.4,'rgba(80,30,15,.45)');grana(40,-22,-27,33,30,.6,'rgba(250,220,190,.7)');g.restore();
 ov(5,-8,4.200,4,'#b8683f');ov(5.500,-8.400,2.600,2.200,'#d8b050');st('M3.500 -8.400h4','#140a04',1.1);st('M1 -11.500q4 -3 8 0','#7a3a22',1.4)}
function seppia(){const onda=(s)=>{let d=`M-28 ${s*3}`;for(let i=0;i<=20;i++){const u=i/20;d+=`L${-28+u*42} ${s*(3+Math.sin(u*3.14)*11+S(u*14+T*5)*1.5)}`}return d+'L14 0Z'};
 for(const s of[-1,1])shape(onda(s),'rgba(190,225,210,.65)');
 for(let i=0;i<5;i++){const y=(i-2)*2.600;taper([19,y],[27,y+1],[30,y*1.6+4+S(T*2+i)],[34+(i%2)*3,y*2+9],4,.7,i%2?'#8a6a48':'#b09068')}
 const m='M-29 0C-22 -13 2 -14 15 -9C20 -6 20 7 14 9C0 14 -22 11 -29 0Z';shape(m,lg(13,'#4a3424','#90704c','#e8dcc4'));
 g.save();g.clip(new Path2D(m));for(let i=0;i<8;i++){const x=-25+i*5.500;st(`M${x} -14q${4+S(T*2+i)} 6 -1 11q-2 3 1 6`,'rgba(245,232,205,.75)',1.5)}grana(60,-28,-13,46,20,.7,'rgba(40,22,10,.55)');g.restore();
 ov(19,-1,6.500,7,lg(9,'#6a4c30','#b8986c'));ov(20,-3,3.200,3,'#d8d0a8');st('M18 -3.500q1 2.500 2 0q1 2.500 2 0','#100a06',.9)}
function nudi(){const w=S(T*1.5+ph())*.8;
 for(let i=0;i<7;i++){const a=-2.700+i*.36,x=-17+C(a)*2,h=9+S(i)*2;taper([-17,0],[x,-4],[x+C(a)*4,-h+2],[x+C(a)*7+S(T*2+i),-h-1],2.600,.7,'#e8761c')}
 shape(`M-32 10C-24 7 -22 -1 -6 -1C8 -2 22 -3 28 2Q33 8 27 11C10 ${13+w} -16 ${13-w} -32 10Z`,lg(12,'#3a2a9a','#2a1c80','#15104a'));
 st(`M-30 10.500Q-18 ${12+w} -5 10.500T26 10.500`,'#e8b020',1.4);st('M-22 5Q-4 1 24 3','#6aa8e0',.7);grana(34,-22,1,47,8,.8,'#e8c030');
 for(const x of[19,24]){taper([x,0],[x,-4],[x+1,-6],[x+2.500,-10],2.800,1.4,'#d84818');for(let k=0;k<5;k++)st(`M${x-1.2+k*.45} ${-2-k*1.6}l2.600 .7`,'#ffb060',.45)}}
function paguro(){
 for(let i=0;i<3;i++){const x=6+i*4,k=gait(i);arto([[x-2,6],[x+6+k*.5,1],[x+10+k,10],[x+11+k,18]],3.4,i%2?'#b84820':'#d86028','#4a2010')}
 const sh='M-27 8C-28 1 -24 -4 -20 -5C-20 -12 -13 -15 -9 -13C-6 -20 8 -19 11 -8C15 0 12 14 0 16C-10 18 -23 15 -27 8Z';shape(sh,rg(-3,-8,30,'#e8d8b0','#b89464','#6a4c2c'));
 g.save();g.clip(new Path2D(sh));for(const d of['M-19 -5Q-13 3 -17 14','M-9 -13Q2 0 -8 17','M-26 1q5 3 3 11'])st(d,'rgba(80,50,25,.65)',1.1);for(let i=0;i<9;i++)st(`M${-22+i*4} -18q7 15 -2 36`,'rgba(100,65,35,.25)',.7);grana(55,-26,-17,38,32,.8,'rgba(90,55,25,.45)');g.restore();
 ov(8,6,6,9,'#3a2414',-.3);ov(13,6,7,5.500,lg(12,'#e87838','#b84018'),.2);
 for(const x of[14,19]){st(`M${x-2} 3L${x+1} -5`,'#c85020',1.6);ov(x+1,-6,1.6,1.9,'#181008')}
 shape('M16 9Q25 5 29 10L24 11 28 13Q22 17 16 13Z',lg(16,'#d85824','#f09050'));grana(14,17,8,9,6,.6,'#ffe0c0');
 st('M19 1Q28 -14 40 -10M17 1Q20 -16 33 -20','#e89060',.6)}
function pulitore(){
 for(let i=0;i<5;i++){const x=-6+i*4.500,k=gait(i,1.5);arto([[x,0],[x-2+k,6],[x+1+k,11]],1.3,'#e0a860','#f4e0c0')}
 for(let i=0;i<4;i++)st(`M${-20+i*4} ${1-i*.6}q-2 4 ${-1+S(T*9+i)} 6`,'rgba(230,180,110,.8)',1);
 shape('M-25 9L-32 5 -31 14Z','#b81818');st('M-31 8l-1 -.5M-30 12l-1 .5','#fff',1.6);
 const b='M-27 9C-25 -4 -14 -10 -4 -9C6 -11 14 -9 24 -4L17 -3Q18 2 10 3C2 4 -8 2 -13 0Q-22 1 -23 11Z';shape(b,lg(11,'#e89828','#f0b450','#f8d898'));
 g.save();g.clip(new Path2D(b));st('M-26 8C-22 -8 -8 -9 2 -8S16 -8 24 -4','#c01418',6);st('M-26 8C-22 -8 -8 -9 2 -8S16 -8 24 -4','#fff8ec',1.8);for(const x of[-19,-13,-7,0])st(`M${x} -12q-4 7 -3 15`,'rgba(150,80,10,.5)',.6);g.restore();
 eye(16,-6,1.7,'#705030');st(`M19 -6Q22 -30 -20 -24M20 -5Q${40+S(T*2)*3} -24 40 4M19 -5Q34 -28 ${5+S(T*1.7)*4} -31`,'#fffaf0',.5);st('M17 0l8 5 5 -1','#fff0e0',1)}
function mantide(){
 for(let i=0;i<5;i++){const x=-13+i*5,k=gait(i);arto([[x,4],[x-3+k*.4,9],[x+k,14]],2.400,'#c83818','#e86830')}
 shape('M-24 1L-35 -5Q-37 1 -31 3Q-36 7 -31 12L-22 8Z','#14608a');st('M-25 3L-34 -3M-25 5L-33 9','#d83820',.8);
 for(let i=0;i<7;i++){const x=-25+i*5,y=3-S(i/7*2.600)*5,h=5+i*.4;shape(`M${x} ${y-h*.7}Q${x+4} ${y-h-1} ${x+8} ${y-h*.8}Q${x+9} ${y} ${x+7} ${y+h*.7}L${x+1} ${y+h*.7}Q${x+3} ${y} ${x} ${y-h*.7}Z`,lg(11,'#14502c','#2a8044','#8ab860'));st(`M${x+1.500} ${y+h*.7}h5.500`,'#d85020',.9)}
 const c='M8 -9C18 -12 27 -8 29 -2L27 5 11 7Q6 -1 8 -9Z';shape(c,lg(10,'#1c5c38','#3a8a50','#a0c070'));grana(16,10,-8,16,11,1.1,'rgba(30,20,10,.75)');
 taper([21,5],[29,7],[33,12],[27,14],4,3,'#b82c20');ov(23,13,4.500,3,'#d83c28',-.3);dot(22,12,1,'#f8e8e0');
 shape(`M27 -3Q39 ${-9+S(T*3)} 39 -2Q33 2 27 1Z`,'rgba(230,120,40,.85)');
 for(const[x,y]of[[24,-13],[31,-12]]){st(`M${x-2} -7L${x} ${y+2}`,'#388868',1.6);ov(x,y,2.200,2.800,rg(x,y,3,'#8ad8d0','#386890'),.2);st(`M${x-2} ${y}h4`,'#101828',.8)}
 st('M29 -5Q37 -17 30 -23M30 -4Q44 -12 46 -21','#a84828',.6)}
function arlecchino(){
 for(const s of[-1,1]){for(let i=0;i<3;i++){const k=gait(i+(s>0?1:0),1.8),x=s*(20+i*3);arto([[s*10,3+i*2],[x,-3+i*4+k*.4],[x+s*6,5+i*3+k],[x+s*7,13+i*1.500+k]],4,i%2?'#e0d4c0':'#f2ece0','#6a3048');dot(x,-3+i*4+k*.4,1.7,'#6a1c3c')}
  arto([[s*12,0],[s*22,3],[s*21,-6]],5.500,'#e8ddca');shape(`M${s*17} -6C${s*16} -14 ${s*25} -16 ${s*28} -12L${s*23} -10 ${s*27} -8Q${s*24} -3 ${s*17} -6Z`,'#f4efe4');ov(s*20,-8,3,2.600,'#6a1c3c',0,0)}
 const c='M-18 0C-17 -7 -10 -10 -6 -8L-3 -10 0 -8 3 -10 6 -8C10 -10 17 -7 18 0C17 9 8 12 0 12C-8 12 -17 9 -18 0Z';shape(c,rg(-3,-5,24,'#fffaf0','#e8ddc8','#a89478'));
 g.save();g.clip(new Path2D(c));for(const[x,y,a,b]of[[-11,-2,5.500,4.500],[9,-3,6,4],[1,6,6.500,4],[-13,8,4,3],[15,6,4,4]]){ov(x,y,a,b,'#6a1c3c',x*.05,0);ov(x,y,a*.55,b*.55,'#8e3050',0,0)}grana(40,-17,-9,34,20,.45,'#8a7058');g.restore();
 for(const s of[-1,1]){st(`M${s*4} -8l${s*.5} -3`,'#d8ccb4',1.8);dot(s*4.500,-12,1.5,'#181008');st(`M${s*2} -8q${s*3} -8 ${s*9} -8`,'#c8b898',.45)}}
function calamaro(){
 for(let i=0;i<8;i++){const y=(i-3.500)*1.300,s=S(T*3+i);taper([14,y],[22,y*1.8],[28,y+s*2],[35+i%3*2,y*2.600+s],2.200,.4,'#b8687c');if(i===3||i===4)dot(35+i%3*2,y*2.600+s,1.1,'#bff4ff')}
 shape(`M-27 0Q-22 ${-13-S(T*5)} -11 -7L-12 0 -11 7Q-22 ${13+S(T*5)} -27 0Z`,'rgba(200,120,140,.7)');
 const m='M-28 0C-18 -8 -4 -9 8 -7Q11 0 8 7C-4 9 -18 8 -28 0Z';shape(m,lg(9,'#8a3c58','#c87888','#f0d0d0'));grana(55,-26,-7,33,14,.6,'rgba(110,30,60,.65)');for(let i=0;i<8;i++)dot(-21+i*3.800,3+i%2*2,.55,'#a8ecff');
 ov(11,-1,5,5.500,lg(7,'#a85870','#e0a8b0'));eye(12,-2,3,'#c8d8e0')}
const pf=d=>new Path2D(d);
function aletta(d,f,bordo='rgba(0,0,0,.25)',w=.5,raggi,base){const p=pf(d);g.fillStyle=f;g.fill(p);
 if(raggi){g.save();g.clip(p);const[x,y,a0,a1]=base;for(let i=0;i<=raggi;i++){const a=a0+(a1-a0)*i/raggi;st(`M${x} ${y}L${x+C(a)*30} ${y+S(a)*30}`,'rgba(0,0,0,.18)',.4)}g.restore()}
 g.strokeStyle=bordo;g.lineWidth=w;g.lineJoin='round';g.stroke(p)}
function busto(d,h,back,body,belly,pat,branchia=7){const p=pf(d);g.fillStyle=lg(h,back,body,belly);g.fill(p);g.save();g.clip(p);pat&&pat();
 ov(2,-h*.55,13,h*.16,'rgba(255,255,255,.2)',0,0);st(`M${branchia} ${-h*.55}q-4 ${h*.55} 0 ${h*1.1}`,'rgba(0,0,0,.22)',.6);g.restore();g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=.6;g.stroke(p)}
const onde=()=>S(T*5)*1.8;
function pagliaccio(){const w=onde(),f=S(T*8)*1.4,n='#1a0e08',o='#f47012';
 aletta(`M-13 -3C-17 -9 -26 ${-8+w} -26 ${w}C-26 ${8+w} -17 9 -13 3Z`,o,n,1.3,8,[-10,0,2.3,4]);
 aletta('M10 -8C9 -15 3 -16 1 -10C-1 -16 -10 -15 -12 -5L-4 -6Z',o,n,1.2);
 aletta('M-1 8C-2 16 -10 15 -12 4L-6 5Z',o,n,1.2);aletta('M8 7C8 15 1 17 1 9Z',o,n,1.1);
 busto('M19 1.500C19 -6 12 -10.500 3 -10.500C-5 -10 -11 -5 -15 -3.500L-15 3.500C-11 5 -5 9.500 3 9.500C12 9.500 19 8 19 1.500Z',10,'#d44808','#f77612','#ffa23c',()=>{
  for(const d of['M11 -14C7 -6 7 6 10 14L14.500 14C12 5 12 -5 16 -14Z','M-2 -14C-2 -7 -2 -5 2 -2C4 1 2 3 -1 5C-3 8 -2 11 -2 14L-6.500 14C-6 5 -8 -5 -7 -14Z','M-14.500 -9L-11.500 -9C-12.500 -3 -12.500 3 -11.500 9L-14.500 9Z']){g.fillStyle='#fffaf2';g.fill(pf(d));st(d,n,1)}},6);
 aletta(`M5 0C0 -4 -6 ${-1+f} -5 ${3+f}C-4 ${8+f} 2 7 5 4Z`,o,n,1,6,[6,2,2.4,3.9]);
 eye(14,-2.500,2.6,'#f89020');st('M19 3q-2 .8 -3.500 0','rgba(60,20,0,.7)',.7)}
function chirurgoBlu(){const w=onde(),f=S(T*8)*1.4,n='#061030';
 aletta(`M-15 -2.500L-25 ${-10+w}Q-21 ${w} -25 ${10+w}L-15 2.500Z`,'#ffd21e','rgba(80,60,0,.4)',.5,6,[-10,0,2.4,3.9]);
 st(`M-15 -2.500L-25 ${-10+w}M-15 2.500L-25 ${10+w}`,n,1.6);
 aletta('M14 -9C9 -18 -8 -18 -14 -6L-15 -2L0 -8Z','#123c9c',n,1,11,[4,2,3.5,5.1]);
 aletta('M11 10C6 18 -8 18 -14 6L-15 2L0 8Z','#123c9c',n,1,9,[3,0,1.2,2.8]);
 busto('M20 2.500C20 -3 16 -12.500 2 -13C-8 -13 -13 -5 -17 -2.500L-17 2.500C-13 5 -8 12.500 2 13C13 13 20 9 20 2.500Z',13,'#0c3c9c','#1c6cdc','#4c9cf4',()=>{
  g.fillStyle=n;g.fill(pf('M13 -6C9 -13 -6 -13 -17 -3L-19 2C-13 -2 -9 -3 -6 -2C-12 3 -7 9 0 7C7 5 4 -1 -2 -2C3 -5 9 -4 13 -6Z'))},8);
 aletta(`M6 1Q-2 ${-1+f} -5 ${5+f}Q1 ${8+f} 6 5Z`,'rgba(255,210,30,.9)');
 eye(13,-3.500,2.8,'#dce8f8');st('M20 3.500q-1.500 1 -3 .5','rgba(0,0,30,.7)',.7)}
function chirurgoGiallo(){const w=onde(),f=S(T*8)*1.4,y='#ffd60c',b='rgba(150,100,0,.55)';
 aletta(`M-14 -2.500L-24 ${-8+w}Q-21 ${w} -24 ${8+w}L-14 2.500Z`,y,b,.6,6,[-9,0,2.4,3.9]);
 aletta('M13 -8C10 -22 -9 -25 -14 -4L-11 -2L2 -8Z','#f8c800',b,.7,12,[3,2,3.6,5.2]);
 aletta('M11 9C8 22 -9 23 -14 4L-11 2L2 8Z','#f8c800',b,.7,10,[2,0,1.1,2.7]);
 busto('M25 4C21 3 19 -1 16 -6C12 -12 4 -14 -3 -12C-9 -10 -12 -4 -16 -2.500L-16 2.500C-12 4 -9 11 -3 12C4 14 11 11 15 8C18 6.500 21 6.500 24 6Q26 5 25 4Z',13,'#f0b400','#ffda14','#ffee6c',null,8);
 st('M-14 .3L-9 0','#fffdf0',1.8);
 aletta(`M7 1Q0 ${-1+f} -3 ${5+f}Q3 ${8+f} 7 5Z`,'#ffe64c',b,.6,5,[8,3,2.4,3.7]);
 eye(13,-4,2.700,'#fff0a0');st('M25 4.500l-3 .5','rgba(110,70,0,.8)',.7)}
function angelo(){const w=onde(),f=S(T*8)*1.4,blu='#12286c',bordo='#58b8f8',giallo='#ffd430';
 aletta(`M-15 -3C-19 -9 -27 ${-9+w} -26 ${w}C-27 ${9+w} -19 9 -15 3Z`,'#ffc418','rgba(130,80,0,.5)',.6,8,[-10,0,2.3,4]);
 aletta('M14 -10C8 -19 -9 -23 -18 -13C-20 -9 -18 -6 -14 -4L0 -10Z',blu,bordo,.8,12,[3,0,3.4,5]);
 aletta('M12 11C6 19 -9 22 -17 13C-19 9 -18 6 -14 4L0 10Z',blu,bordo,.8,10,[2,0,1.2,2.9]);
 busto('M21 3C21 -1 18 -3 17 -7C13 -15 -2 -16 -9 -10C-12 -7 -14 -3.500 -17 -3L-17 3C-14 3.500 -12 7 -9 10C-2 16 11 15 16 11C18 9 21 8 21 3Z',15,'#0c1c58','#1c3e9e','#2c58bc',()=>{
  for(let i=-3;i<8;i++)st(`M-18 ${i*4.500-1}C-8 ${i*4.500-7} 2 ${i*4.2-9} 10 ${i*3.6-8}`,giallo,1.5);
  g.fillStyle='#50a8e8';g.fill(pf('M6 -18C3 -6 4 6 11 18L14 18C8 5 7 -6 11 -18Z'));
  g.fillStyle='#07102c';g.fill(pf('M7 -18C4 -6 5 6 11.500 18L13 18C9 5 9 0 12 -2L19 -6L18 -18Z'));
  st('M19 -6L12 -2C9 0 9 5 13 14',bordo,.9);
  ov(20,5,6,6,'#eef4fa',0,0)},5);
 aletta(`M5 2Q-2 ${f} -4 ${7+f}Q2 ${9+f} 5 6Z`,'#2c50ac',bordo,.6,5,[6,4,2.3,3.6]);
 eye(14,-4.500,2.500,'#f8c830');st('M21 4.500q-2 1 -3.500 .3','rgba(30,30,60,.8)',.7)}
function farfalla(){const w=onde(),f=S(T*8)*1.4,o='#f49418',b='rgba(130,90,10,.55)';
 aletta(`M-14 -3L-22 ${-7+w}Q-24 ${w} -22 ${7+w}L-14 3Z`,'#fff0b8',b,.6,6,[-9,0,2.4,3.9]);
 aletta('M12 -9C7 -21 -12 -23 -17 -10C-17 -6 -15 -4 -13 -3L0 -9Z','#ffc820',b,.7,11,[2,0,3.5,5.1]);
 aletta('M10 10C5 21 -11 21 -16 10C-16 6 -15 4 -13 3L0 9Z','#ffc820',b,.7,9,[1,0,1.2,2.8]);
 busto('M29 3C23 2 20 0 17 -5C13 -12 4 -15 -3 -12C-9 -9 -11 -4 -15 -3L-15 3C-11 4 -9 10 -3 12C4 15 12 12 16 8C19 5.500 23 4.500 28.500 4.800Q30 4 29 3Z',13,'#e8e4d0','#fffcf0','#ffffff',()=>{
  for(const d of['M13 -18C9 -6 9 6 14 18L18.500 18C14 5 14 -6 18 -18Z','M2 -18C-1 -6 -1 6 2 18L8 18C5 6 5 -6 8 -18Z','M-10 -18C-13 -6 -13 6 -10 18L-4 18C-7 6 -7 -6 -4 -18Z']){g.fillStyle=o;g.fill(pf(d));st(d,'#3a2410',.8)}},8);
 dot(-10,-11,3.400,'#e8f0f8');dot(-10,-11,2.600,'#101828');
 aletta(`M6 1Q0 ${f} -2 ${5+f}Q3 ${8+f} 6 5Z`,'rgba(255,215,80,.85)',b,.5);
 eye(15.500,-3,2.500,'#f8e8c0');st('M29 3.800l-3 0','#5a3a10',.6)}
function mandarino(){const w=onde(),f=S(T*9)*2,blu='#0a2c6c',ar='#ff8420';
 const righe=d=>{st(d,blu,2.6);st(d,ar,1.3)};
 aletta(`M-12 -2C-17 -9 -29 ${-10+w} -28 ${w}C-29 ${11+w} -17 10 -12 3Z`,'#f06c20',blu,1.1,9,[-8,0,2.3,4]);
 aletta(`M9 -6C11 -17 ${9+w} -27 3 -24C2 -18 -1 -14 -1 -5Z`,'#f88420',blu,1,6,[5,-2,4.2,5]);
 st(`M7 -8Q8 -18 ${6+w*.5} -23M3 -7Q3 -14 3 -20`,'#1c78b0',1);
 aletta(`M-1 -5C-4 ${-16+w} -11 -15 -12 -2Z`,'#e86c20',blu,1,5,[-4,2,3.9,5]);
 aletta(`M2 6C-3 ${16+w} -11 13 -11 2Z`,'#1c88b0',blu,.9,5,[-2,0,1.4,2.7]);
 aletta(`M11 7C16 ${17+f*.4} 8 ${22+f*.5} 2 ${18+f*.5}C-2 14 2 9 5 7Z`,'#2098b8',ar,1,7,[9,6,1,2.6]);
 busto('M19.500 3C20 -3 15 -8 8 -7.500C-1 -7 -8 -3 -14 -2L-14 3C-8 4 0 8.500 8 8.500C15 8.500 19 7 19.500 3Z',8,'#0e6c88','#20a4bc','#e89038',()=>{
  for(const d of['M-10 -6q6 3 0 6t2 7','M-2 -9q9 4 1 8q-4 3 3 9','M7 -9q-5 5 1 7t-2 10','M11 3q5 -3 9 1','M12 6q3 1 5 4'])righe(d);for(let i=0;i<9;i++)dot(-9+i*23%22,-4+i*5%11,.8,i%2?'#40d8c0':blu)},6);
 aletta(`M6 2C-1 ${-6+f} -10 ${-1+f} -8 ${5+f}C-7 ${11+f} 2 10 6 5Z`,'rgba(255,190,60,.9)',blu,.9,8,[7,3,2.3,4]);
 ov(11.500,-6,4.400,4.200,'#1c94ac');eye(12.500,-6.500,3.200,'#f03818');
 st('M19.500 4q-2 1.500 -4 .8','#5a1c08',.9)}
function scorpione(){const w=onde(),f=S(T*3)*1.5,ro='#a42c20',cr='#f6e6d8';
 for(let i=0;i<10;i++){const x=12-i*2.6,tx=x-7-i*.5+S(T*2+i*.6)*1.200,ty=-23-S(i/9*3.14)*7;
  aletta(`M${x} -5L${x-2.500} -14Q${x-3} -10 ${x-3.500} -5Z`,'rgba(190,70,50,.75)','transparent',0);
  taper([x,-5],[x-1,-13],[x-4,-18],[tx,ty],1.7,.5,cr);for(let k=1;k<5;k++){const u=k/5,v=1-u,px=v*v*v*x+3*v*v*u*(x-1)+3*v*u*u*(x-4)+u*u*u*tx,py=v*v*v*-5+3*v*v*u*-13+3*v*u*u*-18+u*u*u*ty;dot(px,py,1.15-u*.5,ro)}}
 aletta(`M-13 -3C-18 -10 -28 ${-9+w} -27 ${w}C-28 ${10+w} -18 10 -13 3Z`,'rgba(240,215,200,.85)',ro,.7,9,[-9,0,2.3,4]);
 for(let i=0;i<9;i++)dot(-19-i%3*2.600,-4+i*5%9+w*.5,.8,ro);
 aletta(`M-2 7Q${-6+w} 20 -13 14Q-12 8 -11 3Z`,'rgba(240,215,200,.85)',ro,.6,6,[-6,3,1,2.4]);
 busto('M21 3C21 -2 17 -5 14 -8C8 -11 0 -10 -5 -8C-9 -6 -12 -3.500 -15 -3L-15 3C-10 4 -6 9 3 10C12 11 19 9 21 3Z',10,'#7c2014','#b8442c','#eccab4',()=>{
  for(const[x,l]of[[-12,1.4],[-8,.8],[-3,2.4],[2,1],[6,2],[10,.9],[16,1.6]])st(`M${x} -12q3 12 -1 24`,cr,l)},8);
 for(let i=0;i<10;i++){const a=1.25+i*.19,l=25+S(i*1.7)*3,x=6+C(a)*l,y=3+S(a)*l*.9+f*S(i*.6);
  aletta(`M6 3L${6+C(a)*l*.6} ${3+S(a)*l*.55}L${6+C(a+.19)*l*.6} ${3+S(a+.19)*l*.55}Z`,'rgba(200,80,56,.7)','transparent',0);
  taper([6,3],[6+C(a)*l*.3,3+S(a)*l*.3],[6+C(a)*l*.7,3+S(a)*l*.65],[x,y],2,.6,i%2?cr:ro);for(const u of[.55,.75,.92])dot(6+(x-6)*u,3+(y-3)*u,1,i%2?ro:cr)}
 st(`M15 -7q0 -6 ${-3+f*.4} -9M18 -4q3 -4 5 -4`,'#8c2818',1);
 eye(14.500,-2.500,2.600,'#f0b048');st('M21 4q-3 2 -6 1.500','#5a160c',.9)}
let J=null;const LOOKS=new Map();
function look(seed){let l=LOOKS.get(seed);if(l)return l;let n=seed*2654435761>>>0;
 const r=()=>{n=n+0x6D2B79F5>>>0;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
 const pal=['#64dcff','#ff8ad8','#8affb0','#b69cff','#ffd27a','#e8fbff'],c=[pal[r()*6|0],pal[r()*6|0]],stile=r()*3|0,N=7+r()*22|0,raggi=4+r()*5|0,dots=[];
 for(let i=0;i<N;i++){let u,v;
  if(stile===0){u=(r()*2-1)*.85;v=.08+r()*.85*Math.sqrt(1-u*u)}
  else if(stile===1){u=(i+r()*.7)/N*1.8-.9;v=.04+r()*.14}
  else{const a=((i%raggi)+.5)/raggi*3.14,d=.25+r()*.65;u=C(a)*d;v=S(a)*d}
  dots.push({u,v,r:.7+r()*r()*2.6,f:.6+r()*2.5,ph:r()*6.28,c:c[r()<.7?0:1]})}
 l={dots};LOOKS.set(seed,l);return l}
const puls=(k)=>Math.pow(S(T*k)*.5+.5,2);
const BELL={13:()=>{const p=puls(2.2);return[17-p*3,15+p*3,1,1]},
 24:()=>{const p=puls(1.6);return[23-p*4,11+p*4,0,1]},
 25:()=>{const p=puls(1.1);return[29-p*5,17+p*4,-6,1]},
 26:()=>{const p=puls(5);return[13-p*3,19+p*2,2,1]},
 27:()=>{const p=puls(1.8);return[21-p*3,7+p*2,8,-1]},
 28:()=>{const p=puls(1.4);return[18-p*3,14+p*2,0,1]}};
const fili=(n,w,y,len,c,sp,amp)=>{for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*w;taper([x,y],[x*1.1+S(T*sp+i)*amp,y+len*.35],[x*.8-S(T*sp+i*2)*amp,y+len*.7],[x+S(T*sp*.7+i)*amp,y+len*(.8+i*37%10/40)],.8,.2,c)}};
const campana=(w,h,y,f)=>shape(`M${-w} ${y}C${-w} ${y-h*1.35} ${w} ${y-h*1.35} ${w} ${y}Q${w*.5} ${y+4} 0 ${y+1}Q${-w*.5} ${y+4} ${-w} ${y}Z`,f);
function quadrifoglio(){const[w,h]=BELL[24]();fili(17,w*.95,0,10,'rgba(200,225,255,.7)',2,2);fili(4,6,0,26,'rgba(215,200,245,.6)',1.2,6);
 campana(w,h,0,'rgba(190,215,250,.45)');for(const[x,y]of[[-6,-h*.55],[6,-h*.55],[-3,-h*.3],[3,-h*.3]]){g.strokeStyle='rgba(200,130,210,.85)';g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,3.6,2.4,0,0,TAU);g.stroke()}}
function criniera(){const[w,h,y]=BELL[25]();fili(22,w*.8,y,58,'rgba(235,150,70,.65)',.9,9);fili(7,w*.4,y,36,'rgba(190,60,40,.7)',1.2,7);
 campana(w,h,y,rg(0,y-h*.5,w*1.2,'rgba(150,40,30,.9)','rgba(225,120,50,.8)','rgba(250,200,110,.5)'))}
function cubo(){const[w,h,y]=BELL[26]();for(const x of[-w,-w*.35,w*.35,w])taper([x,y],[x*1.3,14],[x*.7+S(T*4+x)*4,26],[x+S(T*3+x)*6,42],1,.25,'rgba(170,225,235,.75)');
 shape(`M${-w} ${y}Q${-w*1.1} ${y-h} ${-w*.6} ${y-h}L${w*.6} ${y-h}Q${w*1.1} ${y-h} ${w} ${y}Q0 ${y+4} ${-w} ${y}Z`,'rgba(185,235,245,.35)');
 st(`M${-w*.45} ${y-h}L${-w*.5} ${y}M${w*.45} ${y-h}L${w*.5} ${y}`,'rgba(230,255,255,.55)',.8);for(const x of[-w*.7,w*.7])dot(x,y-4,1.5,'#3a2418')}
function cassiopea(){const[w,h,y]=BELL[27]();
 for(let i=0;i<8;i++){const x=(i-3.5)*4.6,k=S(T*1.3+i)*2,e=[x*1.5+k,-15-(i%3)*5];taper([x*.4,y-h],[x*.6,y-h-7],[x*1.2,-8],e,3.2,1,'rgba(150,150,90,.9)');for(let j=0;j<3;j++)dot(e[0]+(j-1)*2.5,e[1]+(j%2)*3,1.8,j%2?'#d8e8c0':'#7a9a60')}
 shape(`M${-w} ${y-h}C${-w} ${y+h*.9} ${w} ${y+h*.9} ${w} ${y-h}Q0 ${y-h-3} ${-w} ${y-h}Z`,'rgba(120,170,160,.85)')}
function atolla(){const[w,h]=BELL[28]();fili(11,w,0,22,'rgba(170,40,50,.8)',1,4);taper([4,0],[22,12],[-4+S(T)*9,30],[14+S(T*.6)*10,50],1.5,.3,'rgba(205,70,70,.85)');
 campana(w,h,0,rg(0,-h*.4,w,'rgba(90,5,20,.95)','rgba(160,25,35,.85)','rgba(220,60,60,.6)'));st(`M${-w*.8} ${-h*.25}Q0 ${-h*.05} ${w*.8} ${-h*.25}`,'rgba(255,150,140,.7)',1.2)}
const JELLY={13:1,24:1,25:1,26:1,27:1,28:1};
const MOTO={
 13:s=>{const spinta=Math.max(0,C(s.t*2.2));return[S(s.t*.23+s.phase0)*9,14-spinta*46]},
 24:s=>[s.verso*13,S(s.t*.8+s.phase0)*7],
 25:s=>[s.verso*4,(H*(.36+S(s.t*.14+s.phase0)*.2)-s.y)*.25-puls(1.1)*5],
 26:(s,dt)=>{s.scatto=(s.scatto||0)-dt;if(s.scatto<=0){s.scatto=rand(1.5,3.5);s.rotta=rand(0,TAU);s.verso=C(s.rotta)<0?-1:1}const v=20+Math.max(0,s.scatto-.8)*45;return[C(s.rotta)*v,S(s.rotta)*v*.6]},
 27:(s,dt)=>{s.salto=(s.salto??rand(10,30))-dt;if(s.salto<=-3)s.salto=rand(20,45);return s.salto<0?[s.verso*16,-28]:[0,clamp((groundAt(s.x,s.depth)-14-s.y)*2,-30,30)]},
 28:(s,dt)=>{s.allarme=Math.max(0,(s.allarme||0)-dt);return s.allarme>2?[s.verso*30,-45]:[s.verso*5,(H*.68-s.y)*.12+S(s.t*.5)*4]}};
function nuota(s,a,dt){
 s.phase0??=rand(0,6);s.verso??=s.dir||1;
 if(s.x<90)s.verso=1;else if(s.x>W-90)s.verso=-1;
 const[vx,vy]=MOTO[a](s,dt),k=Math.min(1,dt*4);s.jx=(s.jx||0)+(vx-(s.jx||0))*k;s.jy=(s.jy||0)+(vy-(s.jy||0))*k;
 s.x=clamp(s.x+s.jx*dt,45,W-45);s.y=clamp(s.y+s.jy*dt,60,groundAt(s.x,s.depth)-14);s.vx=s.jx;s.vy=s.jy;
 if(a===26){if(s.y<=62||s.y>=groundAt(s.x,s.depth)-16)s.rotta=-s.rotta;if(s.x<90||s.x>W-90)s.rotta=Math.PI-s.rotta}}
const incl=s=>{const a=CONFIG.fish.species[s.sp].art;return a===26?clamp((s.jx||0)/90,-.9,.9):a===27?0:clamp((s.jx||0)/110,-.3,.3)};
const semeDi=s=>s.genes?(s.genes.mseed??=1+(Math.random()*1e9|0)):1;
function lucine(b,s,a,t){const k=s.size*dScale(s),P=CONFIG.fish.species[s.sp];
 b.save();b.translate(s.x,s.y+(P.dy||0));b.rotate(incl(s));b.scale(k,k);T=s.t;const[w,h,y,v]=BELL[a]();
 const luce=(x,y,r,c,al)=>{const q=b.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(.3,c+'aa');q.addColorStop(1,c+'00');b.globalAlpha=al;b.fillStyle=q;b.beginPath();b.arc(x,y,r,0,TAU);b.fill()};
 const{dots}=look(semeDi(s));
 for(const d of dots)luce(d.u*w,v>0?y-d.v*h:y-h+d.v*h*1.3,d.r*2,d.c,.12+.85*Math.pow(S(t*d.f+d.ph)*.5+.5,3));
 if(a===28&&s.allarme>0)for(let i=0;i<14;i++){const q=i/14*TAU;luce(C(q)*w,-h*.2+S(q)*5,5,'#5ab4ff',Math.pow(S(q-t*9)*.5+.5,3))}
 b.restore();b.globalAlpha=1}
let FUORI=1,ORA=null;
function tartaruga(){const w=S(T*2.4),skin='#8aa070',dk='#44583a';
 const pinna=(x,y,a,l,c)=>{g.save();g.translate(x,y);g.rotate(a);shape(`M-4 0C2 -6 ${l*.6} -6 ${l} 1C${l*.6} 5 6 7 -4 4Z`,c);for(let i=1;i<6;i++)ov(i*l/7,-1+i%2*2,1.8,1.2,dk,0,0);g.restore()};
 pinna(8,3,2.2+w*.45,22,'#6a805a');pinna(-14,4,2.7-w*.2,13,'#6a805a');shape('M-22 0L-29 3 -21 5Z',skin);
 shape('M12 -3C18 -10 29 -11 33 -5C35 0 30 3 24 3L13 6Z',lg(9,skin,'#c8d0a0'));for(const[x,y]of[[20,-6],[24,-7],[28,-5],[21,-2]])ov(x,y,2,1.6,dk);
 eye(28,-4,2,'#c8b060');st('M34 -1q-4 1.5 -7 1','rgba(30,30,10,.7)',.7);
 const c='M-24 3C-22 -12 -10 -18 0 -17C11 -16 18 -8 19 2C6 7 -12 8 -24 3Z';shape(c,lg(18,'#4a4a20','#8a7430','#b09848'));
 g.save();g.clip(new Path2D(c));for(const[x,y,a,b]of[[-15,-6,6,6],[-4,-10,7,6],[8,-7,6,6]]){ov(x,y,a,b,'#6a5424');for(let i=-2;i<3;i++)st(`M${x} ${y+3}l${i*3} -7`,'rgba(230,190,90,.55)',.8)}ov(-4,-14,12,2,'rgba(255,255,255,.2)',0,0);g.restore();
 for(let x=-19;x<17;x+=6)ov(x,3.5+S((x+24)/14)*1.8,3,2,'#a89050');shape('M-23 4C-10 9 8 8 18 3C10 12 -12 12 -23 4Z','#e8dca8');
 pinna(6,6,1.7+w*.6,28,skin);pinna(-16,5,2.5+w*.25,15,skin)}
function razza(){const w=S(T*4),sab=ORA?.sab||0;
 taper([-18,2],[-28,3],[-36,0+w],[-46,2+w*2],4,1,'#a8904a');st(`M-34 ${1+w}l-7 -2`,'#5a4a28',1);
 const c=`M24 1C18 -7 6 ${-10-w} -4 ${-9-w*2}C-14 -8 -20 -2 -20 2C-18 7 -10 ${11+w*2} 0 ${10+w}C10 9 20 7 24 1Z`;shape(c,lg(11,'#8a7a38','#c0a858','#e0cc88'));
 g.save();g.clip(new Path2D(c));for(const[x,y]of[[-13,-2],[-8,4],[-6,-6],[0,1],[2,7],[5,-5],[10,3],[14,-2],[-14,4],[8,-1],[-2,-3]]){ov(x,y,2.3,1.7,'#203858',0,0);ov(x,y,1.5,1.1,'#48b8ff',0,0)}g.restore();
 for(const y of[-4,1]){ov(14,y,3.2,2.6,'#b09848');eye(15,y-.5,1.6,'#f0d060')}
 if(sab>0){g.globalAlpha=sab;ov(-3,4,23,7,'#d8c49a',0,0);for(let i=0;i<60;i++)dot(-24+i*37%43,-1+i*13%11,.8+i%3*.4,i%2?'#b09a70':'#f0e0b8');g.globalAlpha=1}}
function bavosa(){const inTana=ORA?.tana,k=FUORI,c='#4a4048';
 if(inTana){g.translate(0,(1-k)*18);g.rotate(-1.25+S(T*2)*.08);g.beginPath();g.rect(-20+(1-k)*14,-20,60,40);g.clip()}
 shape(`M-17 -1L-28 ${-6+S(T*5)*2}Q-24 0 -28 ${6+S(T*5)*2}L-17 2Z`,'#e8b830');
 shape('M-15 -4Q-8 -13 0 -9Q5 -13 11 -6Z','#6a5860');
 shape('M19 2C19 -6 12 -9 4 -7C-6 -5 -12 -3 -18 -2L-18 3C-8 6 4 8 12 7Z',lg(8,'#2e2830',c,'#8a7a80'));
 for(let i=0;i<4;i++)st(`M${6-i*6} -5q-2 5 0 ${10-i}`,'rgba(220,200,190,.3)',1);
 eye(13,-4,2.8,'#f09030');st('M13 -7q-1 -5 -4 -6M14 -7q1 -4 0 -6','#c86830',1);st('M19 3q-4 2 -7 1','rgba(0,0,0,.6)',.7);
 shape(`M6 3Q${-1+S(T*8)} 8 2 12Q8 10 10 5Z`,'#8a7a80',.8)}
function pigmeo(){g.translate(0,S(T*2));const c='#e27aa0';
 const sp=[[[1,-6],[9,-2],[7,6],[0,8],8,5],[[0,8],[-8,11],[-5,20],[2,18],5,2.5],[[2,18],[7,16],[4,11],[1,14],2.5,1]];
 for(const s of sp)taper(...s,c);ov(2,-2,5.5,8,lg(10,'#c85a86','#f2a8c0','#ffe0e8'),-.15);
 taper([1,-7],[-2,-12],[0,-18],[5,-17],6,7,c);ov(6,-16,6,5,lg(21,'#c85a86','#f2a8c0'),.3);taper([9,-15],[11,-14],[12,-13],[13,-12],4,3,c);
 for(const[x,y,r]of[[-3,-4,2],[6,1,2.2],[0,6,1.8],[-3,14,1.3],[0,-13,1.6],[3,-21,1.8],[7,-6,1.5],[5,8,1.3]]){ov(x,y,r,r,'#d83868');dot(x-r*.3,y-r*.3,r*.35,'#ffd0dc')}
 shape(`M-4 -3Q${-10+S(T*16)} -2 -5 4Z`,'#ffd0dc',.7);eye(7,-17,1.8,'#f8c0d0')}
function anguilla(){const k=FUORI,h=4+52*k,w=S(T*2)*7*k,p=[[0,2],[-7+w*.3,-h*.35],[9+w,-h*.7],[w+2,-h]];
 if(k>.08){taper(...p,6,5,'#e9e2c4');for(let i=1;i<16;i++){const[x,y]=bz(p,i/16);dot(x+(i%2?1.2:-1),y,.8+(i%3)*.25,'#2a2418')}
  const[x,y]=p[3];ov(x+2,y,5,3.4,lg(4,'#cfc6a2','#f4efd8'),-.15);eye(x+3.5,y-1,1.6,'#d8c060');st(`M${x+4} ${y+1.8}l3 -.6`,'rgba(60,40,10,.7)',.6)}
 ov(0,2,9,3,'#b09a70');ov(0,1,4,1.4,'#4a3a24',0,0)}
function rasoio(){g.rotate(Math.PI/2+S(T*3)*.05);
 const c='M-19 -1C-8 -6 8 -5 14 -2L27 -.6 27 .8 13 2C6 5 -10 4 -19 1Z';shape(c,lg(5,'#a88c40','#e8d890','#fffbe8'));
 st('M-18 0C-6 -1 8 -.5 27 0','#2a2010',1.6);st('M-19 -1L-27 -4M-23 -2.5L-28 -1','#8a7438',1);
 shape(`M-13 3Q-18 ${8+S(T*14)} -20 3Z`,'#f4ecc0',.7);shape(`M2 3Q0 ${8+S(T*14+1)} -4 4Z`,'#f4ecc0',.7);
 for(let i=-12;i<8;i+=4)st(`M${i} -4q1 4 0 8`,'rgba(90,70,20,.3)',.4);eye(12,-1,1.7,'#e8d060')}
const F=[
['Pesce palla',()=>{g.translate(0,S(T*2));puffer(ease(Math.max(0,Math.min(1,S(T*.9)*2+.1))))}],
['Pesce pagliaccio',pagliaccio],
['Chirurgo blu',chirurgoBlu],
['Chirurgo giallo',chirurgoGiallo],
['Pesce angelo imperatore',angelo],
['Pesce farfalla',farfalla],
['Pesce mandarino',mandarino],
['Gramma reale',()=>fish({hT:8,hB:7,back:'#6a1a9a',body:'#9030c8',belly:'#b860e0',fin:'#a44ad0',tc:'#ffc21e',pat:()=>{const r=g.createLinearGradient(-19,0,9,0);r.addColorStop(.4,'#ffc21e');r.addColorStop(1,'rgba(255,150,40,0)');g.fillStyle=r;g.fillRect(-20,-15,30,30)}})],
['Damigella blu',()=>fish({L:32,hT:9,hB:8,back:'#0a52c8',body:'#1f8fff',belly:'#6ac8ff',fin:'#2aa8ff',pat:()=>{for(let i=0;i<9;i++)lume(-12+i*29%23,-6+i*7%12,.7,'#c8ffff')}})],
['Cardinale di Banggai',()=>fish({L:32,hT:10,hB:9,tail:[13,12,.3],back:'#9aa4ac',body:'#dfe3e6',belly:'#fff',fin:'#4a525c',er:3.4,under:w=>{shape(`M-5 -9L${-14+w} -27 1 -10Z`,'#2a3038',.85);shape(`M-5 8L${-15+w} 24 1 9Z`,'#2a3038',.85)},pat:()=>{bar(-13,3,'#14181c');bar(-2,3,'#14181c');bar(9,3,'#14181c');for(let i=0;i<10;i++)dot(-12+i*17%23,-7+i*11%15,.6,'#fff')}})],
['Pesce scorpione',scorpione],
['Cavalluccio marino',()=>{g.translate(0,S(T*2)*1.5);const o='#c87818',v=S(T*16)*2;
 shape(`M-4 -9Q${-15+v} -9 ${-13+v} 0Q-10 6 -4 4Z`,'#f6d070',.7);for(let i=0;i<4;i++)st(`M-4 ${-6+i*3}L${-12+v} ${-7+i*3.4}`,'#a86810',.35);
 const sp=[[[1,-12],[15,-5],[11,9],[1,13],9,7],[[1,13],[-11,18],[-9,31],[1,32],7,3.5],[[1,32],[10,32],[11,22],[4,22],3.5,2],[[4,22],[-1,22],[0,28],[4,27],2,1]];
 for(const s of sp)taper(...s,o);for(const s of sp.slice(0,2))taper(s[0],s[1],s[2],s[3],s[4]*.55,s[5]*.55,'#e8a030');
 ov(2,-3,6.5,11,lg(14,'#d88a20','#f0b848','#f8dc90'),-.15);
 for(let i=0;i<8;i++){const y=-11+i*3.2;st(`M${7-i*.2} ${y}q-4 2.4 -10 .6`,'rgba(120,60,0,.55)',.6);dot(-4-S(i*.45)*2,y,1,'#9a5410')}
 for(let i=0;i<7;i++){const y=15+i*2.4;st(`M${-7+i*.6} ${y}h${5-i*.4}`,'rgba(120,60,0,.55)',.5)}
 taper([1,-11],[-4,-19],[0,-26],[7,-25],7,8,'#d88a20');ov(8,-23,6.5,5.5,lg(29,'#c87818','#f0b040'),.3);
 taper([11,-22],[15,-20],[18,-18],[23,-17],4.2,2.6,'#dc9228');ov(23.4,-17,1.4,1.8,'#b87018');
 for(let i=0;i<4;i++)shape(`M${2+i*2.6} ${-28+i%2}l${-1.5} -${6-i} 3.6 ${5-i}Z`,'#b86c12');
 for(let i=0;i<16;i++)dot(-2+i*7%11,-24+i*9%32,.45,'#fff0c0');eye(9.5,-24,2.2,'#e8c060')}],
['Murena nastro',murena],
['Medusa luminosa',medusa],
['Polpo',polpo],
['Seppia',seppia],
['Nudibranco',nudi],
['Stella marina',()=>{g.rotate(S(T*.5)*.1);for(let i=0;i<5;i++){const a=i*TAU/5-TAU/4;taper([0,0],[C(a)*10,S(a)*10],[C(a+.15)*20,S(a+.15)*20],[C(a)*31,S(a)*31],15,4,'#d8401c');taper([0,0],[C(a)*10,S(a)*10],[C(a+.15)*20,S(a+.15)*20],[C(a)*29,S(a)*29],10,2,'#f46a34');for(let r=8;r<28;r+=5)dot(C(a+.04)*r,S(a+.04)*r,1.5,'#ffd9a0')}ov(0,0,6,6,'#f8884a',0,0)}],
['Riccio di mare',()=>{for(let i=0;i<64;i++){const a=i*TAU/64+S(T+i)*.04,r=19+i*7%14;taper([0,4],[C(a)*8,4+S(a)*7],[C(a)*14,4+S(a)*12],[C(a)*r,4+S(a)*r*.85],1.6,.3,i%3?'#5a2a80':'#9a5ac8')}ov(0,4,13,12,lg(15,'#2a0e44','#5a2a80'));for(let i=0;i<9;i++)lume(C(i*2.4)*i,4+S(i*2.4)*i,.9,'#5ff')}],
['Paguro',paguro],
['Gambero pulitore',pulitore],
['Gambero mantide',mantide],
['Granchio arlecchino',arlecchino],
['Calamaro lucciola',calamaro],
['Medusa quadrifoglio',quadrifoglio],['Medusa criniera di leone',criniera],['Cubomedusa',cubo],['Cassiopea',cassiopea],['Medusa abissale Atolla',atolla],
['Cavalluccio pigmeo',pigmeo],['Anguilla giardiniera',anguilla],['Pesce rasoio',rasoio],['Tartaruga verde',tartaruga],['Trigone a macchie blu',razza],['Bavosa',bavosa]
];
const TYPE_KEY='aquarium-type',isSea=()=>type==='marino';
let type=localStorage.getItem(TYPE_KEY)||'dolce',fresh=false;
try{fresh=!localStorage.getItem(SAVE_KEY)}catch(e){}
const first=CONFIG.fish.species.length;
const SPEC=[
['palla','si gonfia',1.4,[22,38]],['pagliaccio','tra gli anemoni',1,[35,55],{school:true,zone:[.55,.85]}],['chirurgo-blu','vivace',1.3,[45,70]],['chirurgo-giallo','vivace',1.3,[40,65]],['angelo','maestoso',1.6,[25,45]],['farfalla','elegante',1.2,[28,48]],['mandarino','vicino al fondo',1,[15,30],{zone:[.75,.95]}],['gramma','bicolore',1,[30,50]],['damigella','branco',.85,[50,80],{school:true}],['cardinale','branco',1,[18,32],{school:true}],['scorpione','lento',1.5,[12,24],{zone:[.45,.85]}],
['cavalluccio','dondola',1.2,[6,12],{up:1,zone:[.5,.85]}],['murena','serpeggia',1.5,[25,45],{zone:[.65,.95]}],['medusa','lampeggia',1.3,[8,16],{up:1,zone:[.1,.5],glow:'#ff8ad8'}],['polpo','sul fondo',1.5,[10,26],{bottom:true}],['seppia','cambia strisce',1.3,[20,40]],['nudibranco','luminoso',1.1,[3,7],{bottom:true,dy:10,glow:'#8ad8ff'}],['stella','lentissima',1.1,[1,3],{bottom:true,up:1,dy:6}],['riccio','luminoso',1,[1,3],{bottom:true,up:1,dy:8,glow:'#55ffff'}],['paguro','con la casa',1.1,[5,12],{bottom:true,dy:6}],['pulitore','gambero',1,[15,30],{bottom:true,dy:10}],['mantide','colpitore',1.3,[12,28],{bottom:true,dy:8}],['arlecchino','granchio',1,[8,18],{bottom:true,dy:6}],['calamaro','luminoso',1.1,[25,45],{glow:'#4ef0ff'}],
['quadrifoglio','va con la corrente',1.3,[8,15],{up:1,zone:[.15,.6]}],['criniera','sale e scende',1.9,[4,10],{up:1,zone:[.15,.6]}],['cubomedusa','scatta veloce',1,[25,60],{up:1}],['cassiopea','capovolta sul fondo',1.2,[3,8],{up:1,bottom:true}],['atolla','allarme luminoso (clicca)',1.2,[5,12],{up:1,zone:[.55,.8]}],
['pigmeo','sulle gorgonie',.8,[4,9],{zone:[.5,.85]}],['anguilla','esce dalla sabbia',1.2,[1,2],{bottom:true,up:1,school:true}],['rasoio','a testa in giù',1,[10,22],{up:1,school:true,zone:[.5,.85]}],
['tartaruga','sale a respirare',2.4,[14,28],{zone:[.25,.7]}],['razza','si copre di sabbia',1.8,[10,24],{bottom:true}],['bavosa','nella spugna',1,[12,22],{zone:[.6,.9]}]];
SPEC.forEach(([id,sub,size,speed,x={}],i)=>{const kind='sea-'+id,name=F[i][0],grey={back:'#888888',body:'#888888',belly:'#888888',fin:'#888888'};
 CONFIG.fish.species.push({id:kind,name,kind,art:i,size,speed,weight:0,zone:[.2,.75],...x,...(x.bottom?{zone:[.9,1]}:{}),bodies:[grey],patterns:[{kind:'plain',weight:1}]});
 FISH_SHAPES[kind]={L:38,hT:10,hB:10,tail:[9,10,.6],eye:[12,-2,2.5],ring:'#e8eef2',wag:1};
 HINTS['fish-'+kind]='Clicca nella vasca per aggiungere: '+name+'.';});
const WALK={polpo:18,nudibranco:12,stella:31,riccio:23,paguro:18,pulitore:11,mantide:14,arlecchino:15};
const firstC=CONFIG.critter.species.length,walkers=[];
for(const[key,foot]of Object.entries(WALK)){const i=SPEC.findIndex(p=>p[0]===key),id='sea-'+key,m={name:'Naturale',weight:1,body:'#888888',light:'#bbbbbb',dark:'#444444'};
 const P={id,name:F[i][0],shape:'sea',art:i,foot,breeds:true,size:SPEC[i][2]*1.2,speed:SPEC[i][3].map(v=>Math.max(3,v)),morphs:[m]};
 CONFIG.critter.species.push(P);walkers.push(P);HINTS['crit-'+id]='Clicca nella vasca per aggiungere: '+P.name+'.';
 CONFIG.fish.species.splice(CONFIG.fish.species.findIndex(f=>f.id===id),1)}
const origCrit=drawCritter;
drawCritter=function(ctx,s,now){const P=critterSpec(s);if(P.art===undefined)return origCrit(ctx,s,now);
 const sc=s.size*dScale(s),sym=P.art===17||P.art===18;g=ctx;T=now*.001+s.seed%10;g.save();g.translate(s.x,s.y);g.rotate(s.tilt);g.scale(sym?sc:s.dir*sc,sc);g.translate(0,-P.foot);
 if(s.gravid>0)g.scale(1,1+.12*Math.min(1,gravidProgress(s)*4));g.lineJoin='round';M=s.walk;F[P.art][1]();M=null;g.restore();g.globalAlpha=1};
const origRestore=restoreAnimals;
restoreAnimals=(list,legacy)=>origRestore((list||[]).map(a=>a.type==='fish'&&WALK[String(a.spId).slice(4)]?{...a,type:'critter'}:a),legacy);
const origDraw=drawFish;
drawFish=function(ctx,s,now){const P=CONFIG.fish.species[s.sp];if(P.art===undefined)return origDraw(ctx,s,now);
 const sc=s.size*dScale(s),fl=Math.abs(s.flip)<.05?(s.flip<0?-.05:.05):s.flip;
 const med=JELLY[P.art];g=ctx;T=med?s.t:now*.001+s.t%10;g.save();g.translate(s.x,s.y+(P.dy||0));if(med)g.rotate(incl(s));else if(!P.up&&!P.bottom)g.rotate(s.tilt);g.scale(P.art===17||P.art===18||med?sc:fl*sc,sc);g.lineJoin='round';if(s.gravid>0)g.scale(1,1+.25*Math.min(1,gravidProgress(s)*4));
 if(P.art===0)puffer(s.agit||0);else{J=med?s:null;F[P.art][1]();J=null}if(s.gravid>0)dot(-3,5,1.8,'#ffd84a');g.restore();g.globalAlpha=1};
const origAdd=addFish;
addFish=function(...a){const s=origAdd(...a),P=CONFIG.fish.species[s.sp];if(P.bottom){s.y=s.ty=groundAt(s.x,s.depth)-fishClearance(s);s.tx=s.x}return s};
const agita=s=>{s.agitFor=4;s.agitWait=rand(20,45)};
const origUpdate=updateFish;
updateFish=function(s,dt){const x=s.x,y=s.y;origUpdate(s,dt);const a=CONFIG.fish.species[s.sp].art;
 if(JELLY[a]&&s.state==='swim'){s.x=x;s.y=y;nuota(s,a,dt)}
 if(a===0){s.agitWait=(s.agitWait??rand(6,20))-dt;if(s.agitWait<=0)agita(s);s.agitFor=(s.agitFor||0)-dt;const up=s.agitFor>0;s.agit=clamp((s.agit||0)+(up?dt*2.5:-dt*.9),0,1);if(up){s.x-=s.vx*dt*.8;s.y-=s.vy*dt*.8}}
 if(a===1)casa(s,dt)};
document.getElementById('layer-fx').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
 for(const s of state.fish){const a=CONFIG.fish.species[s.sp].art;if(a===33&&Math.hypot(s.x-x,s.y-y)<50)s.sosta=rand(10,22);if(a===34&&Math.hypot(s.x-x,s.y-y)<40)s.paura=3;if(a===30&&Math.hypot(s.x-x,s.y-25-y)<45)s.paura=5;if((a===0||a===28)&&Math.hypot(s.x-x,s.y-y)<40*s.size*dScale(s)){if(a)s.allarme=5;else agita(s)}}},true);

let L='mid',DAVANTI=false;
const col=c=>tint(c,L),chiaro=(c,a)=>mix(c,'#ffffff',a),scuro=(c,a)=>mix(c,'#000000',a);
const bz=(p,u)=>{const v=1-u;return[0,1].map(i=>v*v*v*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u*u*u*p[3][i])};
const disco=(x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
const linea=(pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
const sfuma=(x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),col(v)));return q};
function fuso(p,w,f,n=12){const a=[],b=[];for(let i=0;i<=n;i++){const u=i/n,[x,y]=bz(p,u),[x2,y2]=bz(p,Math.min(1,u+.02)),[x1,y1]=bz(p,Math.max(0,u-.02)),d=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/d,ny=(x2-x1)/d,h=w(u)/2;a.push([x+nx*h,y+ny*h]);b.push([x-nx*h,y-ny*h])}
 g.fillStyle=f;g.beginPath();a.concat(b.reverse()).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill();const[ex,ey]=bz(p,1);disco(ex,ey,w(1)/2,w(1)/2,f)}
const onda=(t,ph,a)=>(S(t*.0012+ph)+.5*S(t*.0007+ph*1.7))*a;
function base(r,w,h,c='#6a5a62'){for(let i=0;i<9;i++){const x=(r()-.5)*w*1.6,y=-r()*h*.5;disco(x,y,w*(.22+r()*.2),h*(.35+r()*.3),col(scuro(c,r()*.35)))}for(let i=0;i<22;i++)disco((r()-.5)*w*1.8,-r()*h*.7,1+r()*1.6,1+r(),col(i%3?chiaro(c,.3):'#a0507a'))}

function colonna(r,w,h,c){g.fillStyle=sfuma(-w,0,w,0,chiaro(c,.12),c,scuro(c,.45));g.beginPath();g.moveTo(-w*1.15,2);g.quadraticCurveTo(-w*.7,-h*.5,-w,-h);g.lineTo(w,-h);g.quadraticCurveTo(w*.7,-h*.5,w*1.15,2);g.closePath();g.fill();
 for(let i=-3;i<4;i++)linea([[i*w*.3,0],[i*w*.26,-h]],col(scuro(c,.25)),1);for(let i=0;i<14;i++)disco((r()-.5)*w*1.5,-r()*h*.9,1.3,1.3,col(chiaro(c,.3)))}
function corona(r,t,n,cy,rx,len,w,c,tip,bolla){
 const T_=[];for(let i=0;i<n;i++){const x=(i+.5)/n*2-1+(r()-.5)*.12,avanti=r();T_.push({x,avanti,l:len*(.7+r()*.55),ph:r()*6.28})}
 T_.sort((a,b)=>a.avanti-b.avanti);
 for(const o of T_){if(DAVANTI&&o.avanti<.55)continue;const k=.62+o.avanti*.38,x0=o.x*rx*.8,y0=cy+o.avanti*7-3,s=onda(t,o.ph,len*.14),x3=o.x*(rx+o.l*.75)+s,y3=y0-o.l*(.95-Math.abs(o.x)*.7)+o.avanti*o.l*.25,cc=col(mix(scuro(c,.35),c,k));
  const p=[[x0,y0],[x0+o.x*o.l*.15,y0-o.l*.5],[x3-o.x*o.l*.25-s*.5,y3-o.l*.12],[x3,y3]];
  fuso(p,u=>w*(1-u*.45),cc,9);
  if(bolla){const[bx,by]=bz(p,.82);disco(bx,by,w*.95,w*.8,cc,Math.atan2(y3-by,x3-bx));disco(bx-w*.25,by-w*.3,w*.28,w*.2,col(chiaro(c,.55)))}
  else linea([bz(p,.15),bz(p,.4),bz(p,.65),bz(p,.9)],col(chiaro(c,.28*k)),w*.22);
  disco(x3,y3,w*(bolla?.3:.36),w*(bolla?.3:.36),col(tip))}}
const ANEMONI=[
 {n:'Anemone magnifica',hw:55,bh:115,pal:[['#7a2a68','#d85a94','#ffe0f0'],['#2a3a88','#e8b870','#fff0c8'],['#8a1c2c','#5aa888','#f0ffe0'],['#4a2a7a','#9a78e0','#f0e8ff']],
  d(r,t,[b,c,tip]){corpo(()=>{colonna(r,19,44,b);disco(0,-45,30,9,col(scuro(c,.3)))});corona(r,t,38,-46,30,56,8,c,tip)}},
 {n:'Anemone a bolle',hw:52,bh:100,pal:[['#4a2030','#d8603a','#ffc8a0'],['#3a1c30','#c83458','#ffb0c0'],['#38401c','#6ab850','#e8ffc0'],['#4a3020','#c89060','#fff0d8']],
  d(r,t,[b,c,tip]){corpo(()=>{colonna(r,17,28,b);disco(0,-29,28,8,col(scuro(c,.35)))});corona(r,t,30,-30,28,46,8.5,c,tip,true)}},
 {n:'Anemone tappeto',hw:68,bh:55,pal:[['#5a3a30','#3aa870','#c8ff70'],['#402858','#8a5ac8','#f0d0ff'],['#60402a','#d8a850','#fff4b0'],['#203858','#3a90c8','#c0f8ff']],
  d(r,t,[b,c,tip]){corpo(()=>{colonna(r,30,16,b);disco(0,-20,66,19,col(scuro(c,.4)))});
   for(let i=0;i<170;i++){const q=1-i/170,a=r()*TAU,rr=Math.sqrt(r()),x=C(a)*rr*62,y=-21+S(a)*rr*16,p=[x,y],e=[x+onda(t,r()*6.28,3)+x*.05,y-7-r()*7];if(DAVANTI&&y<-18)continue;linea([p,e],col(mix(c,scuro(c,.35),q*.8)),4.2);disco(...e,2.3,2.3,col(mix(tip,c,q*.8)))}
   corpo(()=>{disco(0,-24,8,3.500,col(chiaro(b,.3)));disco(0,-24,4,1.6,col(scuro(b,.5)))})}},
 {n:'Anemone tubo',hw:55,bh:135,pal:[['#5a4a5a','#b868d8','#f8d8ff'],['#4a4038','#f0e8d8','#ffffff'],['#48302c','#f08828','#ffe890'],['#2c3c40','#58d898','#e0ffe8']],
  d(r,t,[b,c,tip]){fuso([[0,4],[-6,-20],[7,-38],[0,-60]],u=>17+u*7,sfuma(-10,0,12,0,chiaro(b,.2),b,scuro(b,.4)));
   for(let i=0;i<9;i++)linea([[-9,-6-i*6],[0,-4-i*6],[10,-7-i*6]],col(scuro(b,.3)),1);
   for(let i=0;i<46;i++){const x=(r()-.5)*2,s=onda(t,r()*6.28,9),l=48+r()*34,e=[x*62+s,-60-l*(.8-Math.abs(x)*1.15)];fuso([[x*7,-60],[x*22,-60-l*.7],[x*48-s,e[1]-22],e],u=>2.8*(1-u*.7),col(mix(c,scuro(c,.3),r())),12);disco(...e,1.1,1.1,col(tip))}
   for(let i=0;i<16;i++){const x=(i/15-.5)*2,e=[x*16+onda(t,i,3),-78+Math.abs(x)*9];linea([[x*5,-60],[x*9,-72],e],col(tip),1.5)}}}
];

function ramo(r,x,y,a,l,w,d,c){const x2=x+C(a)*l,y2=y+S(a)*l,m=[(x+x2)/2+(r()-.5)*l*.3,(y+y2)/2],w2=w*.72,p=[[x,y],m,m,[x2,y2]],cc=d?c:chiaro(c,.18);
 fuso(p,u=>w+(w2-w)*u,col(scuro(cc,.22)),8);fuso(p.map(q=>[q[0]-w*.12,q[1]-w*.08]),u=>(w+(w2-w)*u)*.66,col(cc),8);
 for(let i=0;i<l/4.5;i++){const[px,py]=bz(p,r()),s=r()<.5?-1:1;disco(px+s*w*.42*-S(a),py+s*w*.42*C(a),1.8,1.4,col(chiaro(c,.3)),a)}
 if(d>0){for(const s of[-1,1])ramo(r,x2,y2,Math.max(-2.95,Math.min(-.2,a+s*(.35+r()*.35))),l*(.68+r()*.3),w2,d-1,c);if(r()<.45)ramo(r,m[0],m[1],a+(r()<.5?-.9:.9),l*.5,w*.5,0,c)}
 else disco(x2,y2,w2*.55,w2*.55,col(chiaro(c,.65)))}
const DURI=[
 {n:'Acropora corna di cervo',hw:62,bh:120,pal:[['#c89860'],['#4878c0'],['#d86088'],['#78a848'],['#8868c0']],
  d(r,t,[c]){base(r,32,18);for(const a of[-2.3,-1.65,-1,-1.9])ramo(r,(a+1.6)*14,-6,a+(r()-.5)*.25,29+r()*10,11,2,c)}},
 {n:'Corallo cervello',hw:54,bh:68,pal:[['#3a7a48','#b8e070'],['#8a3a30','#f0a860'],['#285868','#80e0c8'],['#6a4878','#e0b0d8'],['#7a6828','#f0e080']],
  d(r,t,[a,b]){const R=50,H=58,dome=new Path2D();dome.moveTo(-R,2);dome.bezierCurveTo(-R*1.12,-H*.75,-R*.6,-H,0,-H);dome.bezierCurveTo(R*.6,-H,R*1.12,-H*.75,R,2);dome.closePath();
   g.fillStyle=col(a);g.fill(dome);g.save();g.clip(dome);
   for(let j=0;j<8;j++){const y=-H+5+j*8,f=r()*6.28,pts=[];for(let i=0;i<=44;i++){const u=i/44*2-1,x=u*R*1.15;pts.push([x+S(i*1.55+f)*2.600,y+u*u*(12+j)+S(i*.9+f*2)*3.800+S(i*.33+f)*2.500])}
    linea(pts.map(([x,y])=>[x,y+1.500]),col(scuro(a,.45)),4.6);linea(pts,col(b),2.600)}
   const q=g.createRadialGradient(-18,-H*.8,4,0,-H*.3,R*1.2);q.addColorStop(0,'rgba(255,255,255,.22)');q.addColorStop(.55,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=q;g.fill(dome);g.restore()}},
 {n:'Acropora a tavolo',hw:72,bh:82,pal:[['#987048','#e8d098'],['#386888','#90d8e8'],['#587838','#c8f078'],['#884868','#f8a8c8']],
  d(r,t,[a,b]){base(r,24,14);fuso([[0,0],[-3,-18],[4,-32],[0,-48]],u=>22-u*8+Math.max(0,u-.7)*40,sfuma(-12,0,12,0,a,scuro(a,.4)));
   for(const[y,w]of[[-42,48],[-58,70]]){disco(0,y+4,w,9,col(scuro(a,.35)));disco(0,y,w,8,col(a));
    for(let i=0;i<w*1.5;i++){const u=r()*2-1,x=u*w*.96,yy=y+(r()-.5)*11*Math.sqrt(1-u*u),h=5+r()*9,e=[x+u*4,yy-h];linea([[x,yy],e],col(mix(a,b,r()*.5)),3.6);disco(...e,1.8,1.8,col(b))}}}},
 {n:'Porites a dita',hw:50,bh:85,pal:[['#d8a030','#ffe888'],['#7858b0','#d0b0f8'],['#389878','#a8f0c8'],['#c05840','#ffb898']],
  d(r,t,[a,b]){base(r,34,16);const F=[];for(let i=0;i<17;i++){const u=r()*2-1;F.push({u,z:r(),h:(30+r()*36)*(1-u*u*.55)})}F.sort((p,q)=>p.z-q.z);
   for(const f of F){const x=f.u*34,e=[f.u*46+(r()-.5)*9,-f.h-12+f.z*8],p=[[x,-4+f.z*3],[x,-f.h*.5],[e[0],e[1]+f.h*.3],e],c=mix(scuro(a,.3),a,f.z);
    fuso(p,u=>13-u*2+S(u*9)*1.2,col(c),10);fuso(p.map(q=>[q[0]-2,q[1]]),u=>5-u,col(mix(c,b,.45)),10);disco(...e,5,4.5,col(mix(c,b,.6)));
    for(let k=0;k<12;k++){const[px,py]=bz(p,r()),dx=(r()-.5)*9;disco(px+dx,py,1.1,1.1,col(k%2?b:scuro(a,.4)))}}}}
];

const MOLLI=[
 {n:'Corallo cuoio',hw:55,bh:100,pal:[['#b89870','#f8e8b8'],['#789868','#d8ff90'],['#a07888','#ffd8e8'],['#c8a838','#fff8a0']],
  d(r,t,[a,b]){fuso([[0,3],[-3,-18],[3,-34],[0,-52]],u=>26-u*4+u*u*14,sfuma(-16,0,16,0,chiaro(a,.15),a,scuro(a,.45)));
   const bordo=[];for(let i=0;i<=40;i++){const q=i/40*TAU;bordo.push([C(q)*(48+S(q*6)*5),-58+S(q)*(15+S(q*5+1)*3.500)+onda(t,q*3,1.5)])}
   g.fillStyle=col(scuro(a,.3));g.beginPath();bordo.forEach(([x,y],i)=>i?g.lineTo(x,y+7):g.moveTo(x,y+7));g.fill();g.fillStyle=col(a);g.beginPath();bordo.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();
   const P=[];for(let i=0;i<60;i++){const q=r()*TAU,d=Math.sqrt(r());P.push([C(q)*d*44,-59+S(q)*d*13,r()*6.28,8+r()*9])}P.sort((m,n)=>m[1]-n[1]);
   for(const[x,y,ph,h]of P){const e=[x+onda(t,ph,3.500)+x*.08,y-h];linea([[x,y],e],col(chiaro(a,.15)),1.8);for(let k=0;k<6;k++){const q=k*TAU/6+ph;disco(e[0]+C(q)*2.600,e[1]+S(q)*2,1.3,1.3,col(b))}disco(...e,1.4,1.4,col(scuro(a,.2)))}}},
 {n:'Xenia pulsante',hw:52,bh:100,pal:[['#d8b8c8','#fff0f8'],['#b0a0d8','#e8e0ff'],['#d0b898','#fff4e0'],['#98c0b8','#e0fff8']],
  d(r,t,[a,b]){base(r,32,16);const F=[];for(let i=0;i<9;i++){const u=(i-4)/4;F.push({u,h:34+r()*46*(1-Math.abs(u)*.45),ph:r()*6.28,z:r()})}F.sort((p,q)=>p.z-q.z);
   for(const f of F){const e=[f.u*42+onda(t,f.ph,6),-f.h-8],apri=.5+.5*S(t*.004+f.ph);fuso([[f.u*24,-6],[f.u*26,-f.h*.6],[e[0]-f.u*6,e[1]+18],e],u=>8-u*3,col(mix(scuro(a,.35),a,f.z)));
    for(let k=0;k<8;k++){const q=-TAU/4+(k-3.500)*(.3+apri*.34),R=11+apri*5,x=e[0]+C(q)*R,y=e[1]+S(q)*R*.95;fuso([e,[e[0]+C(q)*R*.6,e[1]+S(q)*R*.9],[x,y],[x-C(q)*(1-apri)*5,y-(1-apri)*5]],u=>3.4*(1-u*.7),col(mix(a,b,.55)),7);
     for(let j=2;j<5;j++){const px=e[0]+(x-e[0])*j/5,py=e[1]+(y-e[1])*j/5;disco(px,py,2.200*(1-j*.12),1,col(b),q+1.57)}}
    disco(...e,3.500,3,col(a))}}},
 {n:'Zoanthus',hw:56,bh:55,pal:[['#f06818','#48e878','#402868'],['#e82878','#ffd030','#205850'],['#28b0e8','#f850a0','#503020'],['#a8f020','#ff4030','#183868']],
  d(r,t,[a,b,c]){base(r,44,30,'#705868');const P=[];for(let i=0;i<24;i++){const u=r()*2-1;P.push([u*46,-8-r()*26*(1-u*u)-(1-u*u)*7,r()*6.28,6+r()*3])}P.sort((m,n)=>m[1]-n[1]);
   for(const[x,y,ph,R]of P){const s=onda(t,ph,1.4),cx=x+s,cy=y-9;linea([[x,y],[cx,cy+2]],col(scuro(c,.2)),R*.9);
    for(let k=0;k<18;k++){const q=k*TAU/18+ph,l=1.25+.12*S(t*.003+k+ph);linea([[cx+C(q)*R*.8,cy+S(q)*R*.45],[cx+C(q)*R*l,cy+S(q)*R*l*.6]],col(b),1)}
    disco(cx,cy,R,R*.6,col(c));disco(cx,cy,R*.8,R*.48,col(a));disco(cx,cy,R*.46,R*.28,col(b));disco(cx,cy,R*.18,R*.1,col(scuro(c,.6)))}}},
 {n:'Albero del Kenya',hw:52,bh:112,pal:[['#b89078','#f8d8c0'],['#98a878','#e0f0b0'],['#b880a0','#ffd0e8'],['#a0a0b0','#e8e8f8']],
  d(r,t,[a,b]){const tronco=[[0,3],[-5,-20],[5,-40],[0,-62]];fuso(tronco,u=>17-u*7,sfuma(-10,0,10,0,chiaro(a,.2),scuro(a,.3)));
   for(let i=0;i<7;i++){const s=i%2?1:-1,o=bz(tronco,.3+i*.11),l=20+r()*20,e=[o[0]+s*l*(i>5?.2:1)+onda(t,i,4),o[1]-l*(.35+i*.08)];fuso([o,[o[0]+s*l*.5,o[1]-2],[e[0],e[1]+12],e],u=>8-u*3,col(mix(scuro(a,.2),a,r())));
    for(let k=0;k<16;k++){const x=e[0]+(r()-.5)*20+onda(t,k+i,1.5),y=e[1]+(r()-.62)*17;disco(x,y,3.800,3.800,col(mix(a,b,r()*.4)));disco(x-1,y-1.2,1.6,1.6,col(b))}}}}
];

function maglia(r,x,y,a,l,w,d,c,tips){const x2=x+C(a)*l,y2=y+S(a)*l;linea([[x,y],[(x+x2)/2+(r()-.5)*5,(y+y2)/2],[x2,y2]],col(c),w);
 if(d>0){const n=r()<.3?3:2;for(let i=0;i<n;i++){const na=a+(i/(n-1)-.5)*(.75+r()*.3)+(r()-.5)*.15;maglia(r,x2,y2,Math.max(-3,Math.min(-.14,na)),l*.86,Math.max(.9,w*.7),d-1,c,tips)}}else tips.push([x2,y2])}
const GORGONIE=[
 {n:'Ventaglio di mare',hw:72,bh:145,pal:[['#7a3a98','#e8a8ff'],['#b02830','#ff9880'],['#c87818','#ffe080'],['#b83878','#ffb8e0']],
  d(r,t,[a,b]){const tips=[];disco(0,0,12,5,col(scuro(a,.4)));for(const q of[-2.200,-1.57,-.94])maglia(r,0,-2,q,27,6,4,a,tips);
   tips.sort((p,q)=>Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0]));for(let i=1;i<tips.length;i++)if(Math.hypot(tips[i][0]-tips[i-1][0],tips[i][1]-tips[i-1][1])<22)linea([tips[i-1],tips[i]],col(a),.8);
   for(const[x,y]of tips){disco(x,y,1.5,1.5,col(b));disco(x*.82+(r()-.5)*7,y*.82+(r()-.5)*7,1.1,1.1,col(b))}}},
 {n:'Gorgonia piuma',hw:62,bh:145,pal:[['#6848a8','#c8a8ff'],['#a89028','#fff098'],['#a83858','#ffa0b8'],['#507858','#b8f0b0']],
  d(r,t,[a,b]){disco(0,0,13,5,col(scuro(a,.4)));for(let i=0;i<6;i++){const u=(i-2.500)/2.500,h=132-Math.abs(u)*45-r()*20,p=[[u*4,0],[u*12,-h*.45],[u*48,-h*.6],[u*58+(r()-.5)*14,-h]];
    for(let k=3;k<30;k++){const q=k/30,[x,y]=bz(p,q),[x2,y2]=bz(p,q+.03),an=Math.atan2(y2-y,x2-x),l=15*S(q*2.9)+3;for(const s of[-1,1]){const d=an+s*.95,e=[x+C(d)*l,y+S(d)*l];linea([[x,y],[x+C(an+s*1.2)*l*.55,y+S(an+s*1.2)*l*.55],e],col(mix(a,b,q*.5)),1.3);disco(...e,.9,.9,col(b))}}
    fuso(p,v=>4.5*(1-v*.75),col(scuro(a,.15)),16)}}},
 {n:'Gorgonia a frusta',hw:52,bh:160,pal:[['#d84828','#ffd0a0'],['#e8a820','#fff8c0'],['#e8e0d0','#d86878'],['#784898','#f0c0ff']],
  d(r,t,[a,b]){base(r,18,12);for(let i=0;i<9;i++){const u=(i-4)/4,h=150-Math.abs(u)*50-r()*45,p=[[u*7,-4],[u*26,-h*.3],[u*30+(r()-.5)*26,-h*.65],[u*44+(r()-.5)*24,-h]];
    fuso(p,v=>5-v*2.600,col(mix(a,scuro(a,.3),r())),18);for(let k=1;k<26;k++){const[x,y]=bz(p,k/26),s=k%2?1:-1;disco(x+s*(3-k*.04),y,1.3,1.3,col(b))}}}}
];

function tubo(r,x,h,w,lean,c,dentro){const p=[[x,3],[x,-h*.4],[x+lean*.6,-h*.7],[x+lean,-h]],wf=u=>w*(.78+.34*u+.05*S(u*14));
 fuso(p,wf,sfuma(x-w*.6,0,x+w*.7+lean*.5,0,chiaro(c,.2),c,scuro(c,.45)),14);
 for(let i=0;i<h*w/45;i++){const u=r()*.92,[px,py]=bz(p,u),dx=(r()-.5)*wf(u)*.75;disco(px+dx,py,.9+r()*1.3,.8+r(),col(scuro(c,.45)))}
 const W2=wf(1)/2,an=lean/h*.8;disco(x+lean,-h,W2*1.08,W2*.48,col(chiaro(c,.3)),an);disco(x+lean,-h+1,W2*.72,W2*.3,col(dentro),an)}
const SPUGNE=[
 {n:'Spugna a tubi',hw:52,bh:125,pal:[['#d8b020','#584000'],['#8858c8','#281048'],['#e86828','#581800'],['#3888c8','#082848']],
  d(r,t,[a,b]){base(r,32,14);tubo(r,-4,96+r()*22,20,-6,a,b);tubo(r,17,66+r()*20,17,15,a,b);tubo(r,-22,54+r()*18,16,-17,a,b);tubo(r,4,32+r()*12,14,5,a,b)}},
 {n:'Spugna a botte',hw:52,bh:92,pal:[['#984838','#2c0c08'],['#785878','#1c0c20'],['#a87040','#301800'],['#587868','#081c14']],
  d(r,t,[a,b]){const H=80,corpo=new Path2D();corpo.moveTo(-28,2);corpo.bezierCurveTo(-60,-28,-46,-H*.8,-32,-H);corpo.lineTo(32,-H);corpo.bezierCurveTo(46,-H*.8,60,-28,28,2);corpo.closePath();
   g.fillStyle=sfuma(-50,0,50,0,chiaro(a,.18),a,scuro(a,.5));g.fill(corpo);g.save();g.clip(corpo);
   for(let i=-5;i<6;i++){const pts=[];for(let j=0;j<=10;j++){const u=j/10;pts.push([i*(5.500+S(u*2.8+.25)*4.5)+(r()-.5)*4,-u*H])}linea(pts,col(scuro(a,.38)),3.2);linea(pts.map(([x,y])=>[x-3,y]),col(chiaro(a,.14)),1.6)}
   for(let i=0;i<90;i++)disco((r()-.5)*100,-r()*H,1+r()*1.5,1+r(),col(i%3?scuro(a,.45):chiaro(a,.25)));g.restore();
   disco(0,-H,33,11,col(chiaro(a,.22)));disco(0,-H+1,23,7,col(scuro(a,.35)));disco(0,-H+3,19,4.500,col(b))}},
 {n:'Spugna a calice',hw:56,bh:100,pal:[['#c84868','#681830'],['#d89838','#704008'],['#6878c8','#202860'],['#58a870','#104828']],
  d(r,t,[a,b]){base(r,26,12);for(const[x,s,k]of[[14,.66,.25],[-10,1,-.08]]){g.save();g.translate(x,0);g.rotate(k);g.scale(s,s);
    const orlo=[];for(let i=0;i<=24;i++){const u=i/24*2-1;orlo.push([u*52,-84+u*u*16+S(i*1.7+r())*4])}
    g.fillStyle=sfuma(-45,0,45,0,chiaro(a,.18),a,scuro(a,.4));g.beginPath();g.moveTo(-9,3);g.bezierCurveTo(-12,-28,-48,-34,-52,-68);orlo.forEach(p=>g.lineTo(...p));g.bezierCurveTo(48,-34,12,-28,9,3);g.fill();
    g.fillStyle=col(b);g.beginPath();orlo.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));for(let i=24;i>=0;i--){const u=i/24*2-1;g.lineTo(u*50,-70+u*u*6)}g.fill();linea(orlo,col(chiaro(a,.35)),3.500);
    for(let i=-4;i<5;i++)linea([[i*1.500,0],[i*5,-30-Math.abs(i)],[i*11,-66+Math.abs(i)*1.500]],col(scuro(a,.22)),1.6);for(let i=0;i<55;i++){const y=-12-r()*52;disco((r()-.5)*-y*1.3,y,1.2,1.1,col(scuro(a,.4)))}g.restore()}}}
];

const ALGHE=[
 {n:'Alga rossa piumosa',hw:50,bh:120,pal:[['#8a1830','#f06870'],['#9a2a60','#f890c0'],['#a04018','#ffb060']],
  d(r,t,[a,b]){for(let i=0;i<9;i++){const u=(i-4)/4,h=108-Math.abs(u)*35-r()*30,s=onda(t,r()*6.28,9),p=[[u*10,2],[u*18,-h*.45],[u*34+s*.4,-h*.7],[u*46+s,-h]];
    for(let k=2;k<9;k++){const[x,y]=bz(p,k/9),d=k%2?1:-1,e=[x+d*(17-k)+s*.15,y-13+k*.6];linea([[x,y],[x+d*6,y-3],e],col(mix(a,b,k/11)),2.200);for(const j of[.45,.75]){const px=x+(e[0]-x)*j,py=y+(e[1]-y)*j;linea([[px,py],[px+d*2,py-7]],col(mix(a,b,.6)),1.3)}}
    fuso(p,v=>3.6-v*2.200,col(a),14)}}},
 {n:'Lattuga di mare',hw:55,bh:100,pal:[['#2a7a28','#a8e850'],['#387838','#d0f060'],['#187058','#68e8a8']],
  d(r,t,[a,b]){const F=[];for(let i=0;i<7;i++){const u=(i-3)/3;F.push({u,z:r(),h:88-Math.abs(u)*35-r()*22,w:19+r()*12,ph:r()*6.28})}F.sort((p,q)=>p.z-q.z);
   for(const f of F){const s=onda(t,f.ph,7),tx=f.u*48+s,destra=[],sinistra=[];for(let i=0;i<=14;i++){const u=i/14,x=f.u*8+(tx-f.u*8)*u*u,y=-f.h*u,w=f.w*Math.pow(S(u*2.75+.08),.7),k=S(u*17+f.ph+t*.0015)*4*u;destra.push([x+w+k,y]);sinistra.push([x-w+k*.6,y+S(i*2.2)*2])}
    g.globalAlpha=.9;g.fillStyle=sfuma(0,0,tx,-f.h,scuro(a,.3),a,mix(a,b,.4+f.z*.6));g.beginPath();g.moveTo(f.u*8,3);destra.concat(sinistra.reverse()).forEach(p=>g.lineTo(...p));g.closePath();g.fill();g.globalAlpha=1;
    linea(destra,col(chiaro(b,.25)),1.2);linea([[f.u*8,0],[f.u*8+(tx-f.u*8)*.25,-f.h*.5],[f.u*8+(tx-f.u*8)*.65,-f.h*.8]],col(scuro(a,.15)),1.3)}}},
 {n:'Halimeda',hw:48,bh:105,pal:[['#3a8838','#a0d860'],['#587828','#d0d868'],['#287868','#78d8b0']],
  d(r,t,[a,b]){const catena=(x,y,q,n,R,ph)=>{for(let i=0;i<n;i++){q+=(r()-.5)*.5+(-TAU/4-q)*.12;const d=q+onda(t,ph+i*.3,.012*i),nx=x+C(d)*R*1.55,ny=y+S(d)*R*1.55,cx=(x+nx)/2,cy=(y+ny)/2,c=mix(scuro(a,.2),b,i/n*.75);
      disco(cx,cy,R*.95,R,col(scuro(c,.25)),d+1.57);disco(cx-.6,cy-.6,R*.78,R*.82,col(c),d+1.57);linea([[x,y],[cx,cy]],col(chiaro(c,.25)),.8);x=nx;y=ny;R*=.95;
      if(i===2&&n>4)catena(x,y,q+(r()<.5?-.8:.8),n-3,R,ph+2)}};
   for(let i=0;i<6;i++){const u=(i-2.500)/2.500;catena(u*14,0,-TAU/4+u*.65,6+(r()*3|0)-(Math.abs(u)>.7?1:0),8,r()*6.28)}}},
 {n:'Caulerpa a grappoli',hw:56,bh:80,pal:[['#2a7020','#90e040'],['#607018','#d8e850'],['#106850','#50e0a0']],
  d(r,t,[a,b]){linea([[-54,-2],[-30,-8],[-6,-2],[20,-9],[54,-3]],col(scuro(a,.2)),4);
   for(let i=0;i<10;i++){const x=-48+i*10.5+(r()-.5)*6,h=28+r()*44*(1-Math.abs(i-4.5)/9),s=onda(t,r()*6.28,6),p=[[x,-5],[x,-h*.4],[x+s*.5,-h*.7],[x+s,-h]];fuso(p,()=>2.600,col(a),8);
    for(let k=1;k<=10;k++){const[px,py]=bz(p,.12+k*.088),d=k%2?1:-1,R=4.6-Math.abs(k-6)*.22,X=px+d*3.600,c=mix(a,b,k/11);disco(X,py,R,R,col(c));disco(X-R*.3,py-R*.35,R*.32,R*.28,col(chiaro(b,.5)))}}}},
 {n:'Acetabularia',hw:46,bh:100,pal:[['#4a9878','#b8f8d0'],['#6890b0','#d0f0ff'],['#90a860','#f0ffb8']],
  d(r,t,[a,b]){const F=[];for(let i=0;i<13;i++){const u=r()*2-1;F.push([u,42+r()*48*(1-u*u*.4),r()*6.28,9+r()*5])}F.sort((p,q)=>q[1]-p[1]);
   for(const[u,h,ph,R]of F){const e=[u*42+onda(t,ph,5),-h];linea([[u*16,1],[u*22,-h*.55],e],col(a),1.8);const y=e[1];disco(e[0],y,R,R*.45,col(mix(a,b,.5)),u*.25);
    for(let k=0;k<12;k++){const q=k*TAU/12+ph;linea([e,[e[0]+C(q)*R,y+S(q)*R*.45+C(q)*R*u*.12]],col(b),.8)}disco(e[0],y,2.200,1.4,col(scuro(a,.25)))}}}
];

function foglia(x,h,w,piega,s,c,a,b){const p=[[x,3],[x,-h*.45],[x+piega*.4+s*.3,-h*.85],[x+piega+s,-h*(1-Math.abs(piega)/h*.35)]];
 fuso(p,u=>w*(u<.9?1:1-(u-.9)*3),sfuma(x,0,x,-h,scuro(a,.2),c,mix(c,b,.55)),14);linea([bz(p,.1),bz(p,.3),bz(p,.55),bz(p,.75),bz(p,.9)],col(chiaro(c,.25)),.9)}
const PRATI=[
 {n:'Posidonia',hw:55,bh:175,pal:[['#2c6a2c','#a8c848','#24481c'],['#3a7830','#c8b850','#384018'],['#1c6848','#78c878','#104030']],
  d(r,t,[c,b,a]){for(let i=0;i<22;i++){const u=r()*2-1,h=(75+r()*100)*(1-u*u*.3);foglia(u*30,h,6+r()*3,u*42+(r()-.5)*34,onda(t,r()*1.8+i*.1,13),mix(a,c,r()),a,b)}
   for(let i=0;i<26;i++){const x=(r()-.5)*58;linea([[x,3],[x+(r()-.5)*9,-7-r()*16]],col(i%2?'#7a5830':'#a88858'),2)}}},
 {n:'Zostera sottile',hw:52,bh:125,pal:[['#48902c','#d8f070','#2c5c1c'],['#288860','#98f0b0','#105038'],['#809028','#f0e060','#485010']],
  d(r,t,[c,b,a]){for(let i=0;i<48;i++){const u=r()*2-1,h=(45+r()*78)*(1-u*u*.35);foglia(u*44,h,2+r()*1.3,u*22+(r()-.5)*22,onda(t,u*2+r(),15),mix(a,c,r()),a,b)}}},
 {n:'Halophila',hw:56,bh:65,pal:[['#48a038','#c8f080'],['#289878','#a0f0d0'],['#a04858','#f0a0a0']],
  d(r,t,[c,b]){const F=[];for(let i=0;i<30;i++){const u=r()*2-1;F.push([u*50,10+r()*44*(1-u*u*.5),r()*6.28,(r()-.5)*.8])}F.sort((p,q)=>q[1]-p[1]);
   linea([[-52,-1],[-20,-5],[12,-1],[52,-4]],col('#8a7048'),2.600);
   for(const[x,h,ph,k]of F){const s=onda(t,ph,3.500),e=[x+k*h*.5+s,-h];linea([[x,-2],[x,-h*.6],e],col(scuro(c,.2)),1.3);
    for(const d of[-1,1]){const q=-TAU/4+d*.75+k+s*.03,cx=e[0]+C(q)*7,cy=e[1]+S(q)*7;disco(cx,cy,8,4.200,col(mix(c,b,h/70)),q);linea([e,[cx+C(q)*6,cy+S(q)*6]],col(chiaro(b,.3)),.7)}}}}
];

const stelo=(x,h,lean,s)=>[[x,3],[x+lean*.1-s*.3,-h*.35],[x+lean*.6+s*.5,-h*.7],[x+lean+s,-h]];
const angolo=(p,u)=>{const[x,y]=bz(p,u),[x2,y2]=bz(p,u+.02);return Math.atan2(y2-y,x2-x)};
function lama(p,w,t,ph,a,b){const sx=[],dx=[],mezzo=[];for(let i=0;i<=20;i++){const u=i/20,[x,y]=bz(p,u),an=angolo(p,Math.min(.98,u))+TAU/4,h=w*Math.pow(S(u*2.85+.12),.8),k=S(u*22+ph+t*.0018)*w*.16;sx.push([x+C(an)*(h+k),y+S(an)*(h+k)]);dx.push([x-C(an)*(h-k),y-S(an)*(h-k)]);mezzo.push([x,y])}
 g.fillStyle=sfuma(...p[0],...p[3],scuro(a,.15),a,mix(a,b,.6));g.beginPath();sx.concat(dx.slice().reverse()).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill();
 linea(sx,col(chiaro(b,.15)),1);linea(mezzo,col(scuro(a,.2)),1.6);return mezzo}
const ALTE=[
 {n:'Kelp gigante',hw:95,bh:470,pal:[['#7a6818','#d8b840'],['#5a6820','#b8c850'],['#8a5418','#e0a040']],
  d(r,t,[a,b]){base(r,26,16);for(let j=0;j<3;j++){const h=[440,350,270][j]*(.85+r()*.18),p=stelo((j-1)*16+(r()-.5)*8,h,(j-1)*28+(r()-.5)*24,onda(t,j*2.1,24));
    const n=Math.floor(h/27);for(let i=1;i<=n;i++){const u=i/(n+.5),[x,y]=bz(p,u),d=i%2?1:-1,l=46+r()*24-u*14,s=onda(t,i*.7+j,6),bx=x+d*9,by=y-8;
     linea([[x,y],[bx,by]],col(a),1.8);disco(bx,by,4.200,6,col(mix(a,b,.55)),d*.6);disco(bx-1.2,by-2,1.3,1.8,col(chiaro(b,.45)),d*.6);
     lama([[bx,by],[bx+d*l*.3,by-l*.22],[bx+d*l*.7+s,by-l*.3],[bx+d*l+s,by-l*.14]],7,t,i+j,a,b)}
    fuso(p,u=>4.500-u*2.500,col(scuro(a,.25)),24)}}},
 {n:'Laminaria',hw:90,bh:370,pal:[['#6a4818','#c89838'],['#48581c','#a8b848'],['#78381c','#d08048']],
  d(r,t,[a,b]){const F=[];for(let j=0;j<5;j++){const u=(j-2)/2;F.push({u,h:(350-Math.abs(u)*90)*(.72+r()*.3),z:r(),ph:r()*6.28})}F.sort((m,n)=>m.z-n.z);
    for(const f of F){const p=stelo(f.u*12,f.h,f.u*48+(r()-.5)*22,onda(t,f.ph,22)),q=bz(p,.16);fuso([p[0],[p[0][0],q[1]*.4],[q[0],q[1]*.7],q],()=>5,col(scuro(a,.3)),8);
     lama([q,bz(p,.42),bz(p,.72),p[3]],15+r()*7,t,f.ph,mix(scuro(a,.3),a,f.z),b)}
    for(let i=0;i<9;i++){const x=(r()-.5)*44;linea([[0,-12],[x*.6,-6],[x,3]],col(scuro(a,.35)),2.600)}}},
 {n:'Sargasso',hw:80,bh:330,pal:[['#806020','#e0b848'],['#586828','#b0c860'],['#883828','#e89060']],
  d(r,t,[a,b]){base(r,28,15);for(let j=0;j<5;j++){const u=(j-2)/2,h=(310-Math.abs(u)*80)*(.7+r()*.32),p=stelo(u*14,h,u*46+(r()-.5)*30,onda(t,r()*6.28,20));
    fuso(p,v=>3.4-v*2,col(scuro(a,.2)),22);const n=Math.floor(h/15);
    for(let i=2;i<=n;i++){const[x,y]=bz(p,i/n),d=i%2?1:-1,an=-TAU/4+d*(.75+r()*.45)+onda(t,i*.6+j,.12),l=17+r()*11,e=[x+C(an)*l,y+S(an)*l];
     fuso([[x,y],[x+d*l*.25,y-l*.1],[e[0]-d*2,e[1]+5],e],v=>.8+S(v*3.14)*6,col(mix(a,b,r()*.7)),7);linea([[x,y],e],col(scuro(a,.15)),.7);
     if(i%3==0){const bx=x-d*7,by=y-4;linea([[x,y],[bx,by]],col(a),1);disco(bx,by,3.600,3.600,col(mix(a,b,.75)));disco(bx-1,by-1,1.2,1.2,col(chiaro(b,.5)))}}}}},
 {n:'Alga nastro',hw:70,bh:430,pal:[['#28682c','#98d050','#143c20'],['#186858','#70d0a0','#083830'],['#781c38','#e87868','#481028']],
  d(r,t,[c,b,a]){for(let i=0;i<13;i++){const u=r()*2-1,h=(170+r()*240)*(1-u*u*.3),p=stelo(u*34,h,u*58+(r()-.5)*40,onda(t,r()*2+i*.15,26)),w=7+r()*5,cc=mix(a,c,r());
    fuso(p,v=>w*(v<.85?.7+S(v*3.7)*.3:(1-v)*5),sfuma(0,0,0,-h,scuro(cc,.2),cc,mix(cc,b,.6)),24);linea([.08,.25,.4,.55,.7,.85,.95].map(v=>bz(p,v)),col(chiaro(cc,.28)),1)}}}
];

const corpo=f=>{g.globalAlpha=DAVANTI?0:1;f();g.globalAlpha=1};
const OSPITI=[
 {n:'Anemone di Haddon',hw:82,bh:80,pal:[['#584050','#38a878','#d8ff90','#1c5848'],['#604030','#c8a060','#fff0c0','#6a4828'],['#283860','#4878d0','#c8e8ff','#182858'],['#502848','#b858a0','#ffd8f0','#582050']],
  d(r,t,[b,c,tip,solco]){corpo(()=>{colonna(r,32,24,b);disco(0,-29,82,25,col(scuro(c,.25)));disco(0,-32,74,21,col(c));
     for(let i=0;i<22;i++){const q=i/22*TAU;linea([[C(q)*10,-32+S(q)*3],[C(q+.12)*72,-32+S(q+.12)*20]],col(solco),2.200)}});
   const T_=[];for(let i=0;i<230;i++){const q=r()*TAU,d=Math.sqrt(.05+r()*.95);T_.push([C(q)*d*78,-31+S(q)*d*22,r()*6.28,9+r()*9])}T_.sort((m,n)=>m[1]-n[1]);
   for(const[x,y,ph,h]of T_){if(DAVANTI&&y<-24)continue;const e=[x+onda(t,ph,3.500)+x*.07,y-h];fuso([[x,y],[x,y-h*.4],[e[0],e[1]+h*.3],e],()=>4.600,col(mix(c,tip,.12)),5);disco(...e,2.600,2.600,col(tip))}
   corpo(()=>{disco(0,-33,9,4,col(chiaro(b,.35)));disco(0,-33,4.500,1.8,col(scuro(b,.5)))})}},
 {n:'Anemone sebae',hw:72,bh:135,pal:[['#b89878','#e8d8b0','#9848c0'],['#785848','#c8b888','#3878d8'],['#986858','#f0e8d8','#e84890'],['#687858','#b8d890','#7838a8']],
  d(r,t,[b,c,tip]){corpo(()=>{colonna(r,27,38,b);disco(0,-39,42,11,col(scuro(c,.3)))});corona(r,t,46,-40,42,74,9,c,tip)}},
 {n:'Anemone rosa a bolle',hw:66,bh:125,pal:[['#681c38','#e8487c','#ffd8e4'],['#701828','#f06048','#fff0d0'],['#501850','#d850b8','#ffe0ff']],
  d(r,t,[b,c,tip]){corpo(()=>{colonna(r,23,36,b);disco(0,-37,38,10,col(scuro(c,.35)))});corona(r,t,44,-38,38,58,10,c,tip,true)}},
 {n:'Anemone a lunghi tentacoli',hw:78,bh:140,pal:[['#a82818','#b898c8','#f8e8ff'],['#c04818','#98c890','#f0ffe0'],['#901c28','#d8b0a0','#fff0e8']],
  d(r,t,[b,c,tip]){corpo(()=>{colonna(r,25,40,b);disco(0,-41,42,11,col(chiaro(c,.15)));for(let i=-3;i<4;i++)linea([[i*3,-41],[i*12,-42+Math.abs(i)]],col(tip),1.3)});
   const T_=[];for(let i=0;i<28;i++)T_.push({x:(i+.5)/28*2-1,z:r(),l:65+r()*40,ph:r()*6.28});T_.sort((m,n)=>m.z-n.z);
   for(const o of T_){if(DAVANTI&&o.z<.55)continue;const s=onda(t,o.ph,11),x0=o.x*36,y0=-43+o.z*7,e=[o.x*(46+o.l*.5)+s,y0-o.l*(1-Math.abs(o.x)*.75)],cc=mix(scuro(c,.3),c,.3+o.z*.7),p=[[x0,y0],[x0+o.x*16-s*.6,y0-o.l*.6],[e[0]+o.x*4+s,e[1]-20],e];
    fuso(p,u=>8.500*(1-u*.72),col(cc),14);for(let k=1;k<9;k++){const u=k/9.500,[x,y]=bz(p,u),w=8.500*(1-u*.72),an=angolo(p,u)+TAU/4;linea([[x-C(an)*w*.42,y-S(an)*w*.42],[x+C(an)*w*.42,y+S(an)*w*.42]],col(chiaro(cc,.35)),1)}disco(...e,1.8,1.8,col(tip))}}}
];

const FIORI=[
 {n:'Spirografo',hw:55,bh:150,pal:[['#a03020','#f8e8d0'],['#683090','#f0c0ff'],['#b86818','#fff0a0'],['#284880','#c0e8ff']],
  d(r,t,[a,b]){base(r,26,14);for(const[x,h,R]of[[-24,70,25],[22,62,22],[2,112,34]]){const s=onda(t,x*.3,5),cx=x*1.25+s,cy=-h;
    fuso([[x*.4,0],[x*.7,-h*.4],[x*1.25,-h*.7],[cx,cy]],u=>8+u*2,sfuma(x-7,0,x+9,0,'#c8a888','#785848'),12);for(let i=1;i<6;i++){const u=i/6;linea([[x*(.4+u*.8)-4,-h*u],[x*(.4+u*.8)+5,-h*u-1]],col('#5a4030'),1)}
    for(let k=0;k<26;k++){const q=-TAU/4+(k/25-.5)*4.6,l=R*(.85+r()*.25),m=[cx+C(q)*l*.55,cy+S(q)*l*.55-4],e=[cx+C(q)*l+onda(t,k*.5+x,1.6),cy+S(q)*l*.9];linea([[cx,cy],m,e],col(a),1.6);
     for(let j=2;j<9;j++){const u=j/9,px=cx+(e[0]-cx)*u,py=cy+(e[1]-cy)*u-S(u*3.14)*4;linea([[px-S(q)*3,py+C(q)*3],[px+S(q)*3,py-C(q)*3]],col(mix(a,b,j%4<2?.15:.85)),1)}disco(...e,1.3,1.3,col(b))}disco(cx,cy,3.500,3,col(scuro(a,.3)))}}},
 {n:'Giglio di mare',hw:70,bh:125,pal:[['#c82820','#ffd860'],['#282028','#d8e050'],['#188870','#c0ffd8'],['#d86818','#ffe8c0']],
  d(r,t,[a,b]){base(r,30,22);const c0=[0,-30];for(let i=0;i<12;i++){const u=(i-5.500)/5.500,s=onda(t,i*.9,8),l=62+r()*30,e=[u*66+s,-30-l*(1-Math.abs(u)*.62)],p=[c0,[u*14,-30-l*.6],[u*48-s*.4,e[1]-14],e];
    for(let k=2;k<22;k++){const q=k/22,[x,y]=bz(p,q),an=angolo(p,Math.min(.97,q)),L_=11*(1-q*.5);for(const d of[-1,1]){const g_=an+d*1.15;linea([[x,y],[x+C(g_)*L_,y+S(g_)*L_]],col(mix(a,b,k%3?.1:.75)),1.3)}}fuso(p,v=>3.800-v*2.600,col(a),14)}
   for(let i=-3;i<4;i++)linea([c0,[i*7,-22],[i*9,-10]],col(scuro(a,.25)),1.8);disco(0,-31,7,5,col(scuro(a,.15)))}},
 {n:'Penna di mare',hw:40,bh:150,pal:[['#d86828','#ffd0a0'],['#c83860','#ffc0d0'],['#8860b8','#e8d0ff']],
  d(r,t,[a,b]){for(const[x,h]of[[-22,95],[14,140]]){const s=onda(t,x*.2,12),p=[[x,3],[x-3,-h*.35],[x+s*.4,-h*.7],[x+s,-h]];
    for(let k=4;k<19;k++){const q=k/19,[px,py]=bz(p,q),l=23*S(q*2.8+.15);for(const d of[-1,1]){const e=[px+d*l,py-l*.45];fuso([[px,py],[px+d*l*.45,py],[px+d*l*.8,py-l*.15],e],v=>4.500*(1-v*.6),col(mix(a,b,q*.4)),6);
       for(let j=1;j<5;j++){const[x2,y2]=bz([[px,py],[px+d*l*.45,py],[px+d*l*.8,py-l*.15],e],j/4);disco(x2,y2-2.500,1.2,1.2,col(b))}}}
    fuso(p,v=>9-v*6.500,sfuma(x-5,0,x+6,0,chiaro(a,.3),scuro(a,.2)),16)}}}
];

const VENTAGLI=[
 {n:'Alga coda di pavone',hw:50,bh:80,pal:[['#8a6a38','#f0e4c0'],['#5a7a40','#e0f0b8'],['#8a4a48','#f8d0c0']],
  d(r,t,[a,b]){base(r,22,10);for(const[x,R]of[[-24,42],[22,48],[0,70]]){const s=onda(t,x*.2,4);
   for(let i=6;i>0;i--){const q=R*i/6;g.fillStyle=col(mix(i%2?a:scuro(a,.25),b,i===6?.6:0));g.beginPath();g.moveTo(x*.4,0);g.quadraticCurveTo(x+s-q*.9,-q*.5,x+s-q*.65,-q*.85);g.quadraticCurveTo(x+s,-q*1.18,x+s+q*.65,-q*.85);g.quadraticCurveTo(x+s+q*.9,-q*.5,x*.4,0);g.fill()}
   for(let i=-3;i<4;i++)linea([[x*.4,0],[x+s+i*R*.18,-R*.85]],col(scuro(a,.35)),.7)}}},
 {n:'Halimeda',hw:48,bh:105,pal:[['#3a8a40','#b0e870'],['#587828','#d8e880'],['#2a7860','#90e8c0']],
  d(r,t,[a,b]){base(r,22,10);for(let j=0;j<9;j++){let x=(j-4)*8,y=-3;const n=4+r()*5|0,v=(j-4)*.13+(r()-.5)*.4;
   for(let i=0;i<n;i++){x+=S(v)*11+onda(t,j,1.2)*i/n;y-=C(v)*10.5;const c=mix(a,b,i/n*.7);disco(x,y,7,6,col(scuro(c,.3)),v);disco(x-.8,y-.8,5.6,4.6,col(c),v);linea([[x,y+4],[x,y-3]],col(chiaro(c,.3)),.8)}}}}
];

const FAMIGLIE=[
 ['vent','Alga ventaglio','2 specie',VENTAGLI,undefined,'vivo'],
 ['anem','Anemone','4 specie',ANEMONI,'#ff9ad8','vivo'],
 ['coral','Corallo duro','4 specie',DURI,'#ffb0d0','fermo'],
 ['soft','Corallo molle','4 specie',MOLLI,'#a0ffb0','vivo'],
 ['gorg','Gorgonia','3 specie',GORGONIE,'#c890ff','piega'],
 ['sponge','Spugna','3 specie',SPUGNE,undefined,'fermo'],
 ['alga','Alga','5 specie',ALGHE,undefined,'vivo'],
 ['kelp','Alga alta','4 specie',ALTE,undefined,'vivo'],
 ['ospite','Anem. ospite','per i pagliaccio',OSPITI,'#ffb0e0','vivo'],
 ['fiori','Fiori di mare','3 specie',FIORI,'#ffd0a0','vivo'],
 ['posid','Prateria','3 specie',PRATI,undefined,'vivo']
];
const VECCHI={anem1:['anem',0],anem2:['anem',2],anem3:['anem',1],redalg:['alga',0],caul:['alga',3]};
const specieDi=(lista,it,fissa)=>lista[fissa??(it.seed>>>0)%lista.length];
function disegna(it,now,lista,modo,fissa,davanti){
 const sp=specieDi(lista,it,fissa),k=it.size,W2=(sp.hw+75)*k,H2=(sp.bh+35)*k;
 const passo=modo==='vivo'&&now?Math.floor((now+it.seed%9000)/50):0;
 const key=[RS,waterSig(),it.layer,it.seed,k,passo].join();
 const slot=davanti?'_davanti':'_reef';let s=it[slot];
 if(!s||s.key!==key){
  if(!s){s=it[slot]={cv:document.createElement('canvas')}}
  const w=Math.ceil((W2*2)*RS),h=Math.ceil((H2+18*k)*RS),p=s.cv.getContext('2d');
  if(s.cv.width!==w||s.cv.height!==h){s.cv.width=w;s.cv.height=h}else{p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,w,h)}
  s.key=key;s.x0=-W2;s.y0=-H2;
  const r=rng(it.seed+91),c=sp.pal[Math.floor(r()*sp.pal.length)],old=g;
  g=p;L=it.layer;DAVANTI=!!davanti;g.setTransform(RS*k,0,0,RS*k,W2*RS,H2*RS);sp.d(r,passo*50,c);g=old;DAVANTI=false}
 return s}
function disegnaReef(ctx,it,now,lista,modo,fissa){
 const s=disegna(it,now,lista,modo,fissa);ctx.save();if(modo==='piega'&&now)ctx.transform(1,0,onda(now,it.x*.01,.045),1,0,0);drawSprite(ctx,s);ctx.restore()}
function registra(kind,nome,lista,glow,modo,fissa){
 KINDS[kind]={glow,init:it=>{const sp=specieDi(lista,it,fissa);it.hw=sp.hw*.75*it.size;it.bh=sp.bh*it.size},draw:(ctx,it,now)=>disegnaReef(ctx,it,now,lista,modo,fissa)};
 PLANTS.add(kind);SAND_ONLY.add(kind);ITEM_NAMES[kind]=nome;PAINT_SPACING[kind]=undefined;HINTS[kind]='Clicca sul fondale per aggiungere: '+nome+'. Specie e colore cambiano a ogni clic.'}
const REEF={};
for(const[id,nome,,lista,glow,modo]of FAMIGLIE){registra('sea-'+id,nome,lista,glow,modo);REEF['sea-'+id]={lista}}
for(const[old,[id,i]]of Object.entries(VECCHI)){const f=FAMIGLIE.find(f=>f[0]===id);registra('sea-'+old,f[1],f[3],f[4],f[5],i);REEF['sea-'+old]={lista:f[3],fissa:i}}
const origSel=refreshSelUI;
refreshSelUI=function(){origSel();const it=state.selected,f=it&&REEF[it.kind];if(f)document.getElementById('selName').textContent=specieDi(f.lista,it,f.fissa).n};

const ospita=it=>{const f=REEF[it.kind];return !!f&&(f.lista===OSPITI||f.lista===ANEMONI&&specieDi(f.lista,it,f.fissa)!==ANEMONI[3])};
const altezza=it=>it.bh;
const ePagliaccio=s=>CONFIG.fish.species[s.sp].art===1;
function casa(s,dt){
 if(s.state!=='swim'||s.hoop){return}
 const liberi=state.items.filter(ospita);if(!liberi.length){s.host=null;return}
 const viste=liberi.map(it=>it.seed).join();
 if(s.viste!==viste||!liberi.includes(s.host)){
  s.viste=viste;s.nidoT=0;
  const costo=it=>Math.hypot(it.x-s.x,it.y-s.y)+state.fish.filter(o=>o!==s&&o.host===it).reduce((n,o)=>n+(o.shoal===s.shoal?-60:W),0);
  s.host=liberi.reduce((a,b)=>costo(b)<costo(a)?b:a)}
 const h=s.host,alt=altezza(h);s.nidoT=(s.nidoT||0)-dt;
 if(s.nidoT<=0){const giro=Math.random()<.12;s.nidoT=giro?rand(3,6):rand(.8,2.600);
  s.nido=giro?[rand(-190,190),-alt-rand(30,160)]:[rand(-.55,.55)*h.hw,-alt*rand(.35,.85)]}
 s.tx=h.x+s.nido[0];s.ty=h.y+s.nido[1];s.tz=layerIndex(h.layer)*FISH_Z;s.timer=5;
 if(Math.hypot(s.tx-s.x,s.ty-s.y)<70){const k=Math.max(0,1-dt*1.4);s.vx*=k;s.vy*=k}}
const origFoods=drawFoods;
drawFoods=function(ctx,idx){
 if(isSea()){const layer=LAYERS[idx],now=CONFIG.render.stillPlants?0:performance.now();
  for(const it of new Set(state.fish.filter(s=>s.host&&ePagliaccio(s)&&Math.abs(s.x-s.host.x)<s.host.hw*1.6&&s.y>s.host.y-s.host.bh*1.2).map(s=>s.host))){
   if(it.layer!==layer||!state.items.includes(it))continue;const f=REEF[it.kind];
   ctx.save();ctx.translate(it.x,it.y);drawSprite(ctx,disegna(it,now,f.lista,'vivo',f.fissa,true));ctx.restore()}}
 origFoods(ctx,idx)};

const origAmb=updateFish;
updateFish=function(s,dt){const x=s.x,y=s.y;origAmb(s,dt);const a=CONFIG.fish.species[s.sp].art;
 if(a===30){s.x=s.tx=x;s.y=s.ty=groundAt(x,s.depth);s.vx=s.vy=0;
  if(state.fish.some(o=>CONFIG.fish.species[o.sp].art!==30&&o.size*dScale(o)>1.3&&Math.hypot(o.x-x,o.y-s.y+25)<70))s.paura=Math.max(s.paura||0,1);
  s.paura=Math.max(0,(s.paura||0)-dt);s.fuori=clamp((s.fuori??1)+(s.paura?-dt*5:dt*.6),0,1)}
 if((a!==29&&a!==31)||s.state!=='swim'||s.hoop)return;
 const posti=a===29?state.items.filter(i=>i.kind==='sea-gorg'):[...state.items.filter(i=>i.kind==='sea-kelp'||i.kind==='sea-posid'),...state.critters.filter(c=>critterSpec(c).art===18)];
 if(!posti.length)return;
 if(!posti.includes(s.rif)){s.rif=posti[Math.random()*posti.length|0];s.u=rand(-.5,.5);s.v=rand(.35,.75)}
 const h=s.rif,tx=h.x+s.u*(h.hw||50),ty=h.y-(h.bh||70)*s.v+S(performance.now()*.001+s.u*9)*(a===31?5:1),passo=55*dt;
 s.x=x+clamp(tx-x,-passo,passo);s.y=y+clamp(ty-y,-passo,passo);s.vx=s.vy=0;s.tx=tx;s.ty=ty;s.timer=5;
 s.tz=(h.layer!==undefined?layerIndex(h.layer):h.depth)*FISH_Z};
const origVita=updateFish;
updateFish=function(s,dt){const x=s.x,y=s.y;origVita(s,dt);const a=CONFIG.fish.species[s.sp].art;
 if(a===32){s.fiato=(s.fiato??rand(5,20))-dt;if(s.fiato<=0&&s.state==='swim'){const su=H*.14;
   s.y=s.ty=Math.max(su,y-45*dt);s.x=x+(s.flip<0?-12:12)*dt;s.timer=5;
   if(s.y<=su){if(Math.random()<dt*5)bubble(s.x+(s.flip<0?-60:60),s.y-10,2+Math.random()*3);if(s.fiato<-14)s.fiato=rand(20,40)}
   else s.fiato=Math.max(s.fiato,-8)}}
 if(a===33){s.sosta=(s.sosta??rand(4,12))-dt;if(s.sosta<-9)s.sosta=rand(10,22);const ferma=s.sosta<=0;
  if(ferma){s.x=s.tx=x;s.vx=s.vy=0;s.y=s.ty=groundAt(x,s.depth)-fishClearance(s)*.6}s.sab=clamp((s.sab||0)+(ferma?dt*.5:-dt*3),0,1)}
 if(a===34){const posti=state.items.filter(i=>i.kind==='sea-sponge');
  if(!posti.length||s.state!=='swim'||s.hoop){s.tana=null;s.fuori=1;return}
  if(!posti.includes(s.tana))s.tana=posti[Math.random()*posti.length|0];
  const h=s.tana,tx=h.x,ty=h.y-h.bh*.8,p=60*dt;s.x=x+clamp(tx-x,-p,p);s.y=y+clamp(ty-y,-p,p);s.vx=s.vy=0;s.tx=tx;s.ty=ty;s.timer=5;s.tz=layerIndex(h.layer)*FISH_Z;
  s.paura=Math.max(0,(s.paura||0)-dt);const giu=s.paura>0||S(performance.now()*.0007+s.t%9)<-.75;s.fuori=clamp((s.fuori??1)+(giu?-dt*4:dt*1.5),0,1)}};
const origAmbDraw=drawFish;
drawFish=function(ctx,s,now){FUORI=s.fuori??1;ORA=s;origAmbDraw(ctx,s,now);FUORI=1;ORA=null};

const layerOver=(alpha)=>{const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.style.zIndex=1;c.style.opacity=alpha;document.getElementById('shade').after(c);return c};
const bio=layerOver(1),fluo=layerOver(.4),FLUO=['sea-anem','sea-anem1','sea-anem2','sea-anem3','sea-coral','sea-soft','sea-ospite'];
const halo=(b,x,y,r,c)=>{const q=b.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(40,160,255,0)');b.fillStyle=q;b.beginPath();b.arc(x,y,r,0,TAU);b.fill()};
let wasDark=false;
function glowLoop(now){requestAnimationFrame(glowLoop);const dark=isSea()&&!state.lights.on;if(!dark&&!wasDark)return;wasDark=dark;
 const src=document.getElementById('layer-fx'),ctxOf=c=>{if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(c.width/W,0,0,c.height/H,0,0);return x};
 const b=ctxOf(bio),f=ctxOf(fluo);if(!dark)return;const t=now*.001;
 for(const it of state.items)if(FLUO.includes(it.kind)){f.save();f.translate(it.x,it.y);KINDS[it.kind].draw(f,it,now);f.restore()}
 b.globalCompositeOperation='lighter';
 for(const s of state.fish){const a=CONFIG.fish.species[s.sp].art;if(JELLY[a]){lucine(b,s,a,t);continue}if(a!==23)continue;const k=s.size*dScale(s),fl=s.flip<0?-1:1,at=(x,y,r,c)=>halo(b,s.x+x*k*fl,s.y+y*k,r*k,c);
  {const on=Math.max(0,S(t*1.3+s.t%7));for(const y of[-2,3])at(36,y*1.6,7,`rgba(90,200,255,${.55+on*.45})`);for(let i=0;i<8;i++)at(-21+i*3.8,3+i%2*2,2.4,`rgba(110,190,255,${.4+on*.45})`);at(12,0,5,'rgba(90,180,255,.3)')}
 }}
requestAnimationFrame(glowLoop);

const freshTools=TOOLS.slice(),freshCats=CATEGORIES.slice(),ids=CONFIG.fish.species.slice(first);
const seaTools=[...freshTools.filter(t=>t.cat==='basic'||t.cat==='toys'||(t.cat==='decor'&&t.id!=='wood')),
 ...ids.map(p=>({id:'fish-'+p.id,label:p.name,sub:SPEC[p.art][1],cat:p.art<11||p.art>28?'fish':'invert'})),
 ...walkers.map(p=>({id:'crit-'+p.id,label:p.name,sub:SPEC[p.art][1],cat:'invert'})),
 ...FAMIGLIE.map(([id,label,sub])=>({id:'sea-'+id,label,sub,cat:'reef'}))];
const roomFor=(list)=>{let n=0;for(const p of list)for(let i=0,m=p.school?3:1;i<m&&hasRoom('fish');i++,n++)addFish(rand(150,W-150),rand(150,H*.8),CONFIG.fish.species.indexOf(p),randomDepth())};
const walk=n=>{for(const p of walkers)for(let i=0;i<n&&hasRoom('critter');i++)addCritter(rand(150,W-150),undefined,CONFIG.critter.species.indexOf(p),randomDepth(),undefined,{sex:i%2?'m':'f'})};
const reefMix=()=>{const piano=[];for(const[id,,,lista]of FAMIGLIE){const a=rand(0,lista.length)|0;for(let i=0;i<2;i++)piano.push(['sea-'+id,(rand(1,1e8)|0)*lista.length+(a+i)%lista.length])}
 piano.sort(()=>Math.random()-.5);piano.forEach(([kind,seed],i)=>addItem(kind,kind==='sea-kelp'?pick(['back','back','mid']):['back','mid','front'][i%3],60+(W-120)*(i+rand(.1,.9))/piano.length,rand(.75,1.15),seed))};
const rocks=()=>{for(let i=0;i<4;i++)addItem('rock',pick(['back','mid']),rand(120,W-120),rand(.8,1.4));addItem('cave','mid',rand(250,W-250),1.1)};
const seaCats=[
 {id:'reef',label:'Reef',quick:[{label:'Barriera completa',fn:()=>{pushUndo();reefMix()}}]},
 {id:'decor',label:'Arredo',quick:[{label:'Arreda per me',fn:()=>{pushUndo();rocks()}}]},
 {id:'fish',label:'Pesci',quick:[{label:'Tutti i pesci',fn:()=>{pushUndo(true);roomFor(ids.filter(p=>p.art<11||p.art>28))}}]},
 {id:'invert',label:'Invertebrati',quick:[{label:'Tutti gli invertebrati',fn:()=>{pushUndo(true);roomFor(ids.filter(p=>p.art>=11&&p.art<29));walk(2)}}]},
 freshCats.find(c=>c.id==='toys')];
const oScape=randomScape,oPop=populateDefault,oMix=fishMix;
randomScape=function(){if(type==='foresta'){restoreItems([]);state.selected=null;refreshSelUI();semina();return}if(type==='oceano'){restoreItems([]);return}if(!isSea())return oScape();restoreItems([]);state.selected=null;refreshSelUI();rocks();reefMix()};
populateDefault=function(){if(type==='foresta'){pesciPl();return}if(type==='oceano'){for(const g_ of['squali','veloci','altri'])tutti(g_)();return}if(!isSea())return oPop();roomFor(ids);walk(1)};
const oInv=invertMix;
invertMix=function(){if(!isSea()){const all=CONFIG.critter.species.splice(firstC);try{oInv()}finally{CONFIG.critter.species.push(...all)}}};
fishMix=function(){if(!isSea()){const all=CONFIG.fish.species.splice(first);try{oMix()}finally{CONFIG.fish.species.push(...all)}}};
const freshBest=()=>freshBestList??=BESTIARY.slice(),freshGroups=['Pesci','Invertebrati','Anfibi','Piante'];let freshBestList,seaBestList;
const scheda=(t,f,u)=>t+(u?'<br><small>Fonte: <a href="'+u+'" target="_blank" rel="noopener">'+f+'</a></small>':'');
function seaBest(){if(seaBestList)return seaBestList;
 const L=[["tartaruga", "Tartaruga verde", "Chelonia mydas", "È un rettile: deve risalire in superficie per respirare. Mangia soprattutto alghe e piante marine.", "NOAA Fisheries", "https://fisheries.noaa.gov/species/green-turtle"],["razza", "Trigone a macchie blu", "Neotrygon kuhlii", "È stato osservato mentre si copre di sabbia lasciando fuori solo occhi e coda.", "Florida Museum", "https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/bluespotted-stingray"],["bavosa", "Bavosa di Namiye", "Ecsenius namiyei", "Piccola e schiva, si appoggia su coralli e spugne e si infila nelle fessure se disturbata.", "Fishes of Australia", "https://fishesofaustralia.net.au/home/species/1904"],["pigmeo", "Cavalluccio pigmeo", "Hippocampus bargibanti", "Lungo circa 2 cm, vive sulle gorgonie e si mimetizza prendendone il colore.", "Oceana", "https://oceana.org/?p=15969"],
["anguilla", "Anguilla giardiniera", "Heteroconger hassi", "Scava con la coda una tana nella sabbia e, se minacciata, ci si ritira dentro.", "Denver Zoo", "https://denverzoo.org/animals/spotted-garden-eel/"],
["rasoio", "Pesce rasoio", "Aeoliscus strigatus", "Nuota in verticale a testa in giù, spesso in gruppo, e si rifugia tra i coralli o le spine dei ricci.", "Australian Museum", "https://australian.museum/learn/animals/fishes/razorfish-aeoliscus-strigatus-gunther-1860"],["palla", "Pesce palla", "Arothron", "Vari pesci palla Arothron sono velenosi da mangiare. Il pesce palla a macchie nere vive sulle barriere dell’Indo-Pacifico e si nutre di corallo vivo.", "Australian Museum", "https://australian.museum/blackspotted-pufferfish-arothron-nigropunctatus-bloch-schneider-1801"], ["pagliaccio", "Pesce pagliaccio", "Amphiprion", "Vive con un anemone ospite. In gruppo il più grande è la femmina: se muore, il maschio dominante cambia sesso e ne prende il posto.", "National Geographic (dati di G. Allen, Western Australian Museum)", "https://www.nationalgeographic.com/magazine/article/clownfish-anemone-symbiotic-relationship"], ["chirurgo-blu", "Chirurgo blu", "Paracanthurus hepatus", "Erbivoro. I giovani sono giallo vivo e diventano blu crescendo; può raggiungere 25-30 cm.", "Oregon Coast Aquarium", "https://aquarium.org/?p=18896"], ["chirurgo-giallo", "Chirurgo giallo", "Zebrasoma flavescens", "È un importante erbivoro delle barriere coralline, molto pescato alle Hawaii per gli acquari.", "NOAA, studio di E. Schemmel", "https://repository.library.noaa.gov/view/noaa/32596/noaa_32596_DS1.pdf"], ["angelo", "Pesce angelo imperatore", "Pomacanthus imperator", "Il giovane è blu scuro con cerchi bianchi e azzurri, l’adulto ha strisce gialle e blu. Cresce fino a circa 38 cm.", "Australian Museum", "https://australian.museum/emperor-angelfish-pomacanthus-imperator"], ["farfalla", "Pesce farfalla", "Chaetodontidae", "Molte specie hanno macchie o “falsi occhi”. Uno studio su 95 specie indica che sono comparsi di recente e cambiano facilmente nel corso dell’evoluzione.", "Kelley et al., Proceedings of the Royal Society B", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3619473"], ["mandarino", "Pesce mandarino", "Synchiropus splendidus", "Vive nel Pacifico occidentale. Non ha squame: è coperto da un muco maleodorante.", "Smithsonian Ocean", "https://ocean.si.edu/ocean-life/fish/mandarinfish-duo"], ["gramma", "Gramma reale", "Gramma loreto", "Studi sul comportamento descrivono la costruzione del nido e le cure parentali del maschio.", "FishBase, con riferimento ad Asoh e Yoshikawa 1996", "https://www.fishbase.org/summary/5281"], ["damigella", "Damigella blu", "Chrysiptera cyanea", "Piccola damigella di barriera, fino a 8,5 cm, con una fascia scura sul muso.", "Fishes of Australia", "https://fishesofaustralia.net.au/Home/species/334"], ["cardinale", "Cardinale di Banggai", "Pterapogon kauderni", "Vive solo alle isole Banggai, in Indonesia, ed è in pericolo di estinzione. Il maschio cova le uova in bocca.", "Georgia Aquarium", "https://georgiaaquarium.org/animal/banggai-cardinalfish/"], ["scorpione", "Pesce scorpione", "Pterois volitans", "Ha 13 spine velenose sulla pinna dorsale. È diventato invasivo in parti dell’Atlantico occidentale e dei Caraibi.", "Australian Museum", "https://australianmuseum.net.au/common-lionfish-pterois-volitans"], ["cavalluccio", "Cavalluccio marino", "Hippocampus", "È il maschio a portare la gravidanza, in una tasca sul ventre. Cambia colore per mimetizzarsi.", "NOAA", "https://oceanservice.noaa.gov/facts/seahorse.html"], ["murena", "Murena nastro", "Rhinomuraena quaesita", "I giovani sono neri, i maschi blu; le femmine diventano quasi del tutto gialle.", "FishBase", "https://nrm-fishbaselinux01.nrm.se/summary/SpeciesSummary.php?ID=8594"], ["medusa", "Medusa luminosa", "Pelagia noctiluca", "Il suo nome richiama la bioluminescenza. Se disturbata può lasciare una scia di muco luminoso.", "Smithsonian Ocean", "https://ocean.si.edu/node/109153"], ["polpo", "Polpo", "Octopoda", "Ha tre cuori: due spingono il sangue alle branchie, uno al resto del corpo. Vive in genere da uno a tre anni.", "National Wildlife Federation", "https://nwf.org/Educational-Resources/Wildlife-Guide/Invertebrates/Octopuses"], ["seppia", "Seppia", "Sepia", "Ha tre cuori e la pupilla a forma di W. Cambia colore grazie a cellule della pelle chiamate cromatofori.", "Smithsonian Ocean", "https://ocean.si.edu/node/109787"], ["nudibranco", "Nudibranco", "Nudibranchia", "Lumaca di mare senza conchiglia. Molte specie accumulano le sostanze tossiche delle spugne che mangiano e le segnalano con colori vivaci.", "Australian Museum", "https://australian.museum/learn/animals/molluscs/malacology-collection-defensive-colour-in-sea-slugs/"], ["stella", "Stella marina", "Asteroidea", "Cammina su centinaia di pedicelli mossi dall’acqua e molte specie rigenerano le braccia.", "Smithsonian Ocean", "https://ocean.si.edu/ocean-life/invertebrates/echinoderms"], ["riccio", "Riccio di mare", "Echinoidea", "La bocca ha cinque piastre mosse dalla “lanterna di Aristotele”.", "NOAA Ocean Exploration", "https://oceanexplorer.noaa.gov/explorations/03edge/logs/aug27/aug27.html"], ["paguro", "Paguro", "Paguroidea", "L’addome è molle e lo protegge dentro conchiglie vuote. Quando cresce deve cercarne una più grande.", "Australian Museum", "https://australianmuseum.net.au/Hermit-Crab"], ["pulitore", "Gambero pulitore", "Lysmata amboinensis e affini", "Mantiene una “stazione di pulizia” dove toglie ai pesci parassiti e tessuti morti, attirandoli con una danza dondolante.", "Queensland Museum", "https://www.museum.qld.gov.au/learn-and-discover/animals-of-queensland/crustaceans/cleaner-shrimps-and-allies"], ["mantide", "Gambero mantide", "Odontodactylus scyllarus", "Usa una clava per rompere i gusci di granchi e molluschi con colpi potentissimi.", "Natural History Museum, Londra", "https://www.nhm.ac.uk/discover/mantis-shrimps.html"], ["arlecchino", "Granchio arlecchino", "Lissocarcinus orbicularis", "Vive sui cetrioli di mare: lo attirano le saponine, sostanze che respingono molti altri animali.", "Caulier et al., Scientific Reports", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6505676/"], ["calamaro", "Calamaro lucciola", "Watasenia scintillans", "Lungo pochi centimetri, ha centinaia di fotofori. In primavera risale a deporre le uova, famoso nella baia di Toyama.", "bioGraphic, California Academy of Sciences", "https://www.biographic.com/flashes-of-brilliance/"], ["quadrifoglio", "Medusa quadrifoglio", "Aurelia", "Le gonadi a ferro di cavallo si vedono al centro della campana. La sua puntura è lieve.", "Animal Diversity Web, University of Michigan", "https://animaldiversity.org/accounts/aurelia_labiata/"], ["criniera", "Medusa criniera di leone", "Cyanea capillata", "Si sposta soprattutto con le correnti, ma può salire e ridiscendere. La sua puntura è dolorosa.", "Oregon Coast Aquarium", "https://aquarium.org/animals/lions-mane-jellyfish/"], ["cubomedusa", "Cubomedusa", "Cubozoa", "Ha occhi complessi con lente, cornea e retina, pur non avendo un cervello. Il veleno di alcune specie può essere letale.", "Smithsonian Ocean", "https://ocean.si.edu/node/109805"], ["cassiopea", "Cassiopea", "Cassiopea", "La “medusa capovolta”. Nel suo muco ci sono piccole strutture urticanti, le cassiosome.", "National Aquarium", "https://aqua.org/stories/2022-12-05-jellyfish-confidential"], ["atolla", "Medusa abissale Atolla", "Atolla wyvillei", "Il rosso la rende quasi invisibile in profondità. Se attaccata accende girandole blu, un “antifurto” che può richiamare predatori più grandi.", "MBARI", "https://www.mbari.org/?p=83348"]].map(([id,name,latin,t,f,u])=>{const i=SPEC.findIndex(p=>p[0]===id),walk=id in WALK,sp='sea-'+id;return{id:(walk?'critter:':'fish:')+sp,sea:1,group:id==='tartaruga'?'Rettili':i<11||i>28||id==='cavalluccio'||id==='murena'?'Pesci':'Invertebrati',name,latin,type:walk?'critter':'fish',sp,scale:3/SPEC[i][2],facts:[],real:scheda(t,f,u),game:SPEC[i][1][0].toUpperCase()+SPEC[i][1].slice(1)+'.'}});
 const R=[['vent','Alghe a ventaglio','Padina, Halimeda','Informazioni non ancora inserite: non ho una fonte verificata.','',''],["anem", "Anemoni", "Actiniaria", "Polipi ancorati al fondo, con tentacoli urticanti intorno alla bocca. Alcuni ospitano i pesci pagliaccio.", "Smithsonian Ocean", "https://ocean.si.edu/node/109363"], ["coral", "Coralli duri", "Scleractinia", "Colonie di polipi con uno scheletro di carbonato di calcio. In acque basse molti vivono grazie ad alghe simbionti, le zooxantelle.", "Smithsonian Ocean", "https://ocean.si.edu/node/109802"], ["soft", "Coralli molli", "Octocorallia", "I polipi hanno otto tentacoli e la colonia non costruisce il duro scheletro dei coralli costruttori.", "Smithsonian National Zoo", "https://nationalzoo.si.edu/index.php/animals/corals-and-sea-anemones-anthozoa"], ["gorg", "Gorgonie", "Octocorallia", "Hanno uno scheletro flessibile con un asse di gorgonina; i polipi hanno otto tentacoli.", "Florida Fish and Wildlife Research Institute", "https://myfwc.com/research/habitat/coral/news-information/what-are-corals/"], ["sponge", "Spugne", "Porifera", "Animali antichi: l’acqua che attraversa il corpo porta loro cibo e ossigeno.", "NOAA Ocean Exploration", "https://oceanexplorer.noaa.gov/?p=1817"]].concat([['fiori','Fiori di mare','Spirografo e giglio di mare','Informazioni non ancora inserite: non ho una fonte verificata.','','']]).map(([id,name,latin,t,f,u])=>({id:'plant:sea-'+id,sea:1,group:'Coralli e spugne',name,latin,type:'plant',kind:'sea-'+id,scale:1,facts:[],real:scheda(t,f,u),game:'Si aggiunge dalla categoria Reef.'}));
 return seaBestList=L.concat(R)}
function libro(){freshBest();if(type==='foresta'){BESTIARY.splice(0,BESTIARY.length,...plBest,...freshBestList.filter(e=>e.group==='Anfibi'||e.group==='Piante'));BEST_GROUPS.splice(0,BEST_GROUPS.length,'Pesci','Anfibi','Piante');currentEntry=null;return}BESTIARY.splice(0,BESTIARY.length,...(type==='oceano'?oceanBest:isSea()?seaBest():freshBestList));BEST_GROUPS.splice(0,BEST_GROUPS.length,...(type==='oceano'?['Pesci']:isSea()?['Pesci','Rettili','Invertebrati','Coralli e spugne']:freshGroups));currentEntry=null}
function menus(){libro();if(type==='foresta'){TOOLS.splice(0,TOOLS.length,...plStrumenti());CATEGORIES.splice(0,CATEGORIES.length,...plCats());state.cat='plants';return}TOOLS.splice(0,TOOLS.length,...(type==='oceano'?oceanTools:isSea()?seaTools:freshTools));CATEGORIES.splice(0,CATEGORIES.length,...(type==='oceano'?oceanCats:isSea()?seaCats:freshCats));state.cat=type==='oceano'?'squali':isSea()?'reef':'plants'}
function hide(){const off={water:['tannini','verde'],sand:['soil','fiume'],backdrop:['radici','giungla']};
 for(const[k,v]of Object.entries(off))for(const id of v)document.querySelectorAll(`#${k}Chips [data-id="${id}"]`).forEach(b=>b.hidden=type!=='dolce'&&type!=='foresta');
 for(const[id,t]of[['scogliera','marino'],['blu','oceano'],['mangrovie','foresta']])document.querySelectorAll(`#backdropChips [data-id="${id}"]`).forEach(b=>b.hidden=type!==t);
 document.querySelectorAll('[data-pick]').forEach(b=>b.hidden=type!=='dolce'&&b.dataset.pick!=='fish')}
function setType(t){const changed=t!==type;type=t;localStorage.setItem(TYPE_KEY,t);menus();buildToolPalette();selectTool('move');hide();
 if((changed||fresh)&&type==='foresta'){undoStack.length=0;state.water='tannini';state.sand='soil';state.backdrop='mangrovie';tintCache.clear();rebuildSand();syncLookUI();refreshChips()}else if(changed||fresh){undoStack.length=0;state.water=type!=='dolce'?'profonda':CONFIG.water.default;state.sand=type!=='dolce'?'corallina':CONFIG.sand.default;state.backdrop=type==='oceano'?'blu':type==='marino'?'scogliera':CONFIG.backdrop.default;tintCache.clear();rebuildSand();syncLookUI();refreshChips()}
 rebuildBackdrop();hide();fresh=false;save()}
const box=document.createElement('dialog');box.style.cssText='border:0;border-radius:14px;padding:24px;max-width:320px;background:var(--panel);color:var(--ink);text-align:center';
box.innerHTML='<h2 tabindex="-1" autofocus style="outline:none">Che acquario vuoi?</h2><p>La vasca è vuota: scegli l’acqua.</p><div style="display:grid;grid-template-columns:130px 130px;justify-content:center;gap:12px;margin-top:18px"><button type="button" class="btn primary" style="width:130px;grid-column:auto" data-t="dolce">Acqua dolce</button><button type="button" class="btn primary" style="width:130px;grid-column:auto" data-t="marino">Marino</button><button type="button" class="btn primary" style="width:130px;grid-column:auto" data-t="foresta">Foresta pluviale</button><button type="button" class="btn primary" style="width:130px;grid-column:auto" data-t="oceano">Alto mare</button></div>';
document.body.appendChild(box);
box.addEventListener('cancel',e=>e.preventDefault());
box.onclick=e=>{const t=e.target.dataset.t;if(t){box.close();setType(t)}};
let wasEmpty=false;
const watch=()=>{const e=isTankEmpty();if(e&&!wasEmpty&&!box.open)box.showModal();wasEmpty=e};
/* Alto mare e pluviali. forma: t tonno, s squalo, h martello, b spada, v vela, d alto, l lungo, o carangide, m manta, r razza, u luna, f volante, k remora */
const OCEANO=`Squalo bianco,Carcharodon carcharias,s,567,89a,eee,0,2.6
Squalo tigre,Galeocerdo cuvier,s,566,899,eed,1,2.5
Squalo mako,Isurus oxyrinchus,s,147,48c,eef,0,2.3
Verdesca,Prionace glauca,s,136,37b,def,0,2.3
Squalo seta,Carcharhinus falciformis,s,554,887,ddc,0,2.2
Squalo longimano,Carcharhinus longimanus,s,653,a86,eed,0,2.3
Squalo volpe,Alopias vulpinus,s,345,678,eee,0,2.4
Squalo balena,Rhincodon typus,s,245,468,cdd,2,2.8
Squalo elefante,Cetorhinus maximus,s,443,776,bba,0,2.7
Smeriglio,Lamna nasus,s,345,567,eee,0,2.1
Squalo grigio,Carcharhinus plumbeus,s,655,987,eed,0,2
Squalo martello smerlato,Sphyrna lewini,h,665,998,eed,0,2.3
Grande squalo martello,Sphyrna mokarran,h,554,876,ddc,0,2.5
Squalo martello comune,Sphyrna zygaena,h,455,788,eee,0,2.3
Manta gigante,Mobula birostris,m,123,234,eee,0,2.7
Manta di barriera,Mobula alfredi,m,222,345,ddd,2,2.5
Mobula mediterranea,Mobula mobular,m,235,457,dde,0,2
Trigone viola,Pteroplatytrygon violacea,r,324,546,879,0,1.5
Aquila di mare maculata,Aetobatus narinari,r,234,345,eee,2,2
Pesce luna,Mola mola,u,678,9ab,dde,2,2.4
Pesce luna coda appuntita,Masturus lanceolatus,u,567,89a,cdd,0,2.3
Pesce spada,Xiphias gladius,b,235,568,cde,0,2.3
Marlin blu,Makaira nigricans,v,126,26a,dee,1,2.4
Marlin nero,Istiompax indica,b,124,357,ccd,0,2.4
Marlin striato,Kajikia audax,b,236,47a,dde,1,2.2
Pesce vela,Istiophorus platypterus,v,138,38b,cde,1,2.1
Aguglia imperiale,Tetrapturus belone,b,246,58a,dee,0,1.8
Tonno rosso,Thunnus thynnus,t,135,468,dde,4,2.1
Tonno pinna gialla,Thunnus albacares,t,146,6a8,eee,4,1.8
Tonno obeso,Thunnus obesus,t,135,579,dde,4,1.8
Alalunga,Thunnus alalunga,t,147,69b,eef,0,1.4
Tonno pinna nera,Thunnus atlanticus,t,234,678,ddd,0,1.2
Tonnetto striato,Katsuwonus pelamis,t,235,579,eef,3,1
Alletterato,Euthynnus alletteratus,t,145,68a,eee,3,1.1
Tombarello,Auxis thazard,t,234,568,dde,3,.9
Palamita,Sarda sarda,t,257,79b,eee,3,1.1
Sgombro,Scomber scombrus,t,165,7ab,eee,1,.8
Lanzardo,Scomber colias,t,475,9bb,eee,2,.8
Wahoo,Acanthocybium solandri,l,147,58b,dde,1,1.8
Barracuda,Sphyraena barracuda,l,465,abb,eee,1,1.7
Barracuda boccagialla,Sphyraena viridensis,l,564,aa8,eed,1,1.3
Aguglia,Belone belone,l,176,8cb,eee,0,1
Costardella,Scomberesox saurus,l,157,8bc,eef,0,.8
Lampuga,Coryphaena hippurus,d,176,db2,fe8,2,1.7
Lampuga pompilus,Coryphaena equiselis,d,165,9b5,eda,2,1.2
Pesce re,Lampris guttatus,d,357,d55,e99,2,2
Fanfaro,Naucrates ductor,o,246,9ab,dee,1,.9
Ricciola,Seriola dumerili,o,465,ab9,eee,0,1.6
Ricciola australe,Seriola lalandi,o,255,8aa,eee,4,1.6
Seriola del Pacifico,Seriola rivoliana,o,554,a97,edd,0,1.4
Carango gigante,Caranx ignobilis,o,345,89a,cdd,2,1.8
Carango occhione,Caranx sexfasciatus,o,245,9ab,eee,0,1.2
Carango pinna blu,Caranx melampygus,o,167,6aa,dee,2,1.3
Leccia,Lichia amia,o,354,9a9,eee,0,1.6
Sugarello,Trachurus trachurus,o,365,abb,eee,0,.8
Corridore arcobaleno,Elagatis bipinnulata,o,176,dc4,eee,3,1.3
Sardina,Sardina pilchardus,o,267,bcd,eef,0,.6
Acciuga,Engraulis encrasicolus,l,256,abc,eee,3,.55
Aringa,Clupea harengus,o,247,abd,eef,0,.7
Pesce castagna,Brama brama,d,223,556,889,0,1.1
Cernia di fondale,Polyprion americanus,d,333,556,99a,0,1.7
Pesce volante,Exocoetus volitans,f,135,79c,eef,0,.8
Rondine di mare,Cheilopogon heterurus,f,246,8ac,eee,0,.9
Remora,Remora remora,k,333,556,889,0,1`.split('\n').map(r=>r.split(','));
const PLUVIALI=[["Piranha rosso","Pygocentrus nattereri","o","556","99a","e43",0,1.2,{}],["Tambaqui","Colossoma macropomum","o","342","785","221",0,1.9,{}],["Discus","Symphysodon","d","a43","d83","fb5",0,1.2,{}],["Scalare","Pterophyllum scalare","d","889","ccc","eee",0,1.1,{}],["Oscar","Astronotus ocellatus","d","221","532","d62",0,1.5,{}],["Ciclide pavone","Cichla","o","462","cb3","fd6",0,1.6,{}],["Neon","Paracheirodon innesi","o","354","9ab","d33",0,0.6,{}],["Cardinale tetra","Paracheirodon axelrodi","o","543","a55","d22",0,0.6,{}],["Tetra limone","Hyphessobrycon pulchripinnis","o","884","cc7","eeb",0,0.7,{}],["Pesce accetta","Gasteropelecus","f","678","bcd","eee",0,0.7,{}],["Pesce matita","Nannostomus","l","642","a85","ec9",0,0.6,{}],["Luccio d'acqua dolce","Boulengerella","l","465","9aa","dde",0,1.4,{}],["Arowana asiatica","Scleropages formosus","l","742","c83","ea5",0,1.9,{}],["Razza leopoldi","Potamotrygon leopoldi","r","111","222","eee",1,1.5,{}],['Arapaima','Arapaima gigas','l','354','687','c98',4,2.5,{aria:1}],['Arowana argentata','Osteoglossum bicirrhosum','l','687','bcb','eed',2,2,{salta:1}],['Razza di fiume','Potamotrygon motoro','r','432','765','ba8',2,1.6,{sabbia:1}]];
const oltre=[];
/* per forma: mezza lunghezza, dorso, ventre, altezza peduncolo, apertura coda */
const FORME={t:[25,10,10,1.6,13],s:[29,7,7,1.8,13],h:[29,7,7,1.8,13],b:[25,7,6,1.6,13],v:[25,7,6,1.6,13],d:[23,13,9,2,11],l:[30,4.6,4.6,1.8,8],o:[23,9.5,8.5,1.8,11],f:[22,5,5,2,11],k:[26,4,4,2,7]};
function oceanico(sp,s,P){const[n,,f,bk,md,bl,pat]=sp,back='#'+bk,mid='#'+md,belly='#'+bl,w=S(T*(f==='s'||f==='h'?3.5:5))*2,is=(...x)=>x.some(v=>n.includes(v));
 const punti=(q,c,x,y,a,b,r)=>{for(let i=0;i<q;i++)dot(x+(i*37%101)/101*a,y+(i*53%97)/97*b,r,c)};
 const al=(d,c=mid,r,base)=>aletta(d,c,'rgba(0,0,0,.35)',.5,r,base);
 if(f==='m'){const a=S(T*1.6)*9,aq=0;taper([-16,0],[-28,1],[-36,w],[-48,w*2],2,.4,back);
  al(`M8 -5C2 -9 -1 ${-22-a} -12 ${-30-a}C-9 ${-18-a*.5} -12 -9 -19 -1L0 0Z`,back);
  const c='M15 -4C6 -9 -8 -7 -19 0C-8 7 6 9 15 5Q18 1 15 -4Z';
  al(`M9 4C4 10 1 ${22+a} -13 ${31+a}C-8 ${18+a*.5} -12 9 -18 2Z`,mid);busto(c,9,back,back,belly,()=>{ov(3,8,17,5,belly,0,0);ov(2,-4,5,2,belly,.3,0);if(pat)punti(16,belly,-12,-7,24,10,.9)},6);
  for(const d of[-1,1])al(`M14 ${d*3}Q22 ${d*3} 23 ${d*7}Q19 ${d*8} 17 ${d*5}L13 ${d*5}Z`,back);
  eye(12,-4,1.5);for(let i=0;i<4;i++)st(`M${7-i*3} 4q-2 1.5 -1 3`,'rgba(0,0,0,.4)',.6);return}
 if(f==='r'){const aq=is('Aquila');taper([-15,0],[-27,1],[-37,w],[-52,w*2],2,.3,back);
  const c=aq?`M20 0Q14 -6 7 -7C2 -13 -4 ${-19-w*2} -13 ${-22-w*2}Q-8 -9 -16 0Q-8 9 -13 ${22+w*2}C-4 ${19+w*2} 2 13 7 7Q14 6 20 0Z`:`M21 0C15 -8 6 ${-13-w} -5 ${-13-w}Q-14 -8 -17 0Q-14 8 -5 ${13+w}C6 ${13+w} 15 8 21 0Z`;
  busto(c,14,back,mid,back,()=>{if(pat)for(let i=0;i<34;i++){const x=-12+i*29%29,y=-16+i*17%33;ov(x,y,1.5,1.2,'rgba(0,0,0,0)',0,0);g.strokeStyle=belly;g.lineWidth=.7;g.beginPath();g.arc(x,y,1.3,0,TAU);g.stroke()}st('M17 0L-15 0','rgba(0,0,0,.35)',1.4)},9);
  for(const d of[-1,1]){eye(13,d*3.5,1.7);ov(9,d*3.8,1.3,.8,'#111',0,0)}shape('M-18 -1l-7 -.5 6 2Z',belly);
  const q=s?.sab||0;if(q){g.globalAlpha=q;ov(-2,4,22,7,'#cbb48c',0,0);punti(50,'#8a7450',-22,0,40,10,.9);g.globalAlpha=1}return}
 if(f==='u'){const coda=is('appuntita');al(`M-3 -13Q${-6+w} -27 ${-13+w} -36Q-14 -24 -12 -13Z`,back,5,[-7,-13,4,4.7]);al(`M-3 13Q${-6-w} 27 ${-13-w} 36Q-14 24 -12 13Z`,back,5,[-7,13,1.6,2.3]);
  const c='M19 2C19 -5 14 -8 13 -10C8 -17 -2 -18 -9 -15Q-13 -13 -13 -9Q-17 -6 -14 -3Q-18 0 -14 3Q-17 6 -13 9Q-13 13 -9 15C-2 18 9 16 14 10Q19 7 19 2Z';
  if(coda)al('M-13 -4L-25 1 -13 5Z',mid);busto(c,18,back,mid,belly,()=>{punti(60,'rgba(255,255,255,.22)',-15,-17,32,34,.9);st('M-10 -13Q-7 0 -10 13','rgba(0,0,0,.25)',1)},4);
  ov(2,3,2,4,back,-.4);eye(10,-3,2.6);ov(19,3,1.2,1.8,'#2a1a1a');return}
 const[a,ht,hb,p,sp_]=FORME[f],sq=f==='s'||f==='h',balena=is('balena'),elef=is('elefante'),bill=f==='b'||f==='v',dolph=n.startsWith('Lampuga'),re=is('Pesce re'),tonno=f==='t';
 let H=ht,B=hb;if(re){H=17;B=14}if(balena){H=9;B=8}if(is('Piranha','Tambaqui','Discus','Scalare','Oscar')){H=15;B=13}if(is('Sardina','Acciuga','Aringa')){H=6;B=6}if(is('Cernia','Pesce castagna')){H=12;B=11}if(is('Verdesca','Barracuda','Acciuga')){H*=.85;B*=.85}if(is('bianco','toro')){H=9;B=9}
 const giallo=is('pinna gialla'),fc=re?'#d8342c':giallo?'#f0c828':mid;
 /* coda */
 g.save();g.translate(-a+1,0);
 if(sq&&!balena&&!elef){const L=is('volpe')?34:13;al(`M2 -2C-4 -4 ${-L*.6} ${-L*.6+w} ${-L} ${-L+w}Q${-L*.7} ${-L*.45+w} -6 ${w*.5}Q-8 4 ${-10} ${9+w}Q-4 7 2 2Z`,back)}
 else if(sq||tonno||bill){const t=sp_;al(`M3 -2C-3 -3 -8 ${-t*.6+w} -13 ${-t+w}Q-5 ${-t*.35+w} -5 ${w*.5}Q-5 ${t*.35+w} -13 ${t+w}C-8 ${t*.6+w} -3 3 3 2Z`,back)}
 else if(f==='d'||f==='o'||f==='f'){const t=sp_,c=dolph?belly:fc;al(`M3 -2C-3 -3 -7 ${-t*.7+w} -13 ${-t+w}Q-7 ${-t*.3+w} -5 ${w}Q-7 ${t*.3+w} ${f==='f'?-16:-13} ${t+(f==='f'?5:0)+w}C-7 ${t*.7+w} -3 3 3 2Z`,c,7,[3,0,2.5,3.8])}
 else al(`M3 -2L-9 ${-sp_+w}Q-6 ${w} -9 ${sp_+w}L3 2Z`,back,6,[3,0,2.5,3.8]);
 g.restore();
 /* dorsali e anale */
 if(sq){const D=is('Grande squalo')?17:balena?7:is('longimano')?12:11,tip=is('longimano');
  al(`M7 ${-H+1}Q4 ${-H-D*.8} ${tip?-2:-3} ${-H-D}Q${tip?-9:-5} ${-H-D*.7} -7 ${-H+1}Z`,back);
  if(tip)ov(-3,-H-D+2.5,2.6,2,'#f4f0e6',0,0);al(`M-15 ${-H*.6}l-2 -4 -3 4Z`,back);al(`M-15 ${B*.6}l-3 4 -2 -4Z`,mid);al(`M-4 ${B-1}l-5 5 0 -5Z`,mid)}
 else if(f==='v')al(`M16 ${-H+2}C13 ${-H-14} 4 ${-H-21} -3 ${-H-17}C-8 ${-H-20} -15 ${-H-14} -17 ${-H+3}Z`,back,11,[0,-H+4,3.5,5.9]),punti(14,'rgba(10,15,40,.6)',-11,-H-13,22,11,.9);
 else if(is('spada'))al(`M9 ${-H+1}Q5 ${-H-12} -6 ${-H-17}Q0 ${-H-7} -1 ${-H+1}Z`,back);
 else if(f==='b')al(`M13 ${-H+2}Q11 ${-H-10} 7 ${-H-12}Q3 ${-H-3} -16 ${-H*.5}L0 ${-H+2}Z`,back,8,[2,-H+3,3.6,5.5]);
 else if(dolph)al(`M19 ${-H*.7}Q10 ${-H-9} -4 ${-H-5}Q-16 ${-H} -20 -3L-4 ${-H*.5}Z`,back,14,[0,0,3.6,5.6]);
 else if(f==='l')al(`M-9 ${-H+1}l-4 -5 -7 5Z`,back),al(`M-10 ${B-1}l-4 5 -6 -5Z`,mid),is('Barracuda')&&al(`M9 ${-H+1}l-4 -6 -3 6Z`,back);
 else if(f!=='k'){const D=re?6:5;al(`M9 ${-H+1}Q5 ${-H-D} 1 ${-H-D}L-2 ${-H+1}Z`,re?fc:back,5,[3,-H+2,4,5.2]);
  const L=giallo?12:6;al(`M-3 ${-H+1}Q-6 ${-H-L*.7} ${-8-L*.6} ${-H-L}Q-9 ${-H-2} -13 ${-H*.55}Z`,fc);al(`M-3 ${B-1}Q-6 ${B+L*.7} ${-8-L*.6} ${B+L}Q-9 ${B+2} -13 ${B*.55}Z`,fc)}
 /* corpo */
 const m=a,ny=bill||sq?0:1,fr=balena||is('elefante'),muso=fr?`C${a} ${-H*.9} ${a*.6} ${-H} ${a*.2} ${-H}`:dolph?`C${a} ${-H*.9} ${a*.75} ${-H*1.1} ${a*.35} ${-H}`:`C${a*.82} ${-H*.55} ${a*.5} ${-H} ${a*.12} ${-H}`;
 const c=`M${m} ${ny}${muso}C${-a*.35} ${-H} ${-a*.65} ${-p*1.4} ${-a} ${-p}L${-a} ${p}C${-a*.65} ${p*1.4} ${-a*.35} ${B} ${a*.12} ${B}C${a*.55} ${B} ${a*.85} ${B*.55} ${m} ${fr?4:ny}Z`;
 busto(c,H,back,sq?back:mid,sq?mid:belly,()=>{
  if(sq){const y=balena?3:1;g.fillStyle=belly;g.fill(pf(`M${a+2} ${y+1}Q${a*.5} ${y-1} ${a*.2} ${y+2}T${-a*.45} ${y}T${-a} ${p}V30H${a+2}Z`))}
  if(balena){for(let x=-22;x<22;x+=6){st(`M${x} -12V1`,'rgba(255,255,255,.3)',.5);for(let y=-7;y<2;y+=3.5)dot(x+3,y,.8,'rgba(255,255,255,.85)')}}
  else if(is('tigre'))for(let x=-20;x<13;x+=4.5)st(`M${x} ${-H}q-2 ${H*.5} .5 ${H}`,'rgba(20,30,35,.55)',1.5);
  else if(is('Sgombro','Lanzardo'))for(let x=-21;x<13;x+=3.6)st(`M${x} ${-H}q3 2 0 4t1 4`,'rgba(5,30,35,.7)',1.2);
  else if(is('Palamita','Alletterato'))for(let x=-19;x<6;x+=4)st(`M${x} ${-H}q4 3 9 ${H*.7}`,'rgba(10,20,40,.55)',1.1);
  else if(is('Tonnetto','Corridore'))for(let i=0;i<4;i++)st(`M${-a} ${i}Q0 ${i*3} ${a*.45} ${i*2.3-1}`,i<2&&is('Corridore')?'#1868d8':'rgba(10,20,45,.5)',1.1);
  else if(is('Neon','Cardinale'))st(`M${a*.8} -2Q0 -3 ${-a*.6} 0`,'#3ad8f4',2.6);
  else if(is('Fanfaro','Discus','Scalare','Ciclide pavone'))for(let x=-18;x<15;x+=6.5)st(`M${x} -14V14`,'rgba(10,20,50,.7)',3);
  else if(is('Barracuda','Wahoo','striato'))for(let x=-20;x<13;x+=4.2)st(`M${x} ${-H}l-1.5 ${H*1.1}`,'rgba(15,35,55,.45)',1.4);
  else if(dolph||re)punti(36,re?'rgba(255,255,255,.85)':'rgba(20,90,160,.7)',-a+4,-H,a*1.6,H*1.6,re?1:.7);
  if(!sq&&H<11)st(`M${a*.3} -1Q0 -2 ${-a} 0`,'rgba(255,255,255,.4)',.7);
  if(f==='o'&&!is('Fanfaro'))for(let i=0;i<9;i++)st(`M${-a+2+i*2.4} -1l1 2`,'rgba(40,50,50,.55)',.8)},sq?14:a*.42);
 if(tonno)for(let i=0;i<5;i++)for(const d of[-1,1]){const x=-12-i*2.5,y=d*(H*.55-i*H*.09);al(`M${x} ${y}l-2.5 ${d*2.2} -.3 ${-d*1.8}Z`,'#f0c828')}
 /* rostro, testa, pinne pettorali */
 if(bill){const sw=is('spada');shape(sw?`M${a-3} -1.800L${a+22} .5 ${a-3} 1.600Z`:`M${a-4} -2L${a+17} -.3 ${a+17} .5 ${a-4} 1.800Z`,back);st(`M${a-7} 3L${a+(sw?3:1)} 1`,'#1a1a28',.7)}
 if(is('Aguglia','Costardella')&&f==='l'){al(`M${a-3} -1.500L${a+15} .5 ${a-3} 1Z`,mid);al(`M${a-3} 1.500L${a+14} 1.800 ${a-3} 3Z`,belly)}
 if(f==='f'){const b=S(T*9)*3;al(`M8 0C-4 ${-12+b} -14 ${-22+b} -27 ${-23+b}Q-17 -8 -3 3Z`,mid,9,[8,0,3.4,4.3]);al(`M-5 ${B-1}Q-12 ${B+8} -19 ${B+9}L-11 ${B-2}Z`,mid)}
 else if(f!=='k'){const L=sq?(is('longimano')?19:balena?17:13):is('Alalunga')?24:8,x=sq?7:8,y=sq?B*.6:2;
  al(`M${x+2} ${y}Q${x} ${y+L*.6} ${x-L*.75} ${y+L*.75}Q${x-L*.3} ${y+L*.25} ${x-4} ${y}Z`,sq?back:fc);if(is('longimano'))ov(x-L*.65,y+L*.66,2.2,1.6,'#f4f0e6',.7,0)}
 if(f==='h'){const sm=is('smerlato')?1.6:0;al(`M${a-8} -3Q${a-1} -6 ${a+5} -11Q${a+9} -10 ${a+7} -6Q${a+4-sm} -2 ${a+7} 1Q${a+9} 6 ${a+4} 7Q${a-2} 2 ${a-8} 3Z`,back);eye(a+6,-8.5,1.5);st(`M${a-5} 4q-2 2 -5 1`,'#222',.8)}
 else if(balena){eye(a-4,-1,1.1);st(`M${a} 2Q${a-4} 3.500 ${a-9} 2`,'#101820',1.2)}
 else if(elef){ov(a-4,3,4,5.5,'#2a1a20',-.2);st(`M${a-7} 0q3 3 1 7`,'#c8a8a0',.6);eye(a-6,-3,1.2)}
 else{eye(a*.72,-H*.18,re||dolph?2.5:sq?1.5:2,sq?'#222':'#e8eef2');
  st(sq?`M${a-3} 2.500q-4 3 -8 1`:`M${a} 1.500q-3 1.500 -${is('Acciuga','Barracuda')?9:5} 1`,'rgba(20,20,30,.75)',.7);
  if(sq&&is('bianco','mako','tigre'))for(let i=0;i<4;i++)shape(`M${a-5-i*1.6} ${3+i*.4}l-.6 1.8 -1 -1.600Z`,'#fff')}
 if(sq)for(let i=0;i<5;i++)st(`M${13-i*2.2} ${-H*.35}q-1.500 ${H*.35} 0 ${H*(elef?1.2:.7)}`,'rgba(0,0,0,.4)',elef?.9:.6);
 if(f==='k'){ov(a*.62,-3.200,8,2,'#778',0,1);for(let i=0;i<8;i++)st(`M${a*.34+i*1.9} -4.800v3`,'#223',.6);st(`M10 0L${-a} 0`,'rgba(230,235,240,.6)',1.4)}}
const registraOc=(sp,extra,pref,i)=>{const id=pref+i,grey={back:'#888888',body:'#888888',belly:'#888888',fin:'#888888'},size=+sp[7],fondo=extra.sabbia;
 const P={id,name:sp[0],kind:id,oc:sp,size,speed:size<1?[35,60]:[18,40],weight:0,zone:fondo?[.9,1]:[.15,.75],school:size<1,bottom:fondo,...extra,bodies:[grey],patterns:[{kind:'plain',weight:1}]};
 CONFIG.fish.species.push(P);FISH_SHAPES[id]={L:60,hT:10,hB:10,tail:[9,10,.6],eye:[20,-2,2],ring:'#e8eef2',wag:1};HINTS['fish-'+id]='Clicca nella vasca per aggiungere: '+P.name+'.';return P};
const gruppo=sp=>'shmr'.includes(sp[2])?'squali':'bvtl'.includes(sp[2])?'veloci':'altri';
const voce=(P,sea)=>({id:'fish:'+P.id,sea,group:'Pesci',name:P.name,latin:P.oc[1],type:'fish',sp:P.id,scale:2.4/P.size,facts:[],real:'Informazioni non ancora inserite: non ho una fonte verificata.',game:P.aria?'Risale a respirare.':P.salta?'Scatta in superficie per prendere insetti.':P.sabbia?'Si copre di sabbia.':'Vive in '+(sea?'alto mare.':'vasca.')});
const oceanTools=[...freshTools.filter(t=>t.cat==='basic'||t.cat==='toys')],oceanBest=[];
OCEANO.forEach((sp,i)=>{const P=registraOc(sp,{manta:sp[2]==='m',luna:sp[2]==='u',remora:sp[2]==='k'},'oc-',i);oltre.push(P);oceanTools.push({id:'fish-'+P.id,label:P.name,sub:sp[1],cat:gruppo(sp)});oceanBest.push(voce(P,1))});
const plTools=[],plBest=[],plSpecie=[];
PLUVIALI.forEach((sp,i)=>{const P=registraOc(sp,sp[8],'pl-',i);plTools.push({id:'fish-'+P.id,label:P.name,sub:sp[1],cat:'fish'});plBest.push(voce(P));plSpecie.push(P)});
const tutti=g_=>()=>{pushUndo(true);for(const P of oltre)if(gruppo(P.oc)===g_&&hasRoom('fish'))addFish(rand(150,W-150),rand(100,H*.7),CONFIG.fish.species.indexOf(P),randomDepth())};
/* Sargasso: alga bruna che galleggia in alto mare */
KINDS.sargasso={floating:true,init:it=>{it.hw=55*it.size;it.bh=14*it.size;it.bb=80*it.size},draw:(ctx,it,now)=>{const r=rng(it.seed),t=now*.001;g=ctx;g.save();g.translate(0,S(t*1.2+it.seed%7)*1.6);g.scale(it.size,it.size);
 for(let i=0;i<13;i++){const x=(r()-.5)*90,len=14+r()*r()*62,sw=S(t+i)*len*.09+(r()-.5)*22,p=[[x,0],[x+(r()-.5)*14,len*.35],[x+sw*.4,len*.7],[x+sw,len]],c=['#8a6a1c','#a8821e','#c29a2c'][i%3];
  st(`M${p[0]}C${p[1]} ${p[2]} ${p[3]}`,c,1.3);
  for(let j=1;j<8;j++){const[px,py]=bz(p,j/8),d=j%2?1:-1;ov(px+d*4.5,py+1.5,5,1.5,c,d*(.4+r()*.5),0);if(r()<.4)dot(px-d*2.5,py,1.7,'#d8b444')}}
 for(let i=0;i<55;i++){const x=(r()-.5)*100,y=r()*7-3;ov(x,y,4+r()*3,1.6,['#8a6a1c','#a8821e','#c29a2c'][i%3],(r()-.5)*1.4,0);if(i%4===0)dot(x,y+2,1.8,'#dcb848')}
 g.restore()}};
PLANTS.add('sargasso');ITEM_NAMES.sargasso='Sargasso';HINTS.sargasso='Clicca in superficie per aggiungere un ciuffo di sargasso.';
oceanTools.push({id:'sargasso',label:'Sargasso',sub:'Sargassum',cat:'sargassi'});
const sargassi=()=>{pushUndo();for(let i=0;i<5;i++)addItem('sargasso',['back','mid','front'][i%3],W*(i+rand(.2,.8))/5,rand(.8,1.3),rand(1,1e8)|0)};
/* Foresta pluviale: flora propria, anfibi e arredo dell'acqua dolce */
const fronda=(x,y,l,a,c)=>{ov(x+S(a)*l/2,y-Math.cos(a)*l/2,l*.17,l/2,c,a,0);st(`M${x} ${y}L${x+S(a)*l} ${y-Math.cos(a)*l}`,'rgba(220,245,170,.45)',.7)};
const FLORA=[
['victoria','Ninfea gigante','Victoria amazonica',1,60,(r,t)=>{for(let i=0;i<4;i++){const x=(r()-.5)*30;st(`M${x} 0Q${x+S(t+i)*12} 45 ${x*2} ${80+r()*50}`,'#5a6a30',1.4)}
 ov(0,0,56,9,'#a8443a',0,0);ov(0,-3,54,8,'#4f9a3c',0,0);for(let i=-4;i<5;i++)st(`M0 -3L${i*13} ${i%2?-9:2}`,'#8ac060',.6);for(let i=0;i<9;i++)ov(32+S(i*.7)*8,-10+Math.abs(i-4),3,8,i%2?'#fff0f4':'#f4b0c8',(i-4)*.3,0)}],
['liane','Liane','Liana',1,30,(r,t)=>{for(let i=0;i<5;i++){const x=(r()-.5)*50,n=90+r()*120,w=S(t*.8+i)*8,p=[[x,-6],[x+18,n*.3],[x-18,n*.7],[x+w,n]];st(`M${p[0]}C${p[1]} ${p[2]} ${p[3]}`,'#6a5230',2);for(let j=1;j<9;j++){const[a,b]=bz(p,j/9);fronda(a,b,13,(j%2?1:-1)*1.9,j%3?'#2f7a34':'#56a03c')}}}],
['spada','Spada amazzonica','Echinodorus',0,110,(r,t)=>{for(let i=0;i<13;i++){const a=(i/12-.5)*2+S(t+i)*.05;fronda(0,0,55+r()*55,a,['#2f7a30','#4a9a38','#77b848'][i%3])}}],
['radici','Radici di mangrovia','Rhizophora',0,130,r=>{for(let i=0;i<9;i++){const x=(i-4)*13+(r()-.5)*8;st(`M${(i-4)*2} ${-105-r()*25}Q${x*.6} -80 ${x} 2`,i%2?'#5a3c24':'#7a5634',3+r()*3)}st('M0 -105Q8 -140 -4 -175','#6a4a2c',11)}],
['bromelia','Bromelia','Bromeliaceae',0,60,r=>{for(let i=0;i<14;i++){const d=(i/13-.5)*2;shape(`M-4 0Q${d*25} ${-55-r()*20} ${d*55} ${-22-r()*15}Q${d*22} -35 4 0Z`,i%2?'#3c8a3c':'#64a844')}for(let i=0;i<7;i++)shape(`M-3 -12Q${(i-3)*7} -40 ${(i-3)*9} -55Q${(i-3)*3} -35 3 -12Z`,i%2?'#e0342c':'#f46a28')}]];
for(const[id,nome,,alto,h,d]of FLORA){const k='pl-'+id;
 KINDS[k]={floating:!!alto,init:it=>{it.hw=45*it.size;it.bh=(alto?14:h)*it.size;if(alto)it.bb=h*2*it.size},draw:(ctx,it,now)=>{g=ctx;g.save();g.scale(it.size,it.size);d(rng(it.seed),now*.001+it.seed%9);g.restore()}};
 PLANTS.add(k);if(!alto)SAND_ONLY.add(k);ITEM_NAMES[k]=nome;HINTS[k]='Clicca per aggiungere: '+nome+'.'}
const semina=()=>{const q=['radici','spada','bromelia','liane','victoria','spada','liane','radici','victoria','bromelia'];q.forEach((id,i)=>addItem('pl-'+id,id==='radici'?'back':['back','mid','front'][i%3],60+(W-120)*(i+rand(.1,.9))/q.length,rand(.75,1.1),rand(1,1e8)|0))};
const pesciPl=()=>{for(const P of plSpecie)if(hasRoom('fish'))addFish(rand(150,W-150),rand(100,H*.7),CONFIG.fish.species.indexOf(P),randomDepth())};
const plCats=()=>freshCats.filter(c=>/Arredo|Piante|Pesci|Anfibi|Giochi/.test(c.label)).map(c=>c.label==='Pesci'?{...c,quick:[{label:'Tutti i pesci',fn:()=>{pushUndo(true);pesciPl()}}]}:c.label==='Piante'?{...c,quick:[{label:'Foresta completa',fn:()=>{pushUndo();semina()}}]}:c);
const plStrumenti=()=>{const ok=new Set(plCats().map(c=>c.id));return freshTools.filter(t=>(t.cat==='basic'||ok.has(t.cat))&&t.cat!=='fish').concat(FLORA.map(f=>({id:'pl-'+f[0],label:f[1],sub:f[2],cat:'plants',group:'Della foresta'})),plTools)};
const oceanCats=[['squali','Squali e razze'],['veloci','Predatori veloci'],['altri','Altri pesci']].map(([id,label])=>({id,label,quick:[{label:'Aggiungi il gruppo',fn:tutti(id)}]})).concat({id:'sargassi',label:'Sargasso',quick:[{label:'Aggiungi sargassi',fn:sargassi}]},freshCats.find(c=>c.id==='toys'));
const origOcDraw=drawFish;
drawFish=function(ctx,s,now){const P=CONFIG.fish.species[s.sp];if(!P.oc)return origOcDraw(ctx,s,now);
 const k=s.size*dScale(s),fl=Math.abs(s.flip)<.05?.05:s.flip;g=ctx;T=now*.001+s.t%10;g.save();g.translate(s.x,s.y);g.rotate((s.tilt||0)*.5+(s.giro||0)*(fl<0?-1:1));g.scale(fl*k,k);g.lineJoin='round';oceanico(P.oc,s,P);g.restore();g.globalAlpha=1};
const origOcUp=updateFish;
updateFish=function(s,dt){const x=s.x,y=s.y;origOcUp(s,dt);const P=CONFIG.fish.species[s.sp];if(!P.oc||s.state!=='swim')return;
 s.ciclo=(s.ciclo??rand(5,25))-dt;const su=H*.13,sale=()=>{s.y=s.ty=Math.max(su,y-60*dt);s.timer=5};
 if(P.aria||P.salta||P.luna){if(s.ciclo<=0){sale();if(s.y<=su&&Math.random()<dt*4)bubble(s.x,s.y-12,2+Math.random()*3)}if(s.ciclo<(P.salta?-6:-14))s.ciclo=rand(20,40);
  s.giro=P.luna?clamp((s.giro||0)+(s.ciclo<=0&&s.y<=su+5?dt:-dt),0,1.35):0}
 if(P.manta){if(s.ciclo<=0)s.giro=(s.giro||0)-dt*1.6;if(s.giro<=-TAU){s.giro=0;s.ciclo=rand(15,35)}}
 if(P.sabbia){if(s.ciclo<-9)s.ciclo=rand(10,22);const ferma=s.ciclo<=0;if(ferma){s.x=s.tx=x;s.vx=s.vy=0;s.y=s.ty=groundAt(x,s.depth)-fishClearance(s)*.6}s.sab=clamp((s.sab||0)+(ferma?dt*.5:-dt*3),0,1)}
 if(P.remora){const h=state.fish.find(o=>CONFIG.fish.species[o.sp].oc?.[2]==='s'||CONFIG.fish.species[o.sp].oc?.[2]==='h');if(h){const k=h.size*dScale(h);s.x=x+clamp(h.x-x,-120*dt,120*dt);s.y=y+clamp(h.y+11*k-y,-120*dt,120*dt);s.vx=s.vy=0;s.tx=s.x;s.ty=s.y;s.flip=h.flip;s.tz=h.depth*FISH_Z;s.timer=5}}};

menus();
window.marineStart=()=>{hide();if(fresh){for(const A of Object.values(ANIMALS))A.list().length=0;restoreItems([]);refreshStats()}watch();setInterval(watch,500)};
};