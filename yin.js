/* 声音：全是当场算出来的，没有一段录音。
   这一份文件用在两处：放进 Worker 里的，在后头把一个个音算好，不耽误画面；网页里的，管接线、开关和曲子 */
const YINKU=sr=>{
  let sd=Date.now()>>>0;const rr=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},R=(a,b)=>a+(b-a)*rr();
  const TAU=Math.PI*2,N=t=>Math.max(1,Math.round(t*sr)),kong=t=>new Float32Array(N(t)),sha=n=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=rr()*2-1;return a};
  const BIAO=new Float32Array(8193);for(let i=0;i<8193;i++)BIAO[i]=Math.sin(TAU*i/8192);
  /* 二阶滤波，就地改 */
  const lv=(a,ty,f,q=.707)=>{const w=TAU*Math.min(f,sr*.45)/sr,c=Math.cos(w),al=Math.sin(w)/2/q,a0=1+al,a1=-2*c/a0,a2=(1-al)/a0,b0=(ty==='lp'?(1-c)/2:ty==='hp'?(1+c)/2:al)/a0,b1=(ty==='lp'?1-c:ty==='hp'?-1-c:0)/a0,b2=(ty==='bp'?-al:(ty==='lp'?1-c:1+c)/2)/a0;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<a.length;i++){const x=a[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;a[i]=y}return a};
  /* 敲一下，响起来的是几个渐弱的正弦：[频率, 轻重, 几秒静下来] */
  const qiao=(o,t,M,g=1)=>{const s=N(t);for(const[f,a,T]of M){if(f>sr*.45||a*g<1e-6)continue;const r=Math.exp(-6.91/T/sr),w=TAU*f/sr,k=2*r*Math.cos(w),r2=r*r,e=Math.min(o.length,s+Math.ceil(T*1.5*sr));let y1=a*g*r*Math.sin(w),y2=0;for(let i=s+1;i<e;i++){o[i]+=y1;const y=k*y1-r2*y2;y2=y1;y1=y}}return o};
  /* 沙的一下：一小段渐弱的杂声 */
  const ca=(o,t,d,g,ty,f,q)=>{const n=N(d*4),a=sha(n);for(let i=0;i<n;i++)a[i]*=Math.exp(-i/sr/d);lv(a,ty,f,q);const s=N(t);for(let i=0;i<n&&s+i<o.length;i++)o[s+i]+=a[i]*g;return o};
  const dou=(M,d=.02,e=.25)=>M.map(([f,a,T])=>[f*(1+R(-d,d)),a*(1+R(-e,e)),T*(1+R(-e,e)*.6)]);
  const shou=(o,t=.01)=>{const n=Math.min(o.length,N(t));for(let i=0;i<n;i++)o[o.length-1-i]*=i/n;return o};
  const qi=(o,p)=>{let m=0;for(const c of o)for(const x of c)m=Math.max(m,Math.abs(x));if(m)for(const c of o)for(let i=0;i<c.length;i++)c[i]*=p/m;return o};

  /* ───── 古琴 ─────
     一根弦拆成许多次泛音，各有各的轻重与长短。b：san 散音，an 按音，fan 泛音。zou：左手怎么走，[[几秒, 离本音几分]…] */
  const TI=[[172,.55,7],[262,.7,8],[395,.6,8],[560,.5,8],[820,.42,7],[1240,.32,6],[1850,.2,6]];                  // 琴体自己爱响的几处
  const xiangti=f=>{let s=.75;for(const[c,g,q]of TI){const x=f/c;s+=g/Math.sqrt((1-x*x)**2+(x/q)**2)*.24}const l=f/185;return s*(l*l/(1+l*l))/Math.sqrt(1+(f/3700)**4)};
  const qin=({f,b='san',d=1,zou=[],T=7})=>{const o=kong(T),n=o.length,p=b==='fan'?R(.13,.17):R(.1,.145),fs=(b==='fan'?2800:2700)+(b==='fan'?2900:3700)*d,[s1,s2,s3]={san:[.46,1.05,.85],an:[1.0,1.0,.5],fan:[.95,1.15,.85]}[b],K=32;
    /* 左手的走动，先算成一条线 */
    const L=Math.ceil(n/K)+1,c=new Float32Array(L),beng=(b==='fan'?5:17)*d*d;if(zou.length){let j=0;for(let i=0;i<L;i++){const t=i*K/sr;while(j<zou.length-1&&zou[j+1][0]<=t)j++;const[A,x]=zou[j],[B,y]=zou[Math.min(j+1,zou.length-1)],u=B>A?Math.min(1,(t-A)/(B-A)):1;c[i]=x+(y-x)*(u*u*(3-2*u))}}
    for(let i=0;i<L&&i*K<sr*1.2;i++)c[i]+=beng*Math.exp(-i*K/sr/.13);
    const M=Math.min(64,Math.floor(Math.min(9500,sr*.42)/f));
    for(let m=1;m<=M;m++){const h=m*Math.sqrt(1+3.6e-5*m*m*(b==='fan'?4:1)),fm=f*h,kh=fm/1000;let A=Math.sin(m*Math.PI*p)/m*Math.exp(-((fm/fs)**1.6))*xiangti(fm)*(1+R(-.16,.16));if(b==='fan')A*=m===1?1:1.3/m**.55;if(Math.abs(A)<2e-5)continue;
      const sg=(s1+s2*kh+s3*kh*kh)*(1+R(-.14,.14));
      for(const[g,sx,df]of[[1,1.12,0],[R(.16,.29),.52,R(.1,1.5)]]){let re=A*g,im=0;const dc=Math.exp(-sg*sx/sr),w0=TAU*(fm+df)/sr;let cr=dc*Math.cos(w0),ci=dc*Math.sin(w0),e=Math.min(n,Math.ceil(Math.log(Math.abs(re)/3e-6)/(sg*sx)*sr)),lc=0;
        for(let i=0,k=0;i<e;k++){if(c[k]!==lc){lc=c[k];const w=w0*2**(lc/1200);cr=dc*Math.cos(w);ci=dc*Math.sin(w)}for(const z=Math.min(e,i+K);i<z;i++){o[i]+=re;const t=re*cr-im*ci;im=re*ci+im*cr;re=t}}}}
    let pk=0;for(let i=0;i<Math.min(n,N(.4));i++)pk=Math.max(pk,Math.abs(o[i]));const g=(b==='fan'?.30:.36)*(.45+.55*d)/(pk||1);for(let i=0;i<n;i++)o[i]*=g;
    for(let i=0,k=N(.0011);i<k;i++)o[i]*=i/k;                                                    // 离弦那一下，不是平地起
    const h=.022*(.4+d);ca(o,0,b==='fan'?.0045:.0036,h*(b==='fan'?9:6.2),'bp',3700,.8);qiao(o,0,dou([[104,.9,.12],[171,1,.1],[266,.7,.075],[412,.35,.05]],.03),h*(b==='fan'?1.6:2.2));      // 指甲碰弦，琴面一震
    if(b==='fan'){const k=f<200?2:f<330?R(0,1)<.5?2:3:4,Q=[];for(let j=1;j<22;j++)if(j%k)Q.push([f/k*j*Math.sqrt(1+3.6e-5*j*j),Math.sin(j*Math.PI*p)/Math.sqrt(j)*xiangti(f/k*j)*R(.7,1.3),R(.08,.22)]);qiao(o,0,Q,.11*(.5+d*.6))}
    /* 手指在弦上走，有一点擦声 */
    if(zou.length){const s=sha(n);lv(s,'bp',1150,.8);let v=0;for(let i=0;i<n;i++){const k=i/K|0,q=Math.abs(c[Math.min(L-1,k+1)]-c[k]);v+=(Math.min(1,q/3.2)-v)*.0016;o[i]+=s[i]*v*.0055*(.4+d)}}
    return[shou(o,.5)]};

  /* ───── 洞箫 ─────
     zi：一句里的几个音 [频率, 几秒, 装饰]。起音是一口气扑上去，长音过一会儿才起颤；照着真箫的声谱定的轻重 */
  const xiao=({zi,d=.7})=>{let T=.3;for(const z of zi)T+=z[1];const n=N(T+.3),o=new Float32Array(n),K=32,L=Math.ceil(n/K)+2,F=new Float32Array(L),E=new Float32Array(L),Q=new Float32Array(L),V=new Float32Array(L),B=[];
    let t0=.04;zi.forEach(([f,s,zs],i)=>{const a=Math.floor(t0*sr/K),b=Math.min(L,Math.ceil((t0+s)*sr/K)),pf=i?zi[i-1][0]:f,mo=i===zi.length-1,qc=R(.4,.8),sh=R(12,23),lv0=R(4.3,4.8),p0=R(0,6);
      B.push([a,[1,R(.08,.2),R(.08,.19),R(.018,.046),R(.006,.018),R(.004,.012),R(.002,.005),R(.0014,.003),.001,.0007]]);
      for(let k=a;k<b;k++){const t=(k-a)*K/sr,u=t/s;let q=f;
          if(zs==='die'&&t<.075)q=f*1.125;if(zs==='da'&&t<.055)q=f*.89;                                      // 叠音、打音
          if(i&&t<.02&&!zs)q=pf*(f/pf)**(t/.02);if(!i)q=f*(1-.018*Math.exp(-t/.05));if(mo&&u>.9)q=f*(1-.02*(u-.9)/.1);
          const z=Math.max(0,Math.min(1,(t-qc)/.9))*Math.min(1,Math.max(0,(s-t)/.25)),w=Math.sin(TAU*lv0*t+p0+.8*Math.sin(t*1.3+i));F[k]=q*2**(z*w*sh/1200);V[k]=z*w;
          let e=i?1-.82*Math.exp(-t/.035):(1-Math.exp(-t/.016))*(.82+.18*Math.min(1,t/.13));e*=1-.22*u;if(mo){const r=s-t;if(r<.22)e*=Math.max(0,r/.22)**1.3}E[k]=e;Q[k]=(i?.35:1)*Math.exp(-((t-.012)**2)/(t<.012?.00005:.0011))}t0+=s});
    /* 吐气的沙声：到三四千赫为止 */
    const s1=sha(n);lv(s1,'hp',760,.6);lv(s1,'lp',3300,.75);lv(s1,'lp',4200,.6);const jd=sha(L);let j1=0;for(let k=0;k<L;k++){j1+=(jd[k]-j1)*.02;jd[k]=j1}
    const ph=new Float64Array(10),wd=B[0][1].map((_,h)=>[R(.3,1.4),R(0,6),h?R(.12,.3):.03]),H=B[0][1].slice(),G=new Float32Array(10);let f=zi[0][0],e=0,q=0,v=0,b=0;
    for(let i=0;i<n;i++){const k=i/K|0;if(i%K===0){while(b<B.length-1&&B[b+1][0]<=k)b++;for(let h=0;h<10;h++){H[h]+=(B[b][1][h]-H[h])*.05;G[h]=H[h]*e**(1+h*.45)*(1+wd[h][2]*Math.sin(i/sr*wd[h][0]*TAU+wd[h][1]))}}
      f+=((F[k]||f)*(1+jd[k]*.02)-f)*.03;e+=((E[k]||0)-e)*.006;q+=((Q[k]||0)-q)*.01;v+=((V[k]||0)-v)*.01;let s=0;
      for(let h=0;h<10;h++){const fh=f*(h+1);if(fh>sr*.45)break;ph[h]+=fh/sr;if(ph[h]>1)ph[h]-=1;s+=G[h]*(1+v*(h?.36+h*.06:.1)+jd[k]*2.2)*BIAO[ph[h]*8192|0]}
      o[i]=s*.26+s1[i]*(e*(1+.35*v)*(1+.5*BIAO[ph[0]*8192|0])*.040+q*.23)}
    return[qi([shou(o,.2)],.34*(.4+.6*d))[0]]};

  /* ───── 金石 ───── */
  const shuang=(M,b)=>M.flatMap(([f,a,T],i)=>[[f,a*.62,T],[f+b*(1+i*.45)*R(.8,1.2),a*.5,T*.9]]);                         // 圆的东西不会正圆，一个音分成两个，荡来荡去
  const qing=({f=347.6,T=8,d=1})=>{const o=kong(T);qiao(o,0,shuang([[f,1,T],[f*2.8,.5,T*.83],[f*5.2,.3,T*.4],[f*8.3,.08*d,T*.22],[f*11.9,.12*d,T*.12]],2),1);ca(o,0,.004,.5*d,'bp',3000,.7);for(let i=0,k=N(.0025);i<k;i++)o[i]*=i/k;return qi([shou(o,1)],.5)};
  const zhong=({f=146.6})=>{const o=kong(13);qiao(o,0,shuang([[f,.65,12],[f*2,.7,9],[f*2.38,.8,7.5],[f*3.03,.6,6],[f*4.2,.55,4.4],[f*5.3,.4,3],[f*6.35,.45,2],[f*9.2,.15,1.2]],1.45),1);ca(o,0,.02,.95,'lp',370);for(let i=0,k=N(.005);i<k;i++)o[i]*=i/k;lv(o,'lp',2000);return qi([shou(o,2.5)],.5)};

  /* ───── 山里 ───── 首尾相接，放多久都没有缝 */
  const shui=({T=19})=>{const n=N(T),x=N(.6),o=[new Float32Array(n),new Float32Array(n)];
      /* 底下一层薄薄的水声 */
      for(const c of o){const b=sha(n+x),b2=sha(n+x);lv(b,'bp',480,.6);lv(b2,'bp',1700,.7);for(let i=0;i<n;i++){const u=i<x?i/x:1,z=k=>i<x?k[i]*Math.sqrt(u)+k[n+i]*Math.sqrt(1-u):k[i],t=i/n*TAU;c[i]=(z(b)*.28+z(b2)*.15)*(1+.2*Math.sin(t*5+1)+.15*Math.sin(t*11+3))}}
      /* 水从几处石缝里过，每处冒着大大小小的泡：泡越小声越尖，破的时候往上一挑 */
      for(let q=0;q<6;q++){const pan=R(-.9,.9),l=Math.cos((pan+1)*Math.PI/4),r=Math.sin((pan+1)*Math.PI/4),fc=[380,560,760,1050,1500,2300][q]*R(.9,1.1),v=[1,1,.8,.62,.42,.26][q],w=[R(0,6),R(0,6),R(0,6)],h=[2+(rr()*3|0),7+(rr()*5|0),17+(rr()*9|0)];
        for(let k=0;k<T*[90,120,155,190,210,210][q];k++){const s=Math.floor(rr()*n),t=s/n*TAU,m=1+.5*Math.sin(t*h[0]+w[0])+.4*Math.sin(t*h[1]+w[1])+.35*Math.sin(t*h[2]+w[2]);if(rr()*1.6>m)continue;
          const f=fc*2**R(-.55,.75),rd=3/f,D=.13/rd+.0072*rd**-1.5,e=Math.min(n,N(5/D*.5)),a=v*(.02+.98*rr()**3.6)*.22,up=rr()<.18?R(.5,1.3):R(0,.12);let ph=0,g=a;const dg=Math.exp(-D/.5/sr),df=f/sr,up1=up*D/1.4/sr*.32;
          for(let i=0,z=s;i<e;i++){ph+=df*(1+up1*i);const y=BIAO[(ph%1)*8192|0]*g*(i<14?i/14:1);g*=dg;o[0][z]+=y*l;o[1][z]+=y*r;if(++z===n)z=0}}}
      return qi(o,.5)};
  const feng=({T=13})=>{const n=N(T),x=N(1);return qi([0,1].map(()=>{const a=sha(n+x);let b0=0,b1=0,b2=0;for(let i=0;i<a.length;i++){const w=a[i];b0=.99765*b0+w*.0990460;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;a[i]=b0+b1+b2+w*.1848}const o=new Float32Array(n);for(let i=0;i<n;i++){const u=i/x;o[i]=i<x?a[i]*Math.sqrt(u)+a[n+i]*Math.sqrt(1-u):a[i]}return o}),.5)};
  /* 雨：远处一片沙沙，近处一点一点打在叶上、石上，檐口隔一会儿落一滴 */
  const yu=({T=17})=>{const n=N(T),x=N(.8),o=[new Float32Array(n),new Float32Array(n)];
      for(const c of o){const b=sha(n+x),b2=sha(n+x);lv(b,'bp',1580,.37);lv(b2,'bp',6400,.5);for(let i=0;i<n;i++){const u=i<x?i/x:1,z=k=>i<x?k[i]*Math.sqrt(u)+k[n+i]*Math.sqrt(1-u):k[i],t=i/n*TAU;c[i]=(z(b)*.092+z(b2)*.043)*(1+.10*Math.sin(t*3+1)+.07*Math.sin(t*7+4))}}
      const dian1=(s,f,q,a,p)=>{const l=Math.cos((p+1)*Math.PI/4),r=Math.sin((p+1)*Math.PI/4),w=TAU*Math.min(f,sr*.45)/sr,k=Math.exp(-q/sr),c1=2*k*Math.cos(w),c2=k*k,e=N(5/q);let y1=a*k*Math.sin(w),y2=0;for(let i=0,z=s;i<e;i++){const d=i<6?(rr()*2-1)*a*.75:0,v=y1+d;o[0][z]+=v*l;o[1][z]+=v*r;const y=c1*y1-c2*y2;y2=y1;y1=y;if(++z===n)z=0}};
      for(let i=0;i<T*161;i++)dian1(rr()*n|0,1400*6.25**rr(),R(726,1700),.46*(.02+.98*rr()**6.3),R(-1,1));
      for(let i=0;i<T*.8;i++){const s=rr()*n|0,f=R(700,1500),p=R(-.7,.7),l=Math.cos((p+1)*Math.PI/4),r=Math.sin((p+1)*Math.PI/4),e=N(.09),a=R(.055,.137);let ph=0;for(let j=0,z=s;j<e;j++){const t=j/sr;ph+=f*(1+t*9)/sr;const v=a*BIAO[(ph%1)*8192|0]*Math.exp(-t*44)*Math.min(1,j/20);o[0][z]+=v*l;o[1][z]+=v*r;if(++z===n)z=0}}
      return qi(o,.5)};
  /* 山谷的回响 */
  const gu=({T=2.7})=>{const n=N(T),XIAN=[65.2,73.3,86.9,97.8,110,130.4,146.7].flatMap(f=>[2,3,4].map(m=>[f*m,R(.4,1)/m,R(1.8,3)]));return[0,1].map(()=>{const o=new Float32Array(n);for(const[ty,f,q,rt,g]of[['lp',480,.7,2.6,1.1],['bp',1150,.5,2.3,1],['bp',3000,.6,1.25,.62]]){const a=sha(n);lv(a,ty,f,q);for(let i=0;i<n;i++){const t=i/sr;o[i]+=a[i]*g*Math.exp(-6.91*t/rt)*Math.min(1,Math.max(0,(t-.012)/.05))}}for(let k=0;k<9;k++)o[N(R(.011,.085))]+=R(.25,.8)*(rr()<.5?-1:1)*(1-k*.07);const x=kong(T);qiao(x,.02,XIAN.map(([f,a,q])=>[f*R(.9995,1.0005),a*R(.6,1),q]));for(let i=0;i<n;i++)o[i]+=x[i]*.012*Math.min(1,i/sr/.12);return shou(o,.3)})};

  /* ───── 案上 ───── */
  const MU=[[100,.51,.095],[148,.82,.095],[212,1,.075],[313,.8,.063],[434,.62,.053],[604,.8,.04],[857,.58,.03],[1270,.35,.02],[1900,.19,.014]];
  const kou=()=>{const o=kong(.8);for(const[t,g]of[[.004,1],[.225,.78]]){qiao(o,t,dou(MU,.015,.15),g*.8);ca(o,t,.0024,g*.29,'bp',1900,.5);ca(o,t+.0008,.011,g*.05,'bp',430,.7)}return qi([shou(o,.1)],.55)};                                    // 叩门两声
  const QIANY=[[5180,1,.2],[5370,.8,.18],[8950,.7,.13],[9310,.6,.12],[13100,.4,.075],[13900,.3,.07]],PANM=[[196,1,.075],[318,.9,.06],[467,.7,.05],[688,.5,.04],[955,.32,.03],[1390,.18,.022]];
  const tong=(k,l=1,a=1)=>dou(QIANY,.006,.3).map(([f,g,T],i)=>[f*[1,.93,1.075][k%3],g*(i<2?1:a),T*l]);
  /* 一枚钱落进木盘：先一记实的，蹦两下，再打着转站住 */
  const luo=({k=0})=>{const o=kong(1.15);let t=.002,g=1;const da=(t,g)=>{qiao(o,t,tong(k,.62,.8),g*.34);qiao(o,t,dou(PANM,.05,.3),g*.62);ca(o,t,.0011,g*.55,'bp',3400,.6)};da(t,1);let dt=R(.105,.15);for(let i=0;i<R(1.5,3);i++){t+=dt;g*=R(.36,.5);da(t,g);dt*=R(.5,.62)}
    t+=dt;const D=R(.24,.38),t1=t;let f=R(15,19);while(t<t1+D){const u=(t-t1)/D;da(t,.17*(1-u)**.8*R(.6,1.2));t+=1/(f+(48-f)*u*u)}return qi([shou(o,.1)],.55)};
  const zhuang=({k=0})=>{const o=kong(.4);qiao(o,.001,tong(k),.5);qiao(o,.0016,tong(k+1),.42);ca(o,.001,.0006,.5,'hp',5200);return qi([shou(o,.05)],.4)};                  // 两枚钱碰一下
  /* 合在掌心里摇：闷，乱，跟着手一来一回 */
  const yao=()=>{const o=kong(1.28);for(let b=0;b<8;b++)for(const h of[0,.08])for(let j=0,m=rr()<.8?1+(rr()<.55):0;j<m;j++)qiao(o,Math.min(1.2,b*.16+h+R(0,.035)),tong(j,.34,.55),R(.12,.5));lv(o,'lp',6200);const s=sha(o.length);lv(s,'bp',700,.6);for(let i=0;i<o.length;i++)o[i]+=s[i]*.05*(.6+.4*Math.sin(i/sr/.16*TAU));return qi([o],.26)};
  /* 干的、轻的东西擦着碰着：一阵碎响。fa 到 fb 是响声的高低，pw 越大，越是零零落落 */
  const sui=(o,t0,T,m,g,fa,fb,pw,qx=u=>Math.sin(Math.PI*u))=>{for(let i=0;i<m;i++){const u=rr();if(rr()>qx(u))continue;const t=t0+u*T,f=fa*(fb/fa)**rr(),a=g*(.02+.98*rr()**pw);ca(o,t,R(.0004,.0018),a,'bp',f,R(.7,1.6))}};
  const jing=(o,t,g)=>{qiao(o,t,[[R(1700,2500),.55,R(.005,.012)],[R(3000,4300),.7,R(.004,.009)],[R(5200,7400),.5,R(.003,.006)]],g*.7);ca(o,t,.0010,g*1.1,'bp',R(2600,4200),.6);ca(o,t+.0004,.004,g*.3,'bp',900,.7)};
  const gen=()=>{const o=kong(.12);jing(o,.002,1);if(rr()<.6)jing(o,R(.012,.035),R(.15,.4));sui(o,.004,.05,14,.35,2600,7000,3);return qi([o],.3)};
  const cao=({T=.42,m=170})=>{const o=kong(T+.12);sui(o,0,T,m*6.8,.6,1950,8700,2.5,u=>Math.sin(Math.PI*u**.75));for(let i=0;i<m*.26;i++)jing(o,T*R(.05,.9),.9*rr()**2);const s=sha(o.length);lv(s,'bp',4600,.5);let v=0;for(let i=0;i<s.length;i++){const u=i/sr/T;if(i%160===0)v=rr()**2.2;o[i]+=s[i]*.15*v*(u<1?Math.sin(Math.PI*u**.75):0)}return qi([shou(o,.03)],.34)};
  /* 掐指：指肚点在指节上 */
  const dian=()=>{const o=kong(.16);qiao(o,.001,dou([[285,1,.05],[610,.6,.032],[1320,.3,.018]],.05),1);ca(o,.001,.0022,.7,'lp',1900);return qi([o],.3)};
  /* 梅枝：折下来，脆的一声；两只雀儿惊起，叫几声 */
  const que=(o,t,q,g)=>{const d=R(.061,.10),n=N(d),s=N(t),f0=R(2290,2690)*q,f1=R(4380,5140)*q,f2=R(3240,3800)*q,k=R(.37,.63),bz=R(104,193),bd=.34,z=sha(n);lv(z,'bp',4200,.8);let ph=0;for(let i=0;i<n&&s+i<o.length;i++){const u=i/n,f=(u<k?f0+(f1-f0)*Math.sin(u/k*Math.PI/2):f1+(f2-f1)*((u-k)/(1-k))**.7)*(1+.052*Math.sin(TAU*bz*i/sr));ph+=f/sr;const e=Math.min(1,u/.08)*(1-u)**1.46*(1-bd*(.5+.5*Math.sin(TAU*bz*i/sr+1)));o[s+i]+=(Math.sin(TAU*ph)+.18*Math.sin(TAU*2*ph+.6)+z[i]*.42)*e*g}};
  const mei=()=>{const o=kong(2.6);for(const[t,g]of[[.003,.5],[R(.018,.028),1],[R(.05,.07),.35]]){qiao(o,t,dou([[690,.7,.03],[1480,1,.022],[2700,.8,.014],[4400,.6,.009],[6800,.4,.006]],.06),g*.42);ca(o,t,.0016,g*1.1,'bp',2900,.45)}sui(o,.03,.5,90,.16,2000,6500,3,u=>(1-u)**1.5);
    let t=.7;for(const q of[1,1.12]){for(let j=0,m=2+(rr()*3|0);j<m;j++){que(o,t,q*R(.96,1.04),.05*R(.55,1));t+=R(.15,.32)}t+=R(.08,.3)}return qi([shou(o,.05)],.42)};
  /* 落笔画一爻：阳爻一笔，阴爻两笔 */
  const bi=({yin=0})=>{const o=kong(.8);for(const[t,d]of yin?[[.01,.2],[.32,.2]]:[[.01,.44]]){const n=N(d+.14),a=sha(n);let y1=0,y2=0,v=1,w=1,al=0,cw=0,a0=1;const s=N(t);for(let i=0;i<n&&s+i<o.length;i++){const x=i/sr,u=x/d;if(i%64===0){const q=TAU*(2900-1900*Math.min(1,u))/sr;al=Math.sin(q)/2/1.4;cw=Math.cos(q);a0=1+al}if(i%480===0)w=R(.8,1.2);v+=(w-v)*.003;
    const y=(al*a[i]+2*cw*y1-(1-al)*y2)/a0;y2=y1;y1=y;const e=(1-Math.cos(Math.PI*Math.min(1,x/.16)))/2*(x>d?Math.max(0,1-(x-d)/.14)**2:1);o[s+i]+=y*e*v}}return qi([shou(o,.02)],.2)};
  /* 翻一叶纸：抬起来，一扬，落下去 */
  const zhi=()=>{const o=kong(.62),n=N(.44),a=sha(n);let y1=0,y2=0;for(let i=0;i<n;i++){const t=i/sr,u=t/.44,f=1100+2600*Math.sin(Math.PI*Math.min(1,u*1.15)),w=TAU*f/sr,al=Math.sin(w)/2/.7,a0=1+al,y=(al*a[i]+2*Math.cos(w)*y1-(1-al)*y2)/a0;y2=y1;y1=y;o[i]+=y*(.16*Math.exp(-(((t-.06)/.04)**2))+.10*Math.exp(-(((t-.25)/.055)**2)))}
    sui(o,.005,.2,110,1.17,1200,10400,1.3);sui(o,.17,.34,540,1.86,1080,9300,1.3);ca(o,.3,.012,.28,'bp',420,.6);return qi([shou(o,.05)],.26)};
  /* 立轴放下来：绢擦着绢，末了轴头一碰 */
  const zhou=()=>{const o=kong(2),n=N(1.55),a=sha(n),b=a.slice();lv(a,'bp',600,.5);lv(b,'bp',5400,.6);let v=1,w=1,x=1,y=1;for(let i=0;i<n;i++){const u=i/n;if(i%3000===0)w=R(.55,1.35);if(i%160===0)y=.96+.12*rr()**2;v+=(w-v)*.0008;x+=(y-x)*.012;o[i]+=(a[i]+b[i]*.3)*Math.sin(Math.PI*u**.6)**1.4*v*x*.55}sui(o,.05,1.4,200,.57,1300,7000,1.25);qiao(o,1.57,dou(MU,.05).map(([f,g,T])=>[f*1.8,g,T*.6]),.34);ca(o,1.57,.002,.25,'bp',1500,.6);return qi([shou(o,.05)],.2)};
  /* 拓碑：拓包一下一下拍，末了按一方印 */
  const ta=()=>{const o=kong(1.7);let t=.01;for(let i=0;i<7;i++){const g=.5+.5*Math.sin(Math.PI*(i+1)/8)*R(.8,1.2);ca(o,t,.017,g*.3,'bp',R(210,280),.6);ca(o,t,.002,g*.51,'bp',R(1190,1780),.6);sui(o,t,.05,26,g*.46,1500,4500,2.5,u=>1-u);t+=R(.10,.225)}ca(o,1.32,.018,.78,'bp',190,.7);ca(o,1.32,.005,.8,'bp',900,.6);qiao(o,1.32,dou([[171,.4,.05],[330,.35,.035],[610,.2,.025]],.02),.6);return qi([shou(o,.08)],.42)};
  return{qin,xiao,qing,zhong,shui,feng,yu,gu,kou,luo,zhuang,yao,gen,cao,dian,mei,bi,zhi,zhou,ta,zi:s=>{sd=s>>>0}}};
