/* 水墨：山、水、云、雷、火、泽、风木、天地八象，画在一张绢上 */
const INK=(()=>{
const RNG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PM=(()=>{const r=RNG(20261223),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}return new Uint8Array([...p,...p])})();
const fade=t=>t*t*t*(t*(t*6-15)+10);
const g2=(h,x,y)=>{switch(h&7){case 0:return x+y;case 1:return x-y;case 2:return -x+y;case 3:return -x-y;case 4:return 1.4*x;case 5:return -1.4*x;case 6:return 1.4*y;default:return -1.4*y}};
const per=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,i=X&255,j=Y&255,u=fade(a),v=fade(b),A=PM[i]+j,B=PM[i+1]+j;
  const l=(p,q,t)=>p+(q-p)*t;return l(l(g2(PM[A],a,b),g2(PM[B],a-1,b),u),l(g2(PM[A+1],a,b-1),g2(PM[B+1],a-1,b-1),u),v)};
const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*per(x*f,y*f);a*=.5;f*=2.03}return clamp(.5+s*.72,0,1)};   // 0..1
const clamp=(v,a,b)=>v<a?a:v>b?b:v, TAU=Math.PI*2, lerp=(a,b,t)=>a+(b-a)*t;

class Ink{
  constructor(cv,W,H,seed=1,o={}){
    const d=Math.min(2,o.dpr||globalThis.devicePixelRatio||1);cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
    Object.assign(this,{c,W,H,seed,r:RNG(seed*7919+13),k:Math.min(W,H)/600,paper:o.paper||[201,182,141],ink:o.ink||[30,24,18],zhu:[176,46,27],qing:[62,98,98],zhe:[150,98,52],todo:[]});
    c.lineCap='round';c.lineJoin='round';
  }
  rgb(c,a=1){return `rgba(${c[0]},${c[1]},${c[2]},${a})`}
  n(x,y,o){return fbm(x+this.seed*3.17,y+this.seed*1.31,o)}
  R(a=0,b=1){return a+(b-a)*this.r()}
  silk(){const {c,W,H}=this;c.fillStyle=this.rgb(this.paper);c.fillRect(0,0,W,H)}
  /* 绢丝与旧色：最后盖上去 */
  weave(s=1){const {c,W,H}=this,t=document.createElement('canvas');t.width=t.height=192;const q=t.getContext('2d'),r=RNG(5);
    for(let i=0;i<192;i+=2){q.fillStyle=`rgba(70,48,18,${.035+r()*.05})`;q.fillRect(0,i,192,1);q.fillStyle=`rgba(255,240,205,${.02+r()*.045})`;q.fillRect(i,0,1,192)}
    for(let i=0;i<700;i++){q.fillStyle=`rgba(60,40,15,${r()*.09})`;q.fillRect(r()*192,r()*192,1+r()*5,.7)}
    c.save();c.globalAlpha=s;c.fillStyle=c.createPattern(t,'repeat');c.fillRect(0,0,W,H);
    for(let i=0;i<9;i++){const x=this.R(0,W),y=this.R(0,H),z=this.R(.15,.5)*Math.max(W,H),g=c.createRadialGradient(x,y,0,x,y,z),dk=i%3;g.addColorStop(0,dk?'rgba(96,64,24,.075)':'rgba(255,238,200,.10)');g.addColorStop(1,'rgba(96,64,24,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
    c.restore()}
  /* 一笔：沿点走，宽窄随 f，w 大时有飞白 */
  brush(p,{w=2,a=.7,c=this.ink,f=t=>Math.sin(Math.PI*clamp(t*.92+.06,0,1))**.6,dry=0,j=.35}={}){
    const x=this.c,n=p.length;if(n<2)return;const L=[],Q=[],s=this.r()*99;
    for(let i=0;i<n;i++){const A=p[Math.max(0,i-1)],B=p[Math.min(n-1,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,t=i/(n-1),z=w*.5*f(t)*(1-j+2*j*fbm(t*n*.33+s,s,2));L.push([p[i][0]-dy/l*z,p[i][1]+dx/l*z]);Q.push([p[i][0]+dy/l*z,p[i][1]-dx/l*z])}
    x.fillStyle=this.rgb(c,a);x.beginPath();x.moveTo(...L[0]);for(let i=1;i<n;i++)x.lineTo(...L[i]);for(let i=n-1;i>=0;i--)x.lineTo(...Q[i]);x.closePath();x.fill();
    if(dry&&w>4){x.lineWidth=Math.max(.5,w*.05);const m=Math.ceil(w*dry*.9);for(let h=0;h<m;h++){const u=this.r();let on=0;x.beginPath();for(let i=1;i<n-1;i++){const t=i/n;if(fbm(t*5+h*7.3,s+h,2)>.56-.2*t*dry){const X=lerp(L[i][0],Q[i][0],u),Y=lerp(L[i][1],Q[i][1],u);on?x.lineTo(X,Y):x.moveTo(X,Y);on=1}else on=0}x.strokeStyle=this.rgb(this.paper,.55);x.stroke()}}
  }
  line(p,w=1,a=.5,c=this.ink){const x=this.c;x.strokeStyle=this.rgb(c,a);x.lineWidth=w;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()}
  poly(p,a=1,c=this.ink){const x=this.c;x.fillStyle=this.rgb(c,a);x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill()}
  blot(x,y,r,a=.1,c=this.ink,sy=1){const q=this.c;q.save();q.translate(x,y);q.scale(1,sy);const g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,this.rgb(c,a));g.addColorStop(.5,this.rgb(c,a*.55));g.addColorStop(1,this.rgb(c,0));q.fillStyle=g;q.fillRect(-r,-r,r*2,r*2);q.restore()}
  dot(x,y,r,a=.7,c=this.ink){const q=this.c;q.fillStyle=this.rgb(c,a);q.beginPath();q.ellipse(x,y,r*this.R(.8,1.35),r*this.R(.55,.9),this.R(-.5,.5),0,TAU);q.fill()}
  /* 烟岚：用绢色晕开 */
  mist(x0,x1,y,h,a=.9){const n=Math.ceil((x1-x0)/(h*.55))+3;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+this.r())/n);this.blot(x,y+this.R(-.25,.25)*h,h*this.R(.9,1.5),a*this.R(.45,.8),this.paper,.42)}}

