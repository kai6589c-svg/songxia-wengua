/* 松下小坐：不问也好。坐着看的这幅画，和画里会动的几样：枝叶、雾、雨、泉、一缕热气。门开了以后才在后头取来 */
window.ZUO=(()=>{
const {Ink}=HUA,{lerp,clamp,fbm}=INK,TAU=Math.PI*2;
/* 顺着几个点走一条弯线 */
const wan=(a,m=8)=>{const n=a.length,o=[],at=i=>a[clamp(i,0,n-1)];for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const t=j/m,A=at(i-1),b=at(i),C=at(i+1),D=at(i+2);o.push([0,1].map(z=>.5*((2*b[z])+(-A[z]+C[z])*t+(2*A[z]-5*b[z]+4*C[z]-D[z])*t*t+(-A[z]+3*b[z]-3*C[z]+D[z])*t*t*t)))}o.push(a[n-1]);return o};
const lu=(c,a)=>{c.beginPath();a.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath()};

/* 老松的枝叶：枝往外探，梢头分叉，针叶成簇 */
const zhiye=(p,s,Z)=>{const LE=[];
  const zhen=(x,y,r,al)=>{const n=19+p.r()*7|0;for(let i=0;i<=n;i++){const a=lerp(Math.PI*1.03,Math.PI*1.97,i/n)+p.R(-.05,.05),l=r*p.R(.80,1.06);p.line([[x+Math.cos(a)*r*.07,y+Math.sin(a)*r*.05],[x+Math.cos(a)*l*.55,y+Math.sin(a)*l*.40],[x+Math.cos(a)*l,y+Math.sin(a)*l*.74]],p.R(.75,1.15)*s,al*p.R(.8,1.1))}};
  const xi=(x,y,ang,len,w,d,al)=>{const P=[],b=p.R(-.5,.5),m=9;let X=x,Y=y,a=ang;for(let i=0;i<=m;i++){P.push([X,Y]);a+=(fbm(i*.7+x*.01,y*.013+d,2)-.5)*.75+b*.06;X+=Math.cos(a)*len/m;Y+=Math.sin(a)*len/m}
    p.brush(P,{w,a:.78*al,f:t=>1-t*.62,j:.55,dry:w>7*s?.5:0});if(d>0){const k=2+(p.r()<.6);for(let i=0;i<k;i++){const q=P[Math.min(m,Math.round(m*lerp(.42,1,(i+.5)/k)))];xi(q[0],q[1],lerp(a,ang,.5)+(i%2?1:-1)*p.R(.25,.75),len*p.R(.42,.62),w*.55,d-1,al)}}
    const T=P[m],n=d>0?2:3;for(let i=0;i<n;i++)LE.push([T[0]+(i-(n-1)/2)*p.R(17,30)*s,T[1]+Math.abs(i-(n-1)/2)*5*s+p.R(-6,6)*s,p.R(23,33)*s,al])};
  for(const[pts,w,al,sub]of Z){const L=wan(pts,9);p.brush(L,{w:w*s,a:.80*al,f:t=>1-t*.70,j:.5,dry:.7});if(w>10)for(let i=0;i<4;i++){const q=L[(L.length*p.R(.05,.5))|0];p.dot(q[0],q[1],w*s*.22,.5*al)}
    for(const[t,d,l,e]of sub){const i=Math.min(L.length-2,(L.length*t)|0),q=L[i],z=L[i+1];xi(q[0],q[1],Math.atan2(z[1]-q[1],z[0]-q[0])+d,l*s,w*s*.42*(1-t*.5),e,al)}
    const e=L[L.length-1];for(let i=0;i<3;i++)LE.push([e[0]+(i-1)*24*s,e[1]+p.R(-6,6)*s,p.R(24,32)*s,al])}
  LE.sort((a,b)=>a[3]-b[3]||a[1]-b[1]);for(const[x,y,r,al]of LE){p.blot(x,y-r*.25,r*1.5,.10*al,p.ink,.55);p.blot(x+r*.3,y-r*.2,r*1.2,.08*al,p.qing,.5);zhen(x,y,r,al)}return LE};
/* 干：先铺底，再勾两边，再点鳞；jie 是结疤 */
const gan=(p,s,pts,w0,w1,jie)=>{const L=wan(pts,12),n=L.length,A=[],B=[],c=p.c;for(let i=0;i<n;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,t=i/(n-1),w=lerp(w0,w1,t)*s*.5*(1+(fbm(t*5+3,1.7,3)-.5)*.62+(fbm(t*17+1,8.3,2)-.5)*.22);A.push([L[i][0]-dy/l*w,L[i][1]+dx/l*w]);B.push([L[i][0]+dy/l*w,L[i][1]-dx/l*w])}
  const Q=[...A,...B.slice().reverse()];p.poly(Q,1,p.paper);p.poly(Q,.24);c.save();lu(c,Q);c.clip();
  for(let i=0;i<n;i+=2){const w=Math.hypot(A[i][0]-B[i][0],A[i][1]-B[i][1]);p.blot(A[i][0],A[i][1],w*.7,.30);p.blot(B[i][0],B[i][1],w*.42,.12)}
  for(let i=0,m=Math.round(n*5.2);i<m;i++){const k=(p.r()*(n-1))|0,u=p.r(),x=lerp(A[k][0],B[k][0],u),y=lerp(A[k][1],B[k][1],u),r=p.R(5.5,11)*s*(.75+.5*(1-k/n)),st=p.R(0,TAU);c.strokeStyle=p.rgb(p.ink,p.R(.28,.62)*(1-.45*u));c.lineWidth=p.R(.9,1.7)*s;c.beginPath();c.ellipse(x,y,r*.72,r,p.R(-.4,.4),st,st+p.R(2.6,4.8));c.stroke()}
  for(let i=0;i<9;i++){const u=p.R(.12,.88),k=p.r()*(n-14)|0,q=[];for(let j=k;j<k+10+p.r()*14&&j<n;j++)q.push([lerp(A[j][0],B[j][0],u+Math.sin(j*.5)*.03),lerp(A[j][1],B[j][1],u)]);if(q.length>3)p.brush(q,{w:p.R(1,2.4)*s,a:p.R(.2,.42),j:.7})}
  for(const[t,u,z]of jie){const k=(t*(n-1))|0,x=lerp(A[k][0],B[k][0],u),y=lerp(A[k][1],B[k][1],u),r=z*s;p.blot(x,y,r*1.5,.34);p.poly(p.oval(x,y,r*.42,r*.60,.15,18),.62);for(let q=0;q<4;q++){const o=p.oval(x+p.R(-1,1)*s,y+p.R(-1,1)*s,r*(.52+q*.17),r*(.74+q*.2),.15+p.R(-.06,.06),26),b=p.r()*9|0;p.brush([...o,...o].slice(b,b+17+q*2),{w:1.7*s,a:.62-.09*q,j:.6})}}
  c.restore();for(const e of[A,B])for(let i=0;i<n-3;){const l=7+p.r()*14|0;p.brush(e.slice(i,i+l+1),{w:p.R(2.2,4.4)*s,a:p.R(.62,.9),j:.55,f:t=>.4+.6*Math.sin(Math.PI*t)});i+=l-1}};
/* 石台：俯看一点，台面平，侧面皴几笔 */
const tai=(p,x,y,s)=>{const P=a=>a.map(q=>[x+q[0]*s,y+q[1]*s]),k=s/130,c=p.c,top=wan([[-1,.02],[-.80,-.13],[-.36,-.185],[.18,-.205],[.70,-.15],[1,-.03],[.78,.095],[.22,.135],[-.42,.13],[-.86,.105],[-1,.02]],5),bot=wan([[-1,.02],[-.98,.17],[-.80,.33],[-.36,.40],[.24,.42],[.74,.35],[.97,.20],[1,-.03]],6),lo=wan([[1,-.03],[.78,.095],[.22,.135],[-.42,.13],[-.86,.105],[-1,.02]],5);
  p.blot(x,y+s*.42,s*1.35,.20,p.ink,.16);const side=P([...bot,...lo]);p.poly(side,1,[176,160,122]);p.poly(side,.26);c.save();lu(c,side);c.clip();
  for(let i=0;i<26;i++){const u=p.R(-.98,.98),v=p.R(.08,.30),l=p.R(.08,.24);p.brush(P([[u,v],[u+l*.5,v+l*.36],[u+l*.72,v+l*.9]]),{w:p.R(1.6,5)*k,a:p.R(.22,.55),f:t=>1-t*.8,j:.4})}for(let i=0;i<8;i++)p.blot(x+p.R(-1,1)*s,y+p.R(.2,.42)*s,s*.26,.20);c.restore();
  const tp=P(top);p.poly(tp,1,[198,182,143]);p.poly(tp,.05);for(let i=0;i<9;i++){const u=p.R(-.7,.6),v=p.R(-.12,.08),q=[];for(let j=0;j<=5;j++)q.push([u+j*.055,v+p.R(-.007,.007)]);p.brush(P(q),{w:1.1*k,a:.24,j:.6})}for(let i=0;i<9;i++)p.dot(x+p.R(-.8,.8)*s,y+p.R(-.12,.09)*s,p.R(1,2.1)*k,.4);
  for(const e of[P(top),P(bot)])for(let i=0;i<e.length-3;){const l=6+p.r()*10|0;p.brush(e.slice(i,i+l+1),{w:p.R(2,3.8)*k,a:p.R(.6,.88),j:.5,f:t=>.42+.58*Math.sin(Math.PI*t)});i+=l-1}};
/* 一碗茶：青瓷，敞口 */
const wan3=(p,x,y,r)=>{const el=(a,b,dy=0)=>p.oval(x,y+dy,a,b,0,40),bd=[],c=p.c;for(let i=0;i<=20;i++){const t=i/20*Math.PI;bd.push([x+Math.cos(t)*r*(1-.10*Math.sin(t)),y+Math.sin(t)**.8*r*.74])}
  p.blot(x+r*.18,y+r*.80,r*1.5,.30,p.ink,.24);p.poly([[x-r*.40,y+r*.68],[x+r*.40,y+r*.68],[x+r*.36,y+r*.84],[x-r*.36,y+r*.84]],1,[150,158,134]);p.poly(bd,1,[168,178,152]);p.poly(bd,.10,p.qing);const g=c.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,'rgba(30,36,28,.34)');g.addColorStop(.3,'rgba(30,36,28,.04)');g.addColorStop(.62,'rgba(240,238,210,.26)');g.addColorStop(1,'rgba(30,36,28,.26)');c.fillStyle=g;lu(c,bd);c.fill();
  p.poly(el(r,r*.30),1,[192,198,170]);p.poly(el(r*.86,r*.235,r*.03),1,[142,116,60]);p.poly(el(r*.86,r*.235,r*.03),.16);p.poly(el(r*.40,r*.07,-r*.02),.30,[236,222,176]);const o=el(r,r*.30);p.brush([...o,o[0]],{w:r*.055,a:.72,f:()=>1,j:.4});p.brush(bd,{w:r*.055,a:.70,f:()=>1,j:.4});p.brush([[x-r*.36,y+r*.84],[x+r*.36,y+r*.84]],{w:r*.05,a:.65,f:()=>1})};