if(typeof document==='undefined'){if(typeof importScripts==='function'){const K={};onmessage=e=>{const{id,sr,f,a}=e.data,o=(K[sr]??=YINKU(sr))[f](a||{});postMessage({id,o},o.map(x=>x.buffer))}}}
else window.YIN=(()=>{
  const Y={},ZR=48000,YR=24000,R=(a,b)=>a+(b-a)*Math.random(),qing=x=>x[Math.random()*x.length|0];                        // 案上的响动 48k，琴箫风水 24k
  let C=null,zai=0,hid=0,B={},hui=0,di='men',zuo=0,yao3={};

  /* 算：交给后头的 Worker。起不来，就在这里零碎着算 */
  const gong=()=>{const D=new Map,K={};let w=null,n=0;const zi=(ok,f,a,sr)=>setTimeout(()=>ok((K[sr]??=YINKU(sr))[f](f==='shui'?{T:7}:a||{})),0);
    try{w=new Worker(YU.gen+'yin.js'+YU.v);w.onmessage=e=>{const x=D.get(e.data.id);D.delete(e.data.id);x&&x[0](e.data.o)};w.onerror=()=>{w=null;for(const x of D.values())zi(...x);D.clear()}}catch(e){w=null}
    return{suan:(f,a,sr)=>new Promise(ok=>{if(!w)return zi(ok,f,a,sr);D.set(++n,[ok,f,a,sr]);w.postMessage({id:n,f,a,sr})}),san:()=>w&&w.terminate(),mang:()=>D.size}};
  let G0=null;const G={suan:(...a)=>(G0??=gong()).suan(...a),mang:()=>G0?G0.mang():0};

  /* 案上的响动，先都备下。[名目, 参数, 几份] */
  const cun={},BEI=[['kou',{},1],['zhuang',{k:0},1],['zhuang',{k:1},1],['zhuang',{k:2},1],['yao',{},2],['luo',{k:0},1],['luo',{k:1},1],['luo',{k:2},1],['luo',{k:0},1],['luo',{k:1},1],['luo',{k:2},1],['cao',{},2],['gen',{},5],['dian',{},4],['bi',{},2],['bi',{yin:1},2,'bi2'],['qing',{},1],['zhi',{},3],['mei',{},1],['zhou',{},1],['ta',{},1]];
  const LIANG={kou:.62,zhuang:.26,yao:.42,luo:.5,cao:.3,gen:.2,dian:.5,bi:.32,bi2:.32,qing:.34,zhi:.34,mei:.4,zhou:.34,ta:.4};
  let bei=null;Y.bei=()=>bei??=(async()=>{for(const[f,a,n,k=f]of BEI)for(let i=0;i<n;i++){const o=await G.suan(f,a,ZR);(cun[k]??=[]).push(o)}})();
  const buf=(o,sr)=>{const b=C.createBuffer(o.length,o[0].length,sr);o.forEach((x,i)=>b.getChannelData(i).set(x));return b};
  const zhi3=(p,n=C.currentTime)=>{const z=p.z;let x=z?z.x:p.value;z?.D.forEach(([v,u,t],i)=>{const e=Math.min(n,z.D[i+1]?.[2]??n);if(e>t)x=v+(x-v)*Math.exp(-(e-t)/u)});return x};
  const dao=(p,...D)=>{const n=C.currentTime,x=zhi3(p);D=D.map(([v,u,t=n])=>[v,u,t]);p.cancelScheduledValues(0);p.setValueAtTime(x,n);for(const[v,u,t]of D)p.setTargetAtTime(v,t,u);p.z={x,D}};      // 旋到哪里：[多少, 多快, 何时起]，一段接一段。此刻在哪里自己记着，有的浏览器读不准
  const jd=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g},lb=(ty,f,q,to)=>{const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
  const bo=(b,to,t,{g=1,p=0,rate=1,loop=0}={})=>{const s=C.createBufferSource(),v=C.createGain();s.buffer=b;s.playbackRate.value=rate;s.loop=!!loop;v.gain.value=g;s.connect(v);let e=v;if(p&&C.createStereoPanner){e=C.createStereoPanner();e.pan.value=p;v.connect(e)}for(const x of[to].flat())e.connect(x);s.start(t);return{s,v}};

  /* ───── 接线 ───── 总闸 ← 琴箫、风水、响动；三样都往山谷里送一点回响 */
  const jie=()=>{const w=C.createWaveShaper(),n=1025,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/512-1,a=Math.abs(x);c[i]=Math.sign(x)*(a<.6?a:.6+.36*Math.tanh((a-.6)/.36))}w.curve=c;w.connect(C.destination);                     // 万一叠得太响，软软压住，不劈
    const zong=jd(.9,w),qu=jd(zuo?0:1,zong),rang=jd(1,qu),zfeng=jd(0,zong),zyu=jd(0,zong),zquan=jd(0,zong),yue=jd(1.25,rang),shan=jd(1,zong),xiang=jd(1,zong),gu=C.createConvolver(),gs=jd(1.12,rang);gu.normalize=true;gu.connect(gs);
    const gi=jd(1,gu),yuan=lb('lowpass',4200,.5,jd(.2,yue));yuan.connect(jd(.2,gi));const hy=C.createDelay(2),hb=lb('lowpass',1500,.5,jd(.10,gi));hy.delayTime.value=.71;yuan.connect(hy);hy.connect(hb);                                             // yuan：箫在对面山上，隔一会儿有回声
    const men=lb('lowpass',7000,.4,shan);B={zong,qu,rang,zfeng,zyu,zquan,yue,shan,xiang,gu,gi,yuan,men,zi:jd(.10,gi),qd:jd(1.2,yue),qs:jd(.62,gi)}};

  /* ───── 山里的声：松风有一阵没一阵，水一直流 ───── */
  const shanli=async()=>{const H=gong(),[gu,fb,sb]=[H.suan('gu',{},C.sampleRate),H.suan('feng',{},YR),H.suan('shui',{},YR)];B.gu.buffer=buf(await gu,C.sampleRate);const f=buf(await fb,YR),ruo=(()=>{const n=YR*11,b=C.createBuffer(1,n,YR),d=b.getChannelData(0);let x=0,y=0,m=0;for(let i=0;i<n;i++){if(i%600===0)m=(Math.random()*2-1)*2.6;x+=(m-x)*.0011;y+=(x-y)*.0011;d[i]=y*Math.min(1,i/9000,(n-i)/9000)}return b})(),t=C.currentTime;                    // 回响、风、水，算好一样接上一样
    B.feng=[-.65,.65].map((p,i)=>{const v=jd(1,B.men);v.connect(B.zfeng);const m=C.createStereoPanner?C.createStereoPanner():null;if(m){m.pan.value=p;m.connect(v)}const h=jd(1,m||v),g1=jd(.006,h),g2=jd(.001,h),g3=jd(.003,h),b1=lb('bandpass',140,.95,g1),b2=lb('bandpass',1760,1,g2),b3=lb('bandpass',540,4.7,g3),s=C.createBufferSource(),z=C.createBufferSource();s.buffer=f;s.loop=true;for(const b of[b1,b2,b3])s.connect(b);s.start(t,i*5.3);
      z.buffer=ruo;z.loop=true;const zg=jd(.42,h.gain);z.connect(zg);z.start(t,i*6.1);return{g1,g2,g3,b1,b2,b3}});feng();                    // ruo：风不匀，一鼓一鼓的
    const w=buf(await sb,YR),sv=jd(0,B.men);H.san();bo(w,[sv,B.zquan],C.currentTime,{loop:1});sv.gain.setTargetAtTime(.055,C.currentTime,2.2)};
  /* 一阵风：先左后右，或先右后左，来得慢，去得更慢 */
  const FK=.15;let ft=0;const feng=()=>{if(!B.feng||!zai||hid||C.currentTime<ft)return;const a=R(.25,1)**1.3,up=R(1.5,3),dn=R(2.5,5.5),z=Math.random()<.5?1:0,k=FK,d=zuo?.2:.04;let t=C.currentTime+.1;ft=t+up+dn+(zuo?R(-1.5,1.5):R(1,7));
    for(const w of[B.feng[z],B.feng[1-z]]){for(const[p,x,y]of[[w.g1.gain,k*d,k*(d+a**.88)],[w.g2.gain,.1*k*d,.32*k*(d*.3+a**1.73)],[w.g3.gain,.5*k*d,2.14*k*(d*.25+a**1.46)],[w.b1.frequency,140+300*d,140+825*a],[w.b2.frequency,1760,1760+920*a],[w.b3.frequency,540,540+550*a]]){dao(p,[y,up/2.2,t],[x,dn/2.4,t+up])}t+=R(.4,1.5)}};

  /* ───── 曲子 ─────
     正调，以 F 为宫，五音三分损益相生。琴句、箫句都是新写的，谱在下头：音名加第几组，s 散 f 泛，不写是按；
     c 绰上来，z 注下来，y 吟，n 猱，u 上，d 下，j 进复，t 退复；- 轻，+ 重；数目是隔多少拍。一句完了歇几口气，再拣一句 */
  const LV={C:3/4,D:27/32,F:1,G:9/8,A:81/64},WU='CDFGA',yin=(x,k=0)=>{let i=WU.indexOf(x[0])+k,o=+x[1];while(i<0){i+=5;o--}while(i>4){i-=5;o++}return 86.9*LV[WU[i]]*2**(o-2)};
  const FAN=['D4f- .02 D3f 2.6 A3f .9 C4f .9 D4f 2.3 F4f 1.6 D4f .9 C4f .9 A3f 2.1 G3f 1 A3f 2.4 D3f .02 D4f- 4.5','C4f .9 D4f .9 F4f 2.2 G4f 1.8 F4f .9 D4f 1.8 C4f .9 D4f .9 A3f 2.1 C4f 1 G3f 1 A3f 1.3 F3f .02 F4f- 4.8','D5f- 2 C5f- 1.1 A4f 2.4 G4f 1 A4f 1 C5f- 2.5 A4f 1.1 G4f 1.1 F4f 1.4 D4f 4.5'],
    SHOU='A4f- 1.7 G4f .9 F4f .9 D4f 2.2 C4f 1.1 D4f 1.1 F4f 2.4 D4f 1.1 C4f 1.1 A3f 1.4 G3f 1.5 F3f .02 F4f- 5',
    AN=['D2s D3s- 2.8 A2cy 1.6 C3s .8 D3zn 2.7 C3s .8 A2 .8 G2cy 1.3 A2u 2.8 D2s 3.4','F2s 1.6 C3cy 1.7 D3 .8 C3 .8 F3zn 2.8 D3 .9 C3 .9 A2 .8 C3j 2.6 G2s 1.3 F2s .02 F3- 3.8','A3cy 2.1 G3d 1.9 G3 .8 A3 .8 C4zn 2.9 A3 .9 G3 .9 F3d 2.4 D2s .02 D3s- 3.6','D3s 1.1 D3c 1.1 D3s- .9 F3cy 2.4 G3u 2.4 G3 .9 F3 .9 D3n 2.6 C3s 1.4 A2 .9 C3c .9 D3s .02 D2s 4','C2s 2.2 G2cy 2.3 A2 1 C3u 2.6 C3 .9 A2 .9 G2n 2.8 F2s 1.5 G2c 1 D2s .02 D3s- 4.2','D3s-- .075 C3s-- .075 A2s-- .075 G2s-- .075 F2s-- .075 D2s- 2.1 F3zn 3 G3 .9 A3cy 2.5 G3 .9 F3 .9 D3t 2.6 C3s .03 D3c 3.4','G3cy 1.6 A3 .9 G3j 2.6 F3 .9 D3c 2.4 C3s .9 D3 .9 F3t 2.8 D3zn 1.4 D2s- 3.6','A3cy 1.5 C4 .9 D4zn 3 C4 .9 A3 .9 G3cy 1.8 A3d 2.2 F3 1 G3u 2.8 A2s .02 A3- 3.8'],
    XIAO=[['A4 2.8 G4 .5 A4 .5d C5 2.5 A4 .8 G4 .8 F4 1 G4 3.4a','D2s- 3.8 F2s- 4.1 C2s-- 1 G2s-'],['D5 3.1 C5 .5 A4 1.9 C5 .4 D5 .5d A4 3.5','D2s- 3.6 A2s-- 2.8 D2s-'],['D4 2.7 F4 .6 G4 .6 A4 3 G4 .5 F4 .5 D4 3.8a','.1 D2s- 3.9 A2s-- 4 D2s-'],['C5 1.8 D5 .5 F5 2.7d D5 .6 C5 .6 A4 1.3 G4 .5 A4 3.6a','F2s- 2.3 D2s- 3.9 C2s-- 1.8 F2s-- .02 A2s--'],['G4 1.5 A4 .5 C5 .5 D5 4.8','C2s-- 2.5 D2s-'],['A4 3 G4 .5 A4 3.4d','.1 A2s-- 3.6 D2s-']];
  /* 左手 */
  const zou=(x,g)=>{const z=[],P=(t,c)=>z.push([t,c]),shang=1200*Math.log2(yin(x,1)/yin(x)),xia=1200*Math.log2(yin(x,-1)/yin(x));let t=0,k=0;
    if(g.includes('c')){P(0,-R(165,205));P(t=R(.09,.15),0)}else if(g.includes('z')){P(0,shang);P(t=R(.1,.17),0)}else if(g)P(0,0);
    if(/[ujdt]/.test(g)){P(t=R(.55,.85),0);k=/[uj]/.test(g)?shang:xia;P(t+=R(.16,.27),k);if(/[jt]/.test(g)){P(t+=R(.2,.32),k);P(t+=R(.14,.22),0);k=0}}
    if(/[yn]/.test(g)){const n=g.includes('n'),a=n?R(30,44):R(11,17),T=n?R(.40,.5):R(.25,.31),m=n?4:6;P(t+=n?R(.4,.55):R(.28,.42),k);for(let i=0;i<m;i++){P(t+=T*.5,k+a*(1-i/m*.7));P(t+=T*.5,k-a*(1-i/m*.7)*.55)}P(t+=T*.6,k)}else if(k){for(let i=0;i<3;i++){P(t+=.17,k+9-i*2);P(t+=.17,k-6+i*2)}P(t+=.15,k)}
    return z};
  /* 弹过的音留着换着用，省得老算；总共留到四分钟为止，免得占地方 */
  const QB=new Map;let QS=0;const qin=async(x,b,g)=>{const k=x+b+g,a=QB.get(k)||[];if(a.length>2||a.length&&(QS>150||Math.random()<.5))return qing(a);const T={san:x[1]<3?8:6.5,an:/[ynujdt]/.test(g)?5.5:4.2,fan:5}[b],o=buf(await G.suan('qin',{f:yin(x),b,d:R(.62,.86),zou:zou(x,g),T},YR),YR);if(QS<240){a.push(o);QB.set(k,a);QS+=T}return o};
  const jiu=async(s,li=1)=>{let t=0;const e=[];for(const w of s.split(' ')){if(/^[\d.]+$/.test(w)){t+=+w*(w<.1?1:R(.95,1.06));continue}const m=/^([CDFGA]\d)([sf]?)([a-z]*)(-*)$/.exec(w);if(m)e.push([t,m[1],{s:'san',f:'fan'}[m[2]]||'an',m[3],li*.62**m[4].length*R(.86,1.06)])}
    const b=await Promise.all(e.map(x=>qin(x[1],x[2],x[3])));return{T:t,fang:t0=>e.forEach((x,i)=>{const h=yin(x[1]);bo(b[i],[B.qd,B.qs],t0+x[0],{g:x[4]*(x[2]==='fan'?.92:1),p:Math.max(-.22,Math.min(.22,Math.log2(h/150)*.13))})})}};
  const xj=async([s,a])=>{const q=s.split(' '),zi=[],z={d:'die',a:'da'};for(let i=0;i<q.length;i+=2){const m=/^([\d.]+)([da]?)$/.exec(q[i+1]);zi.push([yin(q[i]),m[1]*R(.94,1.08),z[m[2]]])}
    const[o,p]=await Promise.all([G.suan('xiao',{zi,d:R(.55,.8)},YR),jiu(a,.75)]);return{T:zi.reduce((x,y)=>x+y[1],0)+.6,fang:t0=>{bo(buf(o,YR),B.yuan,t0,{g:1,p:-.3});p.fang(t0+.15)}}};
  /* 拣一句：一袋子里不重样，拣完再装一回 */
  const dai=a=>{let b=[],l=null;return()=>{if(!b.length){b=[...a].sort(()=>Math.random()-.5);if(b.length>1&&b[b.length-1]===l)b.unshift(b.pop())}return l=b.pop()}};
  const fan=dai(FAN),an=dai(AN),xiao=dai(XIAO);let shouwei=0;
  function*zhang(){for(let i=0;;i++){if(i)yield[fan(),R(2.5,4)];yield[i?an():AN[0],R(3,4.5)];if(!i){yield[XIAO[0],R(3,4)];yield[FAN[0],R(3,4)]}yield[an(),R(7,11)];yield[xiao(),R(2.5,4.5)];yield[an(),R(3.5,5.5)];if(Math.random()<.6)yield[an(),R(3,5)];yield[xiao(),R(4,7)];yield[an(),R(2,3.5)];yield[SHOU,R(13,22)];if(i%2)yield['zhong',R(10,16)]}}
  const deng=async f=>{while(!f())await new Promise(r=>setTimeout(r,400))};
  const yan=async()=>{const my=++hui;const Z=zhang();let t=C.currentTime+1.8;
    while(my===hui){let[s,xi]=shouwei?(shouwei=0,[SHOU,R(9,14)]):Z.next().value;if(s==='zhong'){await zhongs();t=Math.max(t,C.currentTime)+xi;continue}
      await deng(()=>!zuo);const p=await(Array.isArray(s)?xj(s):jiu(s,R(.8,1)));if(my!==hui)return;await deng(()=>!zuo);t=Math.max(t,C.currentTime+.15);p.fang(t);t+=p.T+xi;await deng(()=>my!==hui||C.currentTime>t-8)}};
  let zb=null;const zhongs=async()=>{zb??=buf(await G.suan('zhong',{},YR),YR);const l=B.zl??=lb('lowpass',1100,.5,jd(.8,B.gi));bo(zb,l,C.currentTime+.1,{g:.5,p:.35})};

  /* ───── 外头用的 ───── */
  Y.kai=()=>{if(zai&&C&&C.state==='running')return;try{const xin=!C;if(xin){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}C=new A();jie();mu();shanli();yan();Y.bei();setInterval(feng,900)}zai=1;if(!hid){if(C.state!=='running')C.resume().catch(()=>{});if(!xin)dao(B.zong.gain,[.9,.35])}}catch(e){C=null;zai=0}};
  const xi=ms=>{dao(B.zong.gain,[0,ms/4000]);setTimeout(()=>{if((!zai||hid)&&C.state==='running')C.suspend().catch(()=>{})},ms)};
  Y.xie=()=>{zai=0;if(C)xi(800)};
  document.addEventListener('visibilitychange',()=>{hid=document.hidden;if(!C||!zai)return;if(hid)xi(240);else{C.resume().catch(()=>{});dao(B.zong.gain,[.9,.35])}});
  /* 发一声。at：过多少秒响 */
  Y.fa=(k,{at=0,g=1,i=-1,rate=1,hold=0}={})=>{if(!zai||!C||hid)return null;const a=cun[k];if(!a)return null;const n=i<0?Math.random()*a.length|0:(i+3*(Math.random()*(a.length/3)|0))%a.length;let b=a[n];if(!b.getChannelData)b=a[n]=buf(b,ZR);const t=C.currentTime+at,r=bo(b,[B.xiang,B.zi],t,{g:g*LIANG[k],rate,loop:hold});
    if(/^(kou|yao|luo|qing|mei|ta)$/.test(k))dao(B.rang.gain,[.66,.09],[1,1,t+Math.min(2,b.duration)+.3]);                                                          // 要紧的几声响起来，琴让一让
    return hold?()=>{const e=C.currentTime;dao(r.v.gain,[0,.02]);r.s.stop(e+.15)}:null};
  Y.di=k=>{if(k===di)return;if(k==='xia'&&C&&zai){shouwei=1;zhongs()}di=k;if(C&&B.men)mu()};
  const mu=()=>{const o=di!=='nei';dao(B.men.frequency,[o?8000:3800,.7]);dao(B.shan.gain,[zuo?0:o?1.9:1.55,zuo?1.1:.7])};
  /* 小坐。zuo：坐下，琴与山声都慢慢歇了；起身，再慢慢回来。ting：风、雨、泉，要听哪一样，自己开 */
  Y.zuo=on=>{zuo=on?1:0;yao3={};if(!C||!B.qu)return;dao(B.qu.gain,[on?0:1,on?1.1:1.4]);mu();for(const k of['feng','yu','quan'])dao(B['z'+k].gain,[0,.5])};
  const LX={feng:3.6,yu:.38,quan:.135};let yub=null;
  Y.ting=async(k,on)=>{yao3[k]=on;if(!on){if(C&&B.zong)dao(B['z'+k].gain,[0,.6]);return}Y.kai();if(!C)return;if(k==='feng')ft=Math.min(ft,C.currentTime+.6);if(k==='yu'&&!yub){yub=G.suan('yu',{},YR);const b=buf(await yub,YR);bo(b,B.zyu,C.currentTime,{loop:1})}if(yao3[k]&&zuo)dao(B['z'+k].gain,[LX[k],1.1])};
  /* 这一阵风眼下有多大，0 到 1。枝叶照着它动 */
  Y.zhen=()=>{const g=C&&B.feng&&B.feng[0].g1.gain;return g&&g.z?Math.max(0,Math.min(1,zhi3(g)/FK-.05)):0};
  return Y})();