  /* 山 */
  mountain({x,b,w,h,p=2.2,q=.9,f=2.1,cun='ma',tone=1,tint=null,mist=.4,tuft=1,s=this.seed+Math.abs(x*.013+b*.007),steep=0}){
    const C=this.c,k=this.k,E=u=>{const a=Math.abs(u);return Math.pow(Math.max(0,1-Math.pow(a,p)),q)*(.52+.96*fbm(u*f+s*2.3,s*.77+3,5))};
    const X=(u,v)=>x+w*.5*(u*(1+.10*v)+(fbm(u*2.6+s,v*2.4+s,3)-.5)*.20*v), Y=(u,v)=>b-h*E(u)*(1-v)**(1+steep)-h*.16*Math.sin(Math.PI*v)*(fbm(u*4.2+s*1.9,v*1.8+9,3)-.5)*E(u);
    const G=(u,v)=>{const z=fbm(u*(cun==='fu'?4.5:6)+s*5.1+.35*Math.sin(v*4+s),v*1.15+s*.9,4);return 1-Math.abs(2*z-1)*1.9};          // 脊 1，谷 0
    const N=90,top=[];for(let i=0;i<=N;i++){const u=-1+2*i/N;top.push([X(u,0),Y(u,0)])}
    // 先用绢色把后面的盖住
    const body=[...top,[x+w*.56,b],[x-w*.56,b]];this.poly(body,1,this.paper);
    const ty=Math.min(...top.map(t=>t[1]));C.save();C.beginPath();body.forEach((t,i)=>i?C.lineTo(...t):C.moveTo(...t));C.closePath();C.clip();
    let g=C.createLinearGradient(0,ty,0,b);const cc=tint||this.ink;g.addColorStop(0,this.rgb(cc,(tint?.42:.30)*tone));g.addColorStop(.45,this.rgb(cc,(tint?.24:.13)*tone));g.addColorStop(1,this.rgb(cc,0));C.fillStyle=g;C.fillRect(x-w,ty-9,w*2,b-ty+20);
    // 渲染：谷里多染几层
    const nb=Math.round(150*clamp(w/300/k,.5,2.4));for(let i=0;i<nb;i++){const u=this.R(-1,1),v=this.r()**1.2*.8,z=1-G(u,v);if(z>.35)this.blot(X(u,v),Y(u,v),w*this.R(.025,.07),.10*z*tone*(1-v*.8),this.ink,1.5)}
    // 皴
    const area=w*h/(k*k),cnt=Math.round(clamp(area/(cun==='yu'?34:cun==='mi'?120:62),120,4200));
    if(cun==='mi'){for(let i=0;i<cnt;i++){const u=this.R(-1,1),v=this.r()**1.7*.85,z=1-G(u,v);if(this.r()<.35+z*.7)this.poly(this.oval(X(u,v),Y(u,v),this.R(5,11)*k,this.R(1.6,3)*k),(.12+.34*z)*(1-v)*tone)}}
    else for(let i=0;i<cnt;i++){let u=this.R(-1,1),v=this.r()**1.15*.86;const z=clamp(1.15-G(u,v),0,1);if(this.r()>.22+z*.95)continue;
      const len=cun==='yu'?this.R(.012,.035):this.R(.05,.15),st=cun==='yu'?2:6,sg=G(u+.02,v)-G(u-.02,v)>0?-1:1,pts=[];
      for(let q=0;q<=st;q++){pts.push([X(u,v),Y(u,v)]);v+=len/st;u+=sg*len*(cun==='fu'?.02:.16)/st*(.5+this.r())}
      const a=(.16+.62*z)*(1-v*.92)*tone;if(a>.02)this.brush(pts,{w:(cun==='yu'?this.R(1.6,3.2):cun==='fu'?this.R(1.4,4.5):this.R(.8,1.9))*k,a,f:cun==='fu'?t=>1-t*.8:t=>Math.sin(Math.PI*clamp(t*.9+.08,0,1)),j:.2})}
    // 脊线
    for(let i=0;i<Math.round(w/70/k)+2;i++){let u=this.R(-.9,.9),v=0;for(let t=0;t<14;t++){const e=G(u+.03,v)-G(u-.03,v);u+=clamp(e,-.03,.03)}const pts=[];for(;v<.62;v+=.045){pts.push([X(u,v),Y(u,v)]);const e=G(u+.02,v+.05)-G(u-.02,v+.05);u+=clamp(e*.3,-.022,.022)}this.brush(pts,{w:1.7*k,a:.42*tone,f:t=>1-t*.85,j:.5})}
    C.restore();
    // 轮廓：断断续续，浓淡不一
    for(let i=0;i<N;){const L=7+this.r()*16|0,seg=top.slice(i,i+L+1);if(seg.length>3&&this.r()>.08)this.brush(seg,{w:this.R(1.3,3.1)*k,a:this.R(.42,.86)*tone,j:.6,f:t=>.35+.65*Math.sin(Math.PI*t)});i+=L-1}
    // 苔点与山头小树
    if(tuft){const m=Math.round(w/(5*k)*tuft);for(let i=0;i<m;i++){const u=this.R(-.95,.95);if(fbm(u*7+s,s,2)<.47)continue;const X0=X(u,0),Y0=Y(u,0);
        if(this.r()<.5){const hh=this.R(5,13)*k*clamp(w/260/k,.55,1.5);this.line([[X0,Y0+1],[X0+this.R(-1,1),Y0-hh*.6]],.9*k,.6*tone);for(let q=0;q<5;q++)this.dot(X0+this.R(-.42,.42)*hh,Y0-hh*this.R(.35,1.05),hh*.17,.52*tone)}
        else this.dot(X0+this.R(-3,3)*k,Y0+this.R(0,5)*k,this.R(1.3,2.5)*k,.7*tone)}
      for(let i=0;i<m*.7;i++){const u=this.R(-.8,.8),v=this.r()*.5;if(G(u,v)<.45)this.dot(X(u,v),Y(u,v),this.R(1,2.2)*k,.5*tone*(1-v))}}
    if(mist)this.mist(x-w*.62,x+w*.62,b-h*mist*.08,h*mist*.55,.95);
    return {top,E,X,Y}
  }
  oval(x,y,a,b,r=0,n=14){const o=[];for(let i=0;i<n;i++){const t=i/n*TAU,X=Math.cos(t)*a,Y=Math.sin(t)*b;o.push([x+X*Math.cos(r)-Y*Math.sin(r),y+X*Math.sin(r)+Y*Math.cos(r)])}return o}