/* 蒲团 */
const tuan=(p,x,y,r)=>{p.blot(x,y+r*.20,r*1.3,.24,p.ink,.24);const e=a=>p.oval(x,y,r*a,r*a*.30,0,44),q=p.oval(x,y+r*.17,r*.99,r*.30,0,44).slice(0,23),b=[...p.oval(x,y,r,r*.30,0,44).slice(0,23),...q.slice().reverse()];p.poly(b,1,[150,126,76]);p.poly(b,.22);p.poly(e(1),1,[186,162,106]);p.poly(e(1),.04);
  for(const a of[.99,.80,.61,.42,.23]){const o=e(a);p.brush([...o,o[0]],{w:r*.026,a:.52,f:()=>1,j:.6})}for(let i=0;i<54;i++){const a=i/54*TAU,z=p.R(.24,.9);p.line([[x+Math.cos(a)*r*z,y+Math.sin(a)*r*z*.30],[x+Math.cos(a+.05)*r*(z+.09),y+Math.sin(a+.05)*r*(z+.09)*.30]],r*.016,.42)}p.brush(q,{w:r*.035,a:.7,f:()=>1,j:.5})};

const kuan=(w,h)=>w>h*.84,mi=(w,h)=>Math.min(2,devicePixelRatio||1,w*h>1.7e6?1.4:2);
/* 底下一幅：天、远山、瀑、溪、小屋、石台。会动的地方在哪里，记在 D 里 */
const di=(cv,w,h,o)=>{const p=new Ink(cv,w,h,17,{dpr:mi(w,h)}),X=t=>w*t,Y=t=>h*t,k=kuan(w,h),D={};p.k=k?Math.max(.62,h/820):Math.max(.6,w/520);p.silk();
  const yue=(x,y,r,a)=>{p.sky(k?.26:.24,k?.8:.6);const d=o.yue||15;d>1&&d<29?p.moon(x,y,r,d):p.dipper(x-r*1.4,y-r*1.6,r*(k?3:3.8),a)},
    pu=(x,y0,y1,z)=>{D.pu=[];for(let i=0;i<=30;i++){const t=i/30;D.pu.push([x+(p.n(3.1,t*2.6,3)-.5)*z*3.2*Math.min(1,t*3),lerp(y0,y1,t),z*(.42+.5*t+.35*(p.n(7.7,t*7,2)-.5))])}p.fall(x,y0,y1,z,{mist:.6})};
  if(k){if(o.night)yue(X(.63),Y(.235),h*.044,.12);
    p.mountain({x:X(.50),b:Y(.655),w:X(.30),h:Y(.10),cun:'mi',tone:.20,tuft:0,mist:1});p.mountain({x:X(.70),b:Y(.68),w:X(.36),h:Y(.21),cun:'mi',tone:.30,tuft:0,mist:1});
    p.mountain({x:X(1.03),b:Y(.86),w:X(.52),h:Y(.56),p:3.2,q:.72,f:1.5,cun:'yu',tone:.82,mist:.66,s:9.3});pu(X(.918),Y(.45),Y(.735),h*.014);p.mist(X(.30),X(1.05),Y(.80),h*.09,.95);
    p.isle(X(.22),Y(.955),X(.86),h*.085);p.hut(X(.245),Y(.892),h*.205,o.night?1:0);D.he=p.river([[X(.885),Y(.80)],[X(.82),Y(.845)],[X(.88),Y(.91)],[X(.74),Y(1.03)]],h*.012,h*.20);p.mist(X(.56),X(.72),Y(.95),h*.05,.9);p.mist(X(.60),X(.70),Y(1.0),h*.04,.9);
    p.grass(X(.155),Y(.905),h*.10,h*.022);p.grass(X(.345),Y(.90),h*.09,h*.018);tuan(p,X(.335),Y(.962),h*.052);tai(p,X(.462),Y(.955),h*.112);wan3(p,X(.476),Y(.932),h*.0255);D.cha=[X(.476),Y(.932),h*.0255];D.ren=[X(.325),Y(.889),X(.60),Y(.925),h*.052]}
  else{if(o.night)yue(X(.66),Y(.40),w*.052,.1);
    p.mountain({x:X(.52),b:Y(.62),w:X(.8),h:Y(.07),cun:'mi',tone:.24,tuft:0,mist:1});p.mountain({x:X(1.0),b:Y(.70),w:X(.72),h:Y(.24),p:3.2,q:.72,f:1.5,cun:'yu',tone:.82,mist:.62,s:9.3});pu(X(.83),Y(.535),Y(.64),w*.018);p.mist(-20,w+20,Y(.68),h*.045,.95);
    p.isle(X(.40),Y(.845),X(1.3),h*.03);p.hut(X(.36),Y(.815),w*.29,o.night?1:0);D.he=p.river([[X(.80),Y(.70)],[X(.70),Y(.74)],[X(.88),Y(.79)],[X(.80),Y(.90)]],w*.02,w*.26);p.mist(X(.5),w+20,Y(.905),h*.03,.95);
    p.grass(X(.16),Y(.822),w*.16,w*.03);tuan(p,X(.235),Y(.885),w*.082);tai(p,X(.49),Y(.885),w*.165);wan3(p,X(.512),Y(.873),w*.040);D.cha=[X(.512),Y(.873),w*.040];D.ren=[X(.515),Y(.812),X(.66),Y(.822),w*.085]}
  p.weave(.9);return D};
const bai=(cv,w,h,W,H,seed,f)=>{const p=new Ink(cv,W,H,seed,{dpr:mi(w,h)});f(p,t=>w*t,t=>h*t,kuan(w,h));cv.style.width=W+'px';cv.style.height=H+'px'};
/* 上头两层：枝叶一层，随风微动；树干一层，压在枝叶根上 */
const ye=(cv,w,h)=>{let L;bai(cv,w,h,w,h,23,(p,X,Y,k)=>{const s=p.k=k?h/820:w/430;L=zhiye(p,s,k?[
    [[[X(.135),Y(.08)],[X(.22),Y(.035)],[X(.33),Y(.06)],[X(.43),Y(.045)],[X(.53),Y(.10)]],17,.72,[[.35,.6,90,1],[.55,-.5,70,0],[.62,.8,110,1],[.82,.5,80,1]]],
    [[[X(.060),Y(.37)],[X(.13),Y(.29)],[X(.205),Y(.315)],[X(.285),Y(.27)],[X(.36),Y(.335)],[X(.415),Y(.40)]],24,1,[[.24,-.75,90,1],[.40,.75,95,1],[.55,-.7,85,1],[.66,.55,100,1],[.80,-.5,80,1],[.9,.7,70,0]]],
    [[[X(.092),Y(.60)],[X(.04),Y(.52)],[X(-.02),Y(.50)]],18,.95,[[.5,-.6,60,0]]],[[[X(.075),Y(.24)],[X(.03),Y(.14)],[X(-.03),Y(.12)]],16,.85,[[.5,-.5,60,0],[.6,.6,60,0]]]]:[
    [[[X(.14),Y(.13)],[X(.34),Y(.075)],[X(.58),Y(.095)],[X(.86),Y(.07)]],13,.75,[[.35,.6,60,1],[.6,.8,70,1],[.8,-.4,40,0]]],
    [[[X(.030),Y(.365)],[X(.20),Y(.285)],[X(.40),Y(.30)],[X(.58),Y(.265)],[X(.76),Y(.315)]],16,1,[[.22,-.7,55,1],[.42,.7,60,1],[.58,-.6,55,1],[.74,.6,60,1]]],[[[X(.07),Y(.60)],[X(-.03),Y(.55)],[X(-.1),Y(.55)]],11,.9,[]]])});return L.filter(q=>q[0]>0&&q[1]>0)};