  /* 瀑：山间留白一线 */
  fall(x,y0,y1,w,o={}){const n=30,p=[],q=[],k=this.k;for(let i=0;i<=n;i++){const t=i/n,y=lerp(y0,y1,t),d=(this.n(3.1,t*2.6,3)-.5)*w*3.2*Math.min(1,t*3),z=w*(.42+.5*t+.35*(this.n(7.7,t*7,2)-.5));p.push([x+d-z,y]);q.push([x+d+z,y])}
    const sd=o.side??.08;if(sd)for(let i=2;i<n;i+=1){this.blot(p[i][0]-w*.8,p[i][1],w*1.5,sd*(1-i/n*.7));this.blot(q[i][0]+w*.8,q[i][1],w*1.5,sd*(1-i/n*.7))}
    this.poly([...p,...q.slice().reverse()],1,[216,200,162]);for(const e of[p,q])for(let i=0;i<n;){const L=3+this.r()*7|0;this.brush(e.slice(i,i+L+1),{w:this.R(1.6,3.6)*k,a:this.R(.4,.75)*(1-i/n*.5),j:.6});i+=L}
    for(let i=0;i<Math.max(3,w/5/k|0);i++){const u=this.R(.12,.88),a=this.r()*n*.5|0,b=a+6+this.r()*n*.45|0;this.line(p.map((A,j)=>[lerp(A[0],q[j][0],u),A[1]]).slice(a,b),.8*k,.24)}
    if(o.mist!==0){const m=Math.min(w*6,84*k);this.mist(x-m*.8,x+m*.8,y1-m*.2,m,.9);this.mist(x-m*.5,x+m*.5,y1,m*.8,.95)}}