const shu=(cv,w,h)=>{const k=kuan(w,h);bai(cv,w,h,Math.ceil(w*(k?.24:.27)),h,23,(p,X,Y)=>{const s=p.k=k?h/820:w/430;k?gan(p,s,[[X(-.02),Y(1.06)],[X(.055),Y(.84)],[X(.092),Y(.62)],[X(.060),Y(.42)],[X(.082),Y(.22)],[X(.145),Y(.05)],[X(.17),Y(-.06)]],92,40,[[.30,.62,13],[.60,.40,10]]):gan(p,s,[[X(-.10),Y(.99)],[X(.02),Y(.83)],[X(.085),Y(.65)],[X(.01),Y(.48)],[X(.05),Y(.30)],[X(.15),Y(.14)],[X(.17),Y(-.04)]],58,26,[[.42,.60,9]])})};
const tong=(cv,s)=>{const p=new Ink(cv,s*1.2,s*1.15,4,{dpr:2});p.k=s/60;const x=s*.5,y=s*1.08;p.person(x,y,s*.94,1);p.brush([[x+s*.20,y-s*.36],[x+s*.33,y-s*.30]],{w:s*.05,a:.8,f:()=>1});p.line([[x+s*.27,y-s*.17],[x+s*.33,y-s*.30],[x+s*.42,y-s*.17]],s*.022,.75);p.poly([[x+s*.25,y-s*.17],[x+s*.44,y-s*.17],[x+s*.41,y-s*.02],[x+s*.28,y-s*.02]],1,[150,122,78]);p.brush([[x+s*.25,y-s*.17],[x+s*.28,y-s*.02],[x+s*.41,y-s*.02],[x+s*.44,y-s*.17],[x+s*.25,y-s*.17]],{w:s*.028,a:.85,f:()=>1,j:.3});cv.style.width=s*1.2+'px';cv.style.height=s*1.15+'px'};

/* 摆开这幅画。o：{night:此刻是不是夜里, yue:农历几日, calm:少动, zhen:这一阵风多大}
   画先从右往左慢慢展开，雾走在前头；展开以后，枝叶、雾、热气自己轻轻动着，风、雨、泉开了哪一样，画里就起哪一样 */
const kai=(box,o)=>{
  const ge=(t,c)=>{const e=document.createElement(t);e.className=c;e.setAttribute('aria-hidden','true');return e},hu=ge('div','zjuan'),c1=ge('canvas','zdi'),wu=ge('div','zwu'),c2=ge('canvas','zye'),c3=ge('canvas','zshu'),yun=ge('canvas','zyun'),yin=ge('i','zyin'),c4=ge('canvas','zdong'),bian=ge('i','zbian');
  hu.append(c1,yun,wu,c2,c3,yin,c4);box.prepend(hu,bian);
  let tian=c1,w=0,h=0,D,L=[],raf=0,last=0,night=o.night(),si=0,ren=null,mx=0,yus=[],jian=[],zhens=[],tz=0;const kai1={feng:0,yu:0,quan:0},li={feng:0,yu:0,quan:0};                       // li：每一样此刻的力道，慢慢起，慢慢落
  /* 雾：一长条，左右接得上，慢慢飘 */
  const wuhua=()=>{const W=Math.round(w*.75),H=Math.round(h*.30*.75),c=document.createElement('canvas');c.width=W*2;c.height=H;const x=c.getContext('2d');for(let i=0;i<26;i++){const X=Math.random()*W,Y=H*(.35+Math.random()*.4),r=H*(.35+Math.random()*.55);for(const d of[-W,0,W,W*2]){const g=x.createRadialGradient(X+d,Y,0,X+d,Y,r*1.9);g.addColorStop(0,'rgba(208,191,152,.13)');g.addColorStop(1,'rgba(206,188,148,0)');x.fillStyle=g;x.save();x.translate(0,Y);x.scale(1,.42);x.translate(0,-Y);x.fillRect(X+d-r*2,Y-r*2,r*4,r*4);x.restore()}}
    {const g=x.createLinearGradient(0,0,0,H);for(const[t,a]of[[0,0],[.34,1],[.62,1],[1,0]])g.addColorStop(t,`rgba(0,0,0,${a})`);x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,W*2,H)}
    c.style.cssText=`width:${w*2}px;height:${h*.30}px`;wu.replaceChildren(c)};
  const hua=()=>{w=box.clientWidth;h=box.clientHeight;D=di(c1,w,h,{night,yue:o.yue()});L=ye(c2,w,h);shu(c3,w,h);wuhua();c4.width=w;c4.height=h;for(const c of[c1,c4]){c.style.width=w+'px';c.style.height=h+'px'}const k=kuan(w,h);c2.style.transformOrigin=k?'6% 34%':'3% 34%';wu.style.top=(k?.53:.50)*100+'%';
    yanyue();const n=Math.round(Math.min(340,w*h/5000));yus=Array.from({length:n},()=>luo({},1))};
  /* 雨来了，月亮隐到云里去（没有月亮的夜里，隐的是北斗）：取旁边一片天，四边化开，盖在上头 */
  const yanyue=()=>{yun.style.display=night?'':'none';if(!night)return;const d=o.yue()||15,k=kuan(w,h),r=k?h*.044:w*.052,X=w*(k?.63:.66),Y=h*(k?.235:.40),s=r*(k?3:3.8),[x0,y0,W,H,m]=d>1&&d<29?[X-r*2,Y-r*2,r*4,r*4,r*3.1]:[X-r*1.4-s*.3,Y-r*1.6-s*.3,s*2.32,s*1.4,s*2.1],z=tian.width/w,x=yun.getContext('2d');
    yun.width=Math.ceil(W*z);yun.height=Math.ceil(H*z);x.drawImage(tian,(x0-m)*z,y0*z,W*z,H*z,0,0,W*z,H*z);x.globalCompositeOperation='destination-in';x.scale(W*z/2,H*z/2);const g=x.createRadialGradient(1,1,0,1,1,1);g.addColorStop(.62,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,2,2);yun.style.cssText=`left:${x0}px;top:${y0}px;width:${W}px;height:${H}px;opacity:${li.yu}`};
  const R=(a,b)=>a+Math.random()*(b-a),luo=(q,first)=>Object.assign(q,{x:R(-.15,1.05)*w,y:first?R(-.2,1)*h:R(-.25,-.02)*h,v:R(.95,1.5)*Math.max(620,h),l:R(15,40)*(h>700?1:.8),a:Math.random()*4|0,d:h*R(.80,1.0)});
  /* 每一刻 */
  const ke=t=>{raf=0;if(si)return;const dt=(t-last)/1000;if(dt<.030){raf=requestAnimationFrame(ke);return}last=t;const s=Math.min(.08,dt),T=t/1000;for(const k in li)li[k]+=(kai1[k]-li[k])*(1-Math.exp(-s/(k==='yu'?2.2:1.3)));
    const z=li.feng*Math.min(1,Math.max(o.zhen(),li.feng>.05?.16+.16*Math.sin(T*.9)*Math.sin(T*.37):0)),x=c4.getContext('2d');
    c2.style.transform=`rotate(${(.05*Math.sin(T*.34)+.03*Math.sin(T*.81+1)-z*.55+li.feng*(.05+.34*z)*(Math.sin(T*1.9)*.6+Math.sin(T*3.1+2)*.4)).toFixed(4)}deg)`;
    mx=(mx+(2.6+z*46)*s)%w;wu.firstChild.style.transform=`translate3d(${-w+mx}px,0,0)`;yin.style.opacity=li.yu.toFixed(3);yun.style.opacity=Math.min(1,li.yu*1.3).toFixed(3);
    x.clearRect(0,0,w,h);qi(x,T,z);if(li.quan>.01)liu(x,T);if(li.yu>.01)xia(x,s,z);if(li.feng>.02)piao(x,s,z);raf=requestAnimationFrame(ke)};
  /* 茶上一缕热气 */
  const qi=(x,T,z)=>{const[a,b,r]=D.cha;x.lineCap='round';for(let k=0;k<3;k++)for(let i=1;i<13;i++){const P=i=>{const u=i/13;return[a+(k-1)*r*.34+Math.sin(i*.52-T*.9+k*2.1)*r*.30*u+(li.feng*.4+z*2.4)*r*2.4*u*u,b-r*.10-u*r*4.4]},p=P(i-1),q=P(i),e=Math.sin(Math.PI*i/13)*(.62+.38*Math.sin(T*.5+k*1.7));x.strokeStyle=`rgba(244,236,212,${(.17*e).toFixed(3)})`;for(const m of[.34,.15]){x.lineWidth=r*m*(.6+i/13);x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke()}}};
  /* 泉：瀑上水光往下走，溪里细纹顺着流 */
  const liu=(x,T)=>{const P=D.pu,n=P.length-1,at=(t,u)=>{const f=Math.max(0,Math.min(n-.001,t*n)),i=f|0,m=f-i,a=P[i],b=P[i+1];return[lerp(a[0],b[0],m)+u*lerp(a[2],b[2],m),lerp(a[1],b[1],m)]},A=li.quan;
    for(let i=0;i<13;i++){const u=Math.sin(i*7.3)*.78,v=((T*(.30+.05*Math.sin(i*3.1))+i*.377)%1.25)-.12,l=.07+.05*Math.abs(Math.sin(i*5.7));x.strokeStyle=i%3?`rgba(250,244,224,${(.62*A).toFixed(3)})`:`rgba(38,32,24,${(.26*A).toFixed(3)})`;x.lineWidth=i%3?1.5:.9;x.beginPath();let on=0;for(let q=0;q<=5;q++){const t=v+l*q/5;if(t<0||t>1)continue;const p=at(t,u);on?x.lineTo(...p):x.moveTo(...p);on=1}x.stroke()}
    const{l,q}=D.he,m=l.length-1;for(let i=0;i<15;i++){const u=.14+.72*Math.abs(Math.sin(i*9.7)),v=(T*(.045+.012*Math.sin(i*2.3))+i*.271)%1,f=v*m,k=Math.min(m-1,f|0),e=f-k,a=[lerp(l[k][0],l[k+1][0],e),lerp(l[k][1],l[k+1][1],e)],b=[lerp(q[k][0],q[k+1][0],e),lerp(q[k][1],q[k+1][1],e)],W=Math.abs(b[0]-a[0]),X=lerp(a[0],b[0],u),Y=lerp(a[1],b[1],u),z=W*.10,al=A*Math.sin(Math.PI*v);if(Y>h)continue;
      x.strokeStyle=i%2?`rgba(250,244,224,${(.60*al).toFixed(3)})`:`rgba(38,32,24,${(.34*al).toFixed(3)})`;x.lineWidth=i%2?1.6:1.1;x.beginPath();x.moveTo(X-z,Y);x.quadraticCurveTo(X-z*.4,Y-z*.20,X,Y);x.quadraticCurveTo(X+z*.4,Y+z*.20,X+z,Y);x.stroke()}};
  /* 雨：细细的墨线，落地溅一小圈 */
  const xia=(x,s,z)=>{const n=yus.length*li.yu,k=.13+z*.34,B=[[],[],[],[]];for(let i=0;i<n;i++){const q=yus[i];q.x+=q.v*k*s;q.y+=q.v*s;if(q.y>q.d){if(q.x>0&&q.x<w)jian.push([q.x,q.d,0]);luo(q)}else B[q.a].push(q)}
    B.forEach((a,i)=>{x.strokeStyle=`rgba(34,28,20,${.13+i*.055})`;x.lineWidth=.7+i*.15;x.beginPath();for(const q of a){x.moveTo(q.x,q.y);x.lineTo(q.x-q.l*k,q.y-q.l)}x.stroke()});
    x.lineWidth=.9;jian=jian.filter(q=>(q[2]+=s)<.36);for(const q of jian){const t=q[2]/.36;x.strokeStyle=`rgba(34,28,20,${(.34*(1-t)).toFixed(3)})`;x.beginPath();x.ellipse(q[0],q[1],1.5+6*t,.6+1.9*t,0,0,TAU);x.stroke()}};
  /* 风大了，落几根松针 */
  const piao=(x,s,z)=>{if(z>.42&&zhens.length<7&&(tz-=s)<0&&L.length){const q=L[Math.random()*L.length|0];zhens.push({x:q[0],y:q[1],a:R(0,6),r:R(-2,2),v:R(20,44),t:0});tz=R(.3,1.4)}x.lineWidth=1.1;zhens=zhens.filter(q=>q.y<h*.97&&q.x<w+20);for(const q of zhens){q.t+=s;q.a+=q.r*s;q.x+=(16+z*170+14*Math.sin(q.t*2.1+q.v))*s;q.y+=(q.v+8*Math.sin(q.t*3))*s;const l=8,al=Math.min(1,q.t*2,(h*.97-q.y)/60)*.62;x.strokeStyle=`rgba(34,28,20,${Math.max(0,al).toFixed(3)})`;x.beginPath();for(const d of[-.09,.09]){x.moveTo(q.x,q.y);x.lineTo(q.x+Math.cos(q.a+d)*l,q.y+Math.sin(q.a+d)*l)}x.stroke()}};
  const dong=()=>{if(!raf&&!si&&!o.calm&&!document.hidden){last=performance.now();raf=requestAnimationFrame(ke)}};
  /* 童子提桶往溪边去，走着走着进了雾里 */
  const zou=()=>{if(o.calm||si)return;const[a,b,c,d,s]=D.ren,cv=ge('canvas','ztong');tong(cv,s);ren=cv;cv.style.left=a-s*.5+'px';cv.style.top=b-s*1.08+'px';hu.insertBefore(cv,c2);cv.animate([{opacity:0},{opacity:1}],{duration:1600,fill:'backwards'});return{qu:()=>{const n=Math.round((c-a)/(s*.30)),K=[];for(let i=0;i<=n;i++){const t=i/n;K.push({transform:`translate(${(c-a)*t}px,${(d-b)*t+(i%2?-1.3:0)}px)`,opacity:t<.62?1:Math.max(0,1-(t-.62)/.36)})}cv.animate(K,{duration:(c-a)/(s*.52)*1000,fill:'forwards'}).finished.then(()=>cv.remove()).catch(()=>{})}}};
  const jing=()=>{const x=c4.getContext('2d');x.clearRect(0,0,w,h);qi(x,1,0);if(li.quan)liu(x,1);if(li.yu)xia(x,0,0)};hua();if(o.calm)jing();
  /* 展开 */
  const zhan=()=>{if(o.calm)return Promise.resolve();const E={duration:5200,easing:'cubic-bezier(.42,.04,.26,1)',fill:'both'},m=Math.max(200,w*.38);bian.style.width=m+'px';bian.animate([{transform:`translateX(${w}px)`},{transform:`translateX(${-m}px)`}],E);return hu.animate([{clipPath:`inset(0 0 0 ${w+m/2}px)`},{clipPath:`inset(0 0 0 ${-m/2}px)`}],E).finished.then(a=>{a.cancel();bian.remove()}).catch(()=>{})};
  const vis=()=>{if(!document.hidden)dong()};document.addEventListener('visibilitychange',vis);
  /* 坐着坐着，天黑了，或是天亮了 */
  const ye0=setInterval(()=>{const n=o.night();if(n===night||si)return;night=n;const c=ge('canvas','zdi'),jiu=hu.querySelector('.zdi');di(c,w,h,{night,yue:o.yue()});c.style.width=w+'px';c.style.height=h+'px';jiu.after(c);tian=c;yanyue();if(o.calm){jiu.remove();return}c.animate([{opacity:0},{opacity:1}],{duration:9000,easing:'ease-in-out'}).finished.then(()=>jiu.remove()).catch(()=>{})},20000);
  let tm=0;const da=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(!si&&(Math.abs(box.clientWidth-w)>40||Math.abs(box.clientHeight-h)>130)){for(const c of hu.querySelectorAll('.zdi'))if(c!==c1)c.remove();if(!c1.isConnected)hu.prepend(c1);tian=c1;hua();if(o.calm)jing()}},220)};addEventListener('resize',da);
  return{zhan,dong,zou,ting:(k,on)=>{kai1[k]=on?1:0;dong();if(o.calm){li[k]=kai1[k];yin.style.opacity=yun.style.opacity=li.yu;jing()}},guan:()=>{si=1;cancelAnimationFrame(raf);clearInterval(ye0);removeEventListener('resize',da);document.removeEventListener('visibilitychange',vis)}}};

return{kai,di,ye,shu,tong,kuan}})();