  /* 松 */
  pine(x,y,h,lean=.25,o={}){const k=h/260,tr=[],s=this.r()*50;for(let i=0;i<=26;i++){const t=i/26;tr.push([x+lean*h*(t*t*.7+.16*Math.sin(t*5.2+s))+(fbm(t*3+s,1,2)-.5)*h*.08,y-h*.86*t])}
    this.brush(tr,{w:17*k,a:.5,f:t=>1-t*.74,j:.25});this.brush(tr,{w:17*k,a:.35,f:t=>1-t*.74,j:.3,dry:.9});
    for(let i=1;i<22;i++)for(let q=0;q<2;q++){const a=tr[i],z=15*k*(1-i/26*.74);if(this.r()<.75){this.c.strokeStyle=this.rgb(this.ink,.75);this.c.lineWidth=1*k;this.c.beginPath();this.c.arc(a[0]+this.R(-.3,.3)*z,a[1]+this.R(-4,4)*k,z*.24,.3,5.2);this.c.stroke()}}
    const leaf=(cx,cy,r)=>{this.blot(cx,cy,r*1.3,.17,this.ink,.6);const n=17;for(let i=0;i<=n;i++){const a=Math.PI+(i/n)*Math.PI+this.R(-.05,.05),l=r*this.R(.8,1.05);this.line([[cx+Math.cos(a)*r*.08,cy],[cx+Math.cos(a)*l,cy+Math.sin(a)*l*.72]],.85*k,.78)}};
    const bn=o.n||9;for(let i=0;i<bn;i++){const t=.36+.64*i/(bn-1),a=tr[Math.round(t*26)],d=i===bn-1?0:(i%2?1:-1),L=h*(.17+.27*(1-Math.abs(t-.55)))*this.R(.8,1.15),br=[];
      for(let q=0;q<=9;q++){const z=q/9;br.push([a[0]+d*L*z,a[1]-h*.045*Math.sin(z*3)+h*.05*z*z])}if(d)this.brush(br,{w:6*k*(1.25-t*.6),a:.72,f:t=>1-t*.8,j:.5});
      const m=d?4+(L/h*9|0):5;for(let q=0;q<m;q++){const z=d?.38+.68*q/(m-1):0,cx=d?a[0]+d*L*z:a[0]+(q-2)*15*k,cy=(d?lerp(a[1],a[1]+h*.03,z):a[1]+Math.abs(q-2)*5*k)+this.R(-5,3)*k;leaf(cx,cy,this.R(15,22)*k)}}
  }
  /* 竹，随风 */
  bamboo(x,y,h,wind=1){const k=h/420,s=this.r()*9,seg=9,pt=t=>[x+wind*h*.34*t*t+h*.02*Math.sin(t*6+s),y-h*t];
    for(let i=0;i<seg;i++){const a=i/seg+.004,b=(i+1)/seg-.006,p=[0,.25,.5,.75,1].map(z=>pt(lerp(a,b,z)));this.brush(p,{w:10*k*(1-i/seg*.5),a:.62-.02*i,f:t=>.8+.2*Math.abs(2*t-1),j:.08,dry:.5});const e=pt(b+.003);this.line([[e[0]-6*k,e[1]+1],[e[0]+6*k,e[1]-1]],1.7*k,.85)}
    const leaf=(X,Y,a,l,al)=>{const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([X+Math.cos(a+t*.22*wind)*l*t,Y+Math.sin(a+t*.22*wind)*l*t])}this.brush(p,{w:l*.17,a:al,f:t=>Math.sin(Math.PI*Math.min(1,t**.62)),j:.05})};
    for(let i=0;i<13;i++){const t=.34+.66*i/12,q=pt(t),d=i%3?1:-1,l=h*this.R(.10,.21),e=[q[0]+d*wind*l*.8,q[1]-l*.42];this.line([q,[lerp(q[0],e[0],.5),q[1]-l*.3],e],1.5*k,.7);const al=this.R(.5,.9);
      for(let g=0;g<3;g++){const X=lerp(q[0],e[0],.45+g*.3),Y=lerp(q[1],e[1],.45+g*.3),m=3+this.r()*3|0;for(let j=0;j<m;j++)leaf(X,Y,.55+(wind>0?0:1.9)+(j-m/2)*.34+this.R(-.1,.1),this.R(38,72)*k,al)}}
  }
  /* 枯木寒枝 */
  tree(x,y,h,lean=0,o={}){const tip=[],go=(X,Y,a,l,w,d)=>{const p=[],b=this.R(-.35,.35);for(let i=0;i<=6;i++){const t=i/6;p.push([X+Math.cos(a+b*t)*l*t,Y+Math.sin(a+b*t)*l*t])}this.brush(p,{w,a:.8,f:t=>1-t*.45,j:.45,dry:w>7?.6:0});const e=p[6];
      if(o.leaf&&d<3)for(let i=0;i<o.leaf*2;i++)this.dot(e[0]+this.R(-.7,.7)*l,e[1]+this.R(-.7,.5)*l,h*.0095*this.R(.7,1.5),this.R(.3,.75),o.c||this.ink);
      if(!d){tip.push(e);return}const n=this.r()<.35?3:2;for(let i=0;i<n;i++)go(e[0],e[1],a+b+(i-(n-1)/2)*this.R(.5,.95)+lean*.12,l*this.R(.66,.82),w*.62,d-1)};go(x,y,-Math.PI/2+lean*.4,h*.27,h*.05,o.d||5);return tip.sort((a,b)=>a[1]-b[1])}

  /* 水：细波（泽）与叠浪（坎） */
  ripple(x0,x1,y0,y1,a=.42){const k=this.k;let y=y0,g=3.2*k;while(y<y1){const am=1.1*k+(y-y0)/(y1-y0+1)*2.6*k,wl=(16+(y-y0)/(y1-y0+1)*30)*k;let x=x0+this.R(-20,20)*k;
      while(x<x1){const L=this.R(30,150)*k,p=[];if(this.n(x*.006/k,y*.03/k,2)>.40){for(let q=0;q<=L;q+=4*k)p.push([x+q,y+Math.sin((x+q)/wl*TAU+y)*am]);if(p.length>2)this.brush(p,{w:1.25*k,a:a*this.R(.6,1.1),j:.4})}x+=L+this.R(6,60)*k}y+=g;g*=1.13}}
  waves(x0,x1,y0,y1,{n=7,a=.7,am0=9,am1=34}={}){const k=this.k,C=this.c;for(let r=0;r<n;r++){const t=n>1?r/(n-1):1,yb=lerp(y0,y1,t**1.2),am=lerp(am0,am1,t)*k,cr=[],tips=[];let x=x0-this.R(20,140)*k;
      while(x<x1+60*k){const L=lerp(78,205,t)*k*this.R(.7,1.35),h=am*this.R(.55,1.2),m=16;for(let i=0;i<m;i++){const q=i/m,rise=Math.pow(Math.sin(Math.PI*Math.pow(q,1.55)),1.7),lean=h*.75*rise*rise*q;cr.push([x+L*q+lean,yb-h*rise])}const tp=cr.slice(-m).reduce((p,c)=>c[1]<p[1]?c:p);if(h>am*.8)tips.push([...tp,h]);x+=L}
      this.poly([...cr,[x1+80*k,y1+90*k],[x0-160*k,y1+90*k]],1,this.paper);const g=C.createLinearGradient(0,yb-am,0,yb+am*2);g.addColorStop(0,this.rgb(this.ink,.24*a));g.addColorStop(.5,this.rgb(this.ink,.10*a));g.addColorStop(1,this.rgb(this.ink,.02));C.fillStyle=g;C.beginPath();cr.forEach((q,i)=>i?C.lineTo(...q):C.moveTo(...q));C.lineTo(x1+80*k,yb+am*2.6);C.lineTo(x0-160*k,yb+am*2.6);C.fill();
      this.brush(cr,{w:lerp(1.5,2.9,t)*k,a:a,j:.55,f:()=>1});const m=3+Math.round(t*3);for(let i=1;i<=m;i++){const seg=cr.map((q,z)=>[q[0]-i*lerp(1.5,4,t)*k,lerp(q[1],yb,i/(m+1.6))+i*lerp(2.2,5.5,t)*k]);for(let z=0;z<seg.length;){const Ls=10+this.r()*26|0;if(this.r()<.8)this.brush(seg.slice(z,z+Ls),{w:.9*k,a:a*(.62-.07*i),j:.5});z+=Ls+(this.r()*5|0)}}
      if(t>.35)tips.forEach(([X,Y,h])=>{for(let c=0;c<3;c++){const R0=h*this.R(.10,.2),p=[];for(let q=0;q<=9;q++){const A=-2.4+q*.42;p.push([X+c*h*.16+Math.cos(A)*R0*(1-q*.06),Y+h*.05*c+Math.sin(A)*R0*(1-q*.06)])}this.brush(p,{w:1.5*k,a:a*.95,j:.4})}for(let c=0;c<4;c++)this.dot(X+this.R(-.2,.6)*h,Y-this.R(.1,.5)*h,1.1*k,a*.8)})}}
  /* 云：勾云成团 */
  cloud(x,y,w,a=.6,fill=1){const k=this.k,n=Math.max(4,Math.round(w/(26*k))),arc=[];let X=x-w/2;const b=[];for(let i=0;i<n;i++){const t=(i+.5)/n,r=w/n*.78*(.75+.8*Math.sin(Math.PI*t))*this.R(.85,1.2);b.push([X+w/n*.5,y-r*.45*Math.sin(Math.PI*t),r]);X+=w/n}
    if(fill){b.forEach(q=>{this.c.fillStyle=this.rgb(this.paper);this.c.beginPath();this.c.arc(q[0],q[1],q[2],0,TAU);this.c.fill()});this.poly(this.oval(x,y+w*.03,w*.56,w*.07),1,this.paper)}
    b.forEach((q,i)=>{const p=[];for(let j=0;j<=16;j++){const A=Math.PI*1.02+j/16*Math.PI*.96;p.push([q[0]+Math.cos(A)*q[2],q[1]+Math.sin(A)*q[2]])}this.brush(p.slice(i?2:0,i<n-1?15:17),{w:2*k,a:a,j:.5});const sp=[];for(let j=0;j<=20;j++){const A=Math.PI*1.1+j/20*Math.PI*1.75,R=q[2]*(.62-.44*j/20);sp.push([q[0]+Math.cos(A)*R,q[1]+Math.sin(A)*R*.95])}if(this.r()<.62)this.brush(sp,{w:1.3*k,a:a*.75,j:.5})});
    const p=[];for(let i=0;i<=20;i++){const t=i/20;p.push([x-w*.62+w*1.24*t,y+w*.045*Math.sin(t*9)+w*.02])}this.brush(p,{w:1.8*k,a:a*.8,j:.6})}
  cloudsea(y,h,rows=4){for(let r=0;r<rows;r++){const t=r/(rows-1||1),Y=y+h*t;let x=-this.W*.1+this.R(-60,0);while(x<this.W*1.1){const w=this.W*this.R(.26,.46)*(.7+.5*t);this.cloud(x+w/2,Y+this.R(-8,8)*this.k,w,.34+.34*t);x+=w*.82}}}
  /* 雨云、雷云 */
  storm(y,h,a=.5,x0=-.06,x1=.55){for(let i=0;i<150;i++){const x=lerp(x0,x1,this.r())*this.W,Y=y+h*this.r()**1.3*(.55+.75*this.n(x/this.W*3,1.7,2));this.blot(x,Y,this.R(.05,.15)*this.W,a*.36*this.R(.35,1),this.ink,this.R(.32,.62))}
    for(let i=0;i<26;i++){const x=lerp(x0,x1-.08,this.r())*this.W,Y=y+h*this.R(.15,1),L=this.R(.08,.24)*this.W,p=[];for(let q=0;q<=10;q++){const t=q/10;p.push([x+L*t,Y+Math.sin(t*3+i)*7*this.k])}this.brush(p,{w:this.R(5,15)*this.k,a:a*.30,j:.7,dry:.9})}}
  rain(y0,y1,sl=.32,n=130,a=.42,x0=-.1,x1=1.15){for(let i=0;i<n;i++){const x=lerp(x0,x1,this.r())*this.W,y=this.R(y0,y1),l=this.R(24,80)*this.k;this.line([[x,y],[x-l*sl,y+l]],this.R(.6,1.3)*this.k,a*this.R(.3,1))}}
  bolt(x,y,h,w=1){const go=(X,Y,L,z,dir,d)=>{const p=[[X,Y]],n=5+this.r()*3|0;let g=this.r()<.5?1:-1;for(let i=0;i<n;i++){const l=L/n*this.R(.7,1.35);X+=g*l*this.R(.35,.95)+dir*l*.35;Y+=l*this.R(.7,1);g=-g;p.push([X,Y])}const o=[];p.forEach((q,i)=>{if(i){const a=p[i-1];o.push([lerp(a[0],q[0],.5)+this.R(-1.5,1.5),lerp(a[1],q[1],.5)])}o.push(q)});this.brush(o,{w:z,a:.88,c:this.zhu,f:t=>1-t*.8,j:.45});if(d)for(let i=1;i<p.length-1;i+=2)if(this.r()<.75)go(...p[i],L*this.R(.28,.45),z*.55,this.r()<.5?-1.5:1.5,d-1)};
    this.blot(x+h*.05,y+h*.22,h*.42,.15,this.zhu,1.2);go(x,y,h,5.2*w*this.k,.25,2)}
  /* 云雷纹：青铜器上的回旋 */
  leiwen(x,y,s,a=.82){const p=[];let l=s,X=x-s/2,Y=y+s/2,d=0;const D=[[0,-1],[1,0],[0,1],[-1,0]];p.push([X,Y]);const g=s*.155;for(let i=0;i<9;i++){const L=i<2?l:l-g*Math.floor(i/2)*1.0;const n=6;for(let q=1;q<=n;q++)p.push([X+D[d][0]*L*q/n,Y+D[d][1]*L*q/n]);X+=D[d][0]*L;Y+=D[d][1]*L;d=(d+1)%4;if(L<g*1.2)break}this.brush(p,{w:s*.085,a,f:()=>1,j:.22,dry:.8})}
  /* 日、火、灯 */
  sun(x,y,r){const c=this.c;c.save();c.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,z=r*(1+.014*(this.n(Math.cos(a)*2,Math.sin(a)*2,2)-.5)*2);i?c.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z):c.moveTo(x+z,y)}c.closePath();c.clip();c.fillStyle=this.rgb(this.zhu,.86);c.fillRect(x-r-2,y-r-2,r*2+4,r*2+4);for(let i=0;i<60;i++)this.blot(x+this.R(-1,1)*r,y+this.R(-1,1)*r,r*this.R(.2,.5),.10,this.r()<.5?[120,22,12]:[222,96,60]);c.restore()}
  /* 月随农历圆缺：d 为农历日 */
  moon(x,y,r,d=15){for(let i=0;i<90;i++){const a=this.r()*TAU,z=r*this.R(1.3,4.6);this.blot(x+Math.cos(a)*z*1.25,y+Math.sin(a)*z*.7,r*this.R(1.2,2.8),.030,this.ink,.7)}
    const p=(d-1)/29.53,k=Math.cos(TAU*p),s=p<.5?1:-1,P=[];for(let i=0;i<=24;i++){const t=(i/24-.5)*Math.PI;P.push([x+s*r*Math.cos(t),y+r*Math.sin(t)])}for(let i=24;i>=0;i--){const t=(i/24-.5)*Math.PI;P.push([x+s*r*k*Math.cos(t),y+r*Math.sin(t)])}
    this.poly(this.oval(x,y,r,r,0,48),.05);this.poly(P,1,[233,222,190]);const c=this.c;c.save();c.beginPath();P.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.clip();for(let i=0;i<5;i++)this.blot(x+this.R(-.4,.4)*r,y+this.R(-.4,.4)*r,r*this.R(.2,.4),.05);c.restore()}
  fire(x,y,h){const k=h/200;this.blot(x,y-h*.32,h*1.05,.26,this.zhu,1.05);const go=(X,H,w,b,lean,a,c,curl)=>{const p=[];for(let i=0;i<=20;i++){const t=i/20;p.push([X+Math.sin(t*3.5+b)*H*.10*(.3+t)+lean*H*.22*t*t,y-H*t])}if(curl){const e=p[20],d=curl;for(let i=1;i<=9;i++){const A=i/9*4.1;p.push([e[0]+d*Math.sin(A)*H*.055*(1-i*.05),e[1]-(1-Math.cos(A))*H*.045])}}this.brush(p,{w,a,c,f:t=>Math.sin(Math.PI*Math.min(1,.16+t*.86))**1.1,j:.22})};
    for(let i=0;i<15;i++){const u=this.R(-1,1);go(x+u*h*.3,h*(1-.5*Math.abs(u))*this.R(.6,1.05),h*this.R(.06,.13),this.r()*6,-u*.7,.34,this.zhu,0)}
    for(let i=0;i<8;i++){const u=this.R(-1,1);go(x+u*h*.2,h*(.75-.3*Math.abs(u))*this.R(.6,1),h*this.R(.04,.08),this.r()*6,-u*.6,.5,i%2?[214,104,48]:this.zhu,0)}
    for(let i=0;i<9;i++){const u=(i-4)/4+this.R(-.1,.1);go(x+u*h*.33,h*(1.02-.42*Math.abs(u))*this.R(.75,1.1),h*.022,this.r()*6,-u*.7,.62,this.ink,u<0?-1:1)}
    for(let i=0;i<5;i++){const d=i%2?1:-1;this.brush([[x-d*h*this.R(.26,.36),y+h*this.R(.02,.07)],[x,y-h*.015],[x+d*h*this.R(.22,.32),y+h*.03]],{w:11*k,a:.85,j:.45,dry:.8})}for(let i=0;i<16;i++)this.dot(x+this.R(-.42,.5)*h,y-h*this.R(.85,1.5),this.R(1,2.2)*k,.7,this.zhu)}
  /* 地：田垄与断面 */
  field(y0,y1){const {W}=this,k=this.k,cx=W*this.R(.3,.7);for(let i=0;i<13;i++){const t=(i/12)**1.6,y=lerp(y0,y1,t),p=[];for(let x=-10;x<=W+10;x+=W/22)p.push([x,y+(this.n(x*.004/k,t*4,2)-.5)*16*k]);this.brush(p,{w:lerp(.9,2.2,t)*k,a:lerp(.32,.55,t),f:()=>1,j:.7})}
    for(let i=0;i<15;i++){const u=(i/14-.5)*3.6,p=[];for(let q=0;q<=8;q++){const t=q/8;p.push([cx+(u*W*.5)*(.16+.84*t**1.5),lerp(y0,y1,t)])}this.brush(p,{w:1.2*k,a:.3,f:t=>.3+.7*t,j:.6})}
    for(let i=0;i<150;i++){const t=this.r()**.8,y=lerp(y0,y1,t),x=this.R(0,W),l=lerp(2,8,t)*k;for(let q=-1;q<2;q++)this.line([[x,y],[x+q*l*.4,y-l]],.8*k,.42)}}
  soil(y0,y1){const {W}=this,k=this.k,t=[];for(let x=-6;x<=W+6;x+=8*k)t.push([x,y0+(this.n(x*.006/k,8.8,3)-.5)*22*k]);this.poly([...t,[W+6,y1],[-6,y1]],1,this.paper);const g=this.c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,this.rgb(this.zhe,.46));g.addColorStop(.35,this.rgb(this.zhe,.25));g.addColorStop(1,this.rgb(this.zhe,.10));this.c.fillStyle=g;this.c.beginPath();t.forEach((q,i)=>i?this.c.lineTo(...q):this.c.moveTo(...q));this.c.lineTo(W+6,y1);this.c.lineTo(-6,y1);this.c.fill();
    this.brush(t,{w:3.4*k,a:.82,f:()=>1,j:.6});for(let r=1;r<5;r++){const p=t.map(q=>[q[0],q[1]+r*r*4.5*k+r*9*k+(this.n(q[0]*.01/k,r*3,2)-.5)*12*k]).filter((_,i)=>this.n(i*.09,r*7,2)>.38);for(let i=0;i<p.length;){const L=6+this.r()*12|0;this.brush(p.slice(i,i+L),{w:1.3*k,a:.42-.06*r,j:.5});i+=L+2}}
    t.forEach((q,i)=>{if(this.n(i*.13,3,2)>.45)for(let g=0;g<4;g++){const a=this.R(-2.1,-1),l=this.R(5,15)*k;this.brush([q,[q[0]+Math.cos(a)*l*.6,q[1]+Math.sin(a)*l*.7],[q[0]+Math.cos(a)*l*1.1,q[1]+Math.sin(a)*l]],{w:1.6*k,a:.7,f:t=>1-t})}});return t}
  /* 荷、苇、舟、鹤、雁、屋、人 */
  lotus(x,y,s){const k=s/60;[[0,0,1],[-1.5,.35,.8],[1.45,.5,.9],[.55,-.75,.65]].forEach(([a,b,z],i)=>{const X=x+a*s*.8,Y=y+b*s*.6,R=s*.62*z;this.line([[X,Y],[X+4*k,Y+s*1.1]],1.6*k,.55);this.poly(this.oval(X,Y,R,R*.38,this.R(-.12,.12),26).map(q=>[q[0],q[1]+this.R(-2,2)*k]),.34+.1*(i%2));for(let v=0;v<9;v++){const t=v/9*TAU;this.line([[X,Y],[X+Math.cos(t)*R*.92,Y+Math.sin(t)*R*.35]],.9*k,.5)}});
    this.flower(x-s*.35,y-s*1.25,s*.62,y)}
  flower(X,Y,r,yb){const c=this.c,k=r/36;this.brush([[X,Y+r*.1],[X+3*k,lerp(Y,yb,.5)],[X+7*k,yb]],{w:3*k,a:.6,f:()=>1});
    const pet=(a,l,w,fill)=>{const L=[],Q=[];for(let i=0;i<=12;i++){const t=i/12,o=w*Math.sin(Math.PI*Math.pow(t,.72))*(t>.97?0:1);const ux=Math.sin(a),uy=-Math.cos(a),bx=X+ux*l*t+Math.sin(a)*l*.12*Math.sin(Math.PI*t),by=Y+uy*l*t;L.push([bx-uy*o*-1,by+ux*o*-1]);Q.push([bx-uy*o,by+ux*o])}const all=[...L,...Q.reverse()];this.poly(all,1,[222,198,164]);this.poly(all,fill,this.zhu);this.line([...L],1*k,.55);this.line([...Q],1*k,.55)};
    [[-1.25,.95],[1.25,.95],[-.85,1.08],[.85,1.08],[-.42,1.16],[.42,1.16],[0,1.2]].forEach(([a,z],i)=>pet(a,r*z,r*.21,.20+.05*(i%3)));pet(-.62,r*.72,r*.2,.34);pet(.62,r*.72,r*.2,.34);pet(0,r*.74,r*.22,.40)}
  reeds(x,y,h,n=16,d=1){for(let i=0;i<n;i++){const X=x+this.R(-.5,.5)*h*1.1,H=h*this.R(.6,1.1),p=[];for(let q=0;q<=8;q++){const t=q/8;p.push([X+d*H*.32*t*t,y-H*t])}this.brush(p,{w:1.9*this.k,a:this.R(.4,.8),f:t=>1-t*.8});if(this.r()<.5){const e=p[8];for(let j=0;j<8;j++)this.line([[e[0]-d*j*1.6*this.k,e[1]+j*2.6*this.k],[e[0]+d*(5-j*.4)*this.k,e[1]+(j*3-3)*this.k]],.9*this.k,.55)}}}
  boat(x,y,s){const k=s/70;this.poly([[x-s*.5,y-5*k],[x-s*.36,y+6*k],[x+s*.36,y+6*k],[x+s*.52,y-7*k],[x+s*.3,y],[x-s*.3,y+1]],.82);this.poly([[x-s*.18,y],[x-s*.14,y-15*k],[x+s*.14,y-15*k],[x+s*.18,y]],.5);for(let i=0;i<5;i++)this.line([[x-s*.15+i*s*.07,y-15*k],[x-s*.15+i*s*.07,y]],.8*k,.7);this.person(x+s*.33,y-2*k,s*.3);this.line([[x+s*.36,y-s*.3],[x+s*.58,y+s*.2]],1.2*k,.75)}
  person(x,y,h,d=1){const k=h/30,bd=[[x-5*k,y],[x-6*k,y-9*k],[x-3.5*k,y-20*k],[x+3.5*k,y-20*k],[x+7*k,y-9*k],[x+5*k,y]];this.poly(bd,1,[206,190,150]);this.poly(bd,.16,this.ink);this.brush([[x-3*k,y-20*k],[x-7*k,y-8*k],[x-5*k,y]],{w:1.8*k,a:.85});this.brush([[x+3*k,y-20*k],[x+8*k,y-9*k],[x+5*k,y]],{w:1.8*k,a:.85});this.line([[x-5*k,y],[x+5*k,y]],1.5*k,.8);this.c.fillStyle=this.rgb([216,190,150]);this.c.beginPath();this.c.arc(x+d*k,y-24*k,3.6*k,0,TAU);this.c.fill();this.c.strokeStyle=this.rgb(this.ink,.8);this.c.lineWidth=1*k;this.c.stroke();this.dot(x+d*.2*k,y-28.5*k,2.4*k,.9)}
  hut(x,y,s,lit=1){const k=s/80;if(lit)this.blot(x,y-s*.2,s*.8,.35,[214,120,48]);this.poly([[x-s*.36,y],[x-s*.36,y-s*.32],[x+s*.36,y-s*.32],[x+s*.36,y]],1,this.paper);if(lit)this.poly([[x-s*.14,y],[x-s*.14,y-s*.27],[x+s*.13,y-s*.27],[x+s*.13,y]],.86,[205,104,38]);
    [-.36,-.14,.13,.36].forEach(u=>this.brush([[x+u*s,y+1],[x+u*s,y-s*.33]],{w:2.6*k,a:.85,f:()=>1,j:.3}));for(let i=0;i<4;i++)this.line([[x+.16*s+i*s*.05,y-s*.3],[x+.16*s+i*s*.05,y-2]],.8*k,.55);
    const rf=[[x-s*.55,y-s*.27],[x-s*.3,y-s*.56],[x+s*.28,y-s*.6],[x+s*.56,y-s*.29]];this.poly(rf,1,this.paper);this.poly(rf,.34);for(let i=0;i<46;i++){const t=this.r(),a=[lerp(rf[1][0],rf[2][0],t),lerp(rf[1][1],rf[2][1],t)],b=[lerp(rf[0][0],rf[3][0],t),lerp(rf[0][1],rf[3][1],t)],m=this.R(0,.4);this.line([[lerp(a[0],b[0],m),lerp(a[1],b[1],m)],[lerp(a[0],b[0],m+.55),lerp(a[1],b[1],m+.55)+this.R(-1,3)*k]],1.2*k,.6)}
    this.brush([rf[1],rf[2]],{w:4.5*k,a:.88,j:.5});this.brush([rf[0],rf[1]],{w:2*k,a:.8});this.brush([rf[2],rf[3]],{w:2*k,a:.8});this.brush([rf[0],[x,y-s*.27],rf[3]],{w:2.6*k,a:.8,j:.8,f:()=>1});this.line([[x-s*.42,y+1],[x+s*.42,y+1]],1.8*k,.8)}
  crane(x,y,s,d=1,up=1){const k=s/100,P=q=>[x+d*q[0]*k,y+q[1]*k],B=(p,w,a=.85,f,c)=>this.brush(p.map(P),{w:w*k,a,f,c:c||this.ink,j:.25}),W=[236,226,198];
    const wing=(ox,oy,L,ang,al)=>{const root=[ox,oy],tip=[ox+Math.cos(ang)*L,oy+Math.sin(ang)*L],m=[(root[0]+tip[0])/2+Math.sin(ang)*L*.16,(root[1]+tip[1])/2-Math.cos(ang)*L*.16],lead=[];for(let i=0;i<=12;i++){const t=i/12;lead.push([(1-t)**2*root[0]+2*t*(1-t)*m[0]+t*t*tip[0],(1-t)**2*root[1]+2*t*(1-t)*m[1]+t*t*tip[1]])}
      const n=[-Math.sin(ang),Math.cos(ang)],sg=n[1]>0?1:-1,wd=t=>L*.34*Math.sin(Math.PI*Math.min(1,.22+t*.74)),trail=lead.map((q,i)=>{const t=i/12;return[q[0]+n[0]*sg*wd(t)-Math.cos(ang)*L*.10*(1-t),q[1]+n[1]*sg*wd(t)]});
      this.poly([...lead,...trail.slice().reverse()].map(P),1,W);for(let i=1;i<=12;i++){const a=lead[i],b=trail[i],dark=i>7||i<4;B([[lerp(a[0],b[0],dark?.38:.55),lerp(a[1],b[1],dark?.38:.55)],[lerp(a[0],b[0],1.02),lerp(a[1],b[1],1.02)]],dark?5.2:1.3,dark?al:.5,t=>.6+.4*Math.sin(Math.PI*t))}B(lead,2.2,.85,t=>1-t*.5)};
    wing(6,-3,64,-2.15*up,.62);this.poly([[-20,3],[-6,-5],[14,-7],[32,-6],[40,-9],[36,1],[16,8],[-4,8]].map(P),1,W);B([[-20,3],[-6,-5],[14,-7],[32,-6]],1.8);B([[-18,5],[0,9],[18,8],[36,0]],1.8);wing(12,-4,74,-1.18*up,.88);
    B([[34,-6],[48,-10],[60,-18],[74,-20],[84,-22]],4.6,.9,t=>1-t*.45);B([[84,-22],[100,-20]],2,.85,t=>1-t*.7);this.dot(...P([83,-24.5]),2.7*k,.95,this.zhu);B([[-18,5],[-44,10],[-72,10]],1.7);B([[-18,7],[-44,14],[-70,15]],1.7)}
  /* 立鹤 */
  heron(x,y,s,d=1){const k=s/100,P=q=>[x+d*q[0]*k,y+q[1]*k],B=(p,w,a=.85,f)=>this.brush(p.map(P),{w:w*k,a,f,j:.25}),W=[236,226,198];this.poly([[-30,-44],[-12,-58],[14,-56],[26,-48],[12,-36],[-10,-34]].map(P),1,W);B([[-30,-44],[-12,-58],[14,-56],[26,-50]],2);B([[-28,-42],[-8,-33],[12,-36],[24,-46]],2);for(let i=0;i<6;i++)B([[-16-i*2,-44+i*1.5],[-32-i*2.4,-30+i*2.6]],5,.86,t=>1-t*.6);B([[22,-50],[32,-62],[28,-78],[36,-90]],4.6,.9,t=>1-t*.4);B([[36,-90],[54,-96]],2,.85,t=>1-t*.7);this.dot(...P([34,-93]),2.8*k,.95,this.zhu);B([[-2,-35],[0,-18],[-2,0]],1.8,.85,()=>1);B([[6,-36],[14,-20],[4,-14]],1.8,.85,()=>1)}
  geese(x,y,s,n=7,d=1){for(let i=0;i<n;i++){const j=Math.ceil(i/2),u=i%2?1:-1,X=x-d*j*s*1.5,Y=y+u*j*s*.62+j*s*.12,z=s*.5;this.brush([[X-z,Y-z*.4],[X-z*.35,Y-z*.55],[X,Y]],{w:1.9*this.k,a:.82});this.brush([[X,Y],[X+z*.4,Y-z*.58],[X+z,Y-z*.35]],{w:1.9*this.k,a:.82})}}
  dipper(x,y,s,rot=0){const p=[[0,0],[.42,.06],[.74,.2],[1.06,.34],[1.14,.72],[1.66,.76],[1.72,.32]].map(([a,b])=>[x+(a*Math.cos(rot)-b*Math.sin(rot))*s,y+(a*Math.sin(rot)+b*Math.cos(rot))*s]);this.line(p,1*this.k,.5);this.line([p[6],p[3]],1*this.k,.5);p.forEach(q=>{this.c.fillStyle=this.rgb(this.paper);this.c.beginPath();this.c.arc(q[0],q[1],5*this.k,0,TAU);this.c.fill();this.c.strokeStyle=this.rgb(this.ink,.85);this.c.lineWidth=1.6*this.k;this.c.stroke()})}
  windlines(y0,y1,n=9){for(let i=0;i<n;i++){const y=this.R(y0,y1),x=this.R(-.1,.55)*this.W,L=this.R(.28,.6)*this.W,p=[];for(let q=0;q<=22;q++){const t=q/22;p.push([x+L*t,y+Math.sin(t*4.4+i)*12*this.k-t*18*this.k])}const e=p[22];if(i%2)for(let q=1;q<=12;q++){const a=q/12*4.6;p.push([e[0]+Math.sin(a)*(17-q)*this.k,e[1]-(1-Math.cos(a))*(16-q)*this.k])}this.brush(p,{w:2*this.k,a:.42,j:.7})}for(let i=0;i<18;i++){const x=this.R(0,1)*this.W,y=this.R(y0,y1+40);this.poly(this.oval(x,y,this.R(4,8)*this.k,this.R(1.6,3)*this.k,this.R(-1,1)),.6)}}
}
return {Ink,RNG,fbm,clamp,lerp}
})();
