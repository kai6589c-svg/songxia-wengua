{
const $=(s,r=document)=>r.querySelector(s),S=SUAN,main=$('#ye'),gate=$('#men'),dlg=$('#jiang'),jj=$('#jj'),yu=$('#yu'),yx=$('#yuxuan'),yt=$('#yin');
/* 当前语言：WEN 是句子与名目，J 是六十四卦，T 查单句，F 简转繁（只在写到页面上时转） */
let WEN=HAN,J=JING,EN=false;const F=s=>YU.f(String(s)),T=s=>EN?WEN.t[s]??(console.warn('未译：'+s),s):s,raw=s=>document.createTextNode(s);
const el=(t,a,...k)=>{const e=document.createElement(t);for(const i in a||{}){const v=a[i];if(v==null||v===false)continue;if(i==='on')for(const n in v)e.addEventListener(n,v[n]);else if(i==='text')e.textContent=F(v);else if(i==='class')e.className=v;else e.setAttribute(i,v===true?'':i==='aria-label'||i==='alt'||i==='placeholder'?F(v):v)}for(const c of k.flat(9))if(c!=null&&c!==false&&c!=='')e.append(typeof c==='string'?F(c):c);return e};
const xie=(e,s)=>{e.textContent=F(s)},mo=t=>el('i',{class:'mo',lang:'zh-Hans','aria-hidden':'true',text:t});                       // mo：英文版里留着的书法大字
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,wait=async ms=>{await new Promise(r=>setTimeout(r,calm?20:ms));while(dlg.open)await new Promise(r=>dlg.addEventListener('close',r,{once:true}))};     // 听讲解时，起卦停着等
const narrow=()=>innerWidth<760;

/* 记在这一位看客自己这里：卦箧、生年、用哪种语言 */
let mem={};
const load=()=>{try{mem=JSON.parse(localStorage.getItem('songxia-wengua')||'{}')}catch(e){}if(!mem||typeof mem!=='object')mem={};return mem};
/* 开着两页的时候，那一页新添的笺，这一页存的时候也带上，别盖掉了。shao：几时烧过一回，烧掉的不再捡回来 */
const save=()=>{try{let o={};try{o=JSON.parse(localStorage.getItem('songxia-wengua'))||{}}catch(e){}const sh=Math.max(mem.shao||0,o.shao||0);if(sh>(mem.shao||0)){mem.shao=sh;mem.xia=mem.xia.filter(r=>r.t>sh)}const you=new Set(mem.xia.map(r=>r.id)),duo=(Array.isArray(o.xia)?o.xia:[]).filter(r=>r&&r.t>sh&&!you.has(r.id));if(duo.length)mem.xia=[...mem.xia,...duo].sort((a,b)=>b.t-a.t).slice(0,80);localStorage.setItem('songxia-wengua',JSON.stringify(mem))}catch(e){}};
load();mem.xia=Array.isArray(mem.xia)?mem.xia:[];
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem('songxia-'+k);v===null?sessionStorage.removeItem('songxia-'+k):sessionStorage.setItem('songxia-'+k,v)}catch(e){}return null};      // 只记到关页为止
let ask={q:'',m:-1,note:''},live=0,ting=0;                                                 // live：起卦进行到第几回，换页即作废。ting：规矩听过了，离开案前即作废，下回进来再听
const bi=()=>ss('bi',ask.q||ask.m>=0?JSON.stringify([ask.q,ask.m]):null);                  // 写了一半的问题，刷新也还在
try{const a=JSON.parse(ss('bi'));if(a){ask.q=String(a[0]||'').slice(0,160);ask.m=[0,1,2,3,4,5,6,7].includes(a[1])?a[1]:-1}}catch(e){}

/* 字体按用处拆成许多份，用到哪份取哪份。画上要题字，先等它到 */
const zf=(f,t)=>['40px '+HUA.zi(f),F(t)],daole=a=>YU.zik&&a.every(x=>{try{return document.fonts.check(...x)}catch(e){return true}});
const deng=(a,ms=2500)=>Promise.race([YU.zi.then(()=>Promise.all(a.map(x=>document.fonts.load(...x)))).catch(()=>{}),new Promise(r=>setTimeout(r,ms))]);
const ziti=()=>deng([zf('MaShan','规矩案前'),zf('WenKai','师父立规')],1200);
/* 门开了以后，余下的字在后头慢慢取。站在门口时只备案前要用的，进了门再备齐；省流量的不备 */
let jin=0,bz=0;
const beizi=async()=>{const n=navigator.connection||{},my=++bz,l=YU.l,JIA={jian:/^(MaShan|WenKai|ZhiMang)$/,fan:/^(Yuji|MaShanF|WenKai|WenKaiF)$/,ying:/^(MaShan|Alegreya|Fondamento)$/}[l],c={};if(n.saveData||/2g/.test(n.effectiveType||''))return;await YU.zi;
  for(const f of[...document.fonts]){const k=f.family.replace(/["']/g,''),i=c[k]=(c[k]??-1)+1;if(my!==bz)return;if(f.status==='unloaded'&&JIA.test(k)&&i<=(l==='ying'?1:jin?99:2))try{await f.load()}catch(e){}}};

/* 版面小件 */
const zhi=(c,...k)=>el('div',{class:'zi '+(c||'')},...k);                                 // 一块竖排字
const qt=(t,f,c='',a={})=>typeof f==='string'?el('a',{class:'qt '+c,href:f,...a},el('span',{text:T(t)})):el('button',{class:'qt '+c,type:'button',on:{click:f},...a},el('span',{text:T(t)}));     // 竖字放在里层，旧浏览器的按钮也认
const bt=(tag,t,a={})=>EN?el(tag,a,mo(t),el('span',{text:T(t)})):el(tag,{...a,text:t});                                        // 标题：英文版书法在前，英文在后
const tou=(t,...say)=>zhi('tou',bt('h1',t),...say.map(x=>typeof x==='string'?el('p',{text:T(x)}):x));
const cv=(w,h,f,a={})=>{const c=el('canvas',{'aria-hidden':'true',...a});c.style.width=w+'px';c.style.height=h+'px';f(c);return c};
const guaimg=(v,w,h,o)=>cv(w,h,c=>HUA.yaoxiang(c,v,w,h,o));
const da=(t,tag='h1')=>{if(EN)return el(tag,{text:t});const x=t.replace(/。$/,'');return el(tag,{text:x,style:`font-size:min(var(--da),calc((var(--g) - 10px)/${[...x].length+.2}))`})};
const jing=n=>J[n-1],yuan=n=>JING[n-1],xiang=n=>HAN.xiang(n);
const juan=(...k)=>el('div',{class:'juan'},...k);

/* ───── 讲解：红签一张，处处都挂 ───── */
let where={k:'men'};
const jiangs={},jiang=w=>(jiangs[EN]??=(EN?JIANGY:JIANG)({el,S,J:JING,JY:window.JINGY,CI:WEN,guaxiao:b=>guaxiao(b),xiang}))(w);
const openJ=()=>{cang();const o=jiang(where.get?{...where,...where.get()}:where),sec=o.d.map(([h,k])=>el('section',{},el('h3',{text:h}),k)),body=el('div',{class:'jb',tabindex:'0','aria-label':T('讲解正文')},sec,el('div',{class:'an2'},qt('明白了',()=>dlg.close(),'zhu')));
  dlg.replaceChildren(el('div',{class:'jt'},EN?el('h2',{id:'jt'},mo('讲解'),el('span',{text:o.t})):el('h2',{id:'jt',text:'讲解　'+o.t}),el('button',{class:'he',type:'button',text:T('合上'),on:{click:()=>dlg.close()}}),el('div',{class:'jn'},o.d.map(([h],i)=>el('button',{type:'button',text:h,on:{click:()=>sec[i].scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}})))),body);
  dlg.showModal();body.scrollTop=0;jj.classList.remove('yao2');if(!mem.jj){mem.jj=1;save()}};
jj.addEventListener('click',openJ);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
{let sy=0;addEventListener('scroll',()=>{const y=scrollY;if(y<6||y<sy-6)jj.classList.remove('shou');else if(y>sy+6)jj.classList.add('shou');if(Math.abs(y-sy)>6)sy=y},{passive:true})}

/* ───── 小笺：鼠标停在签上或四物上便垂下来；手指按住不放也一样 ───── */
const ts=$('#tishi');let tsE=null,tsT=0,tsH=0,chang=0,shou=0;
const cang=()=>{clearTimeout(tsT);if(tsE)tsE.removeAttribute('aria-describedby');tsE=null;ts.hidden=true};
const chui=(t,ms)=>{clearTimeout(tsT);tsT=setTimeout(()=>{const k=t.dataset.ti,d=WEN.chu[k]||WEN.wu[k.slice(2)];if(!d||!t.isConnected||dlg.open)return;if(tsE)tsE.removeAttribute('aria-describedby');tsE=t;t.setAttribute('aria-describedby','tishi');
  ts.className=d.length>2?'':d[1][1].length>(EN?40:12)?'yiduan':'duan1';ts.replaceChildren(...d.slice(1).map(([a,b])=>el('p',{},a&&el('b',{text:a}),b)));ts.hidden=false;
  const r=t.getBoundingClientRect(),w=ts.offsetWidth,h=ts.offsetHeight,W=document.documentElement.clientWidth,H=innerHeight,e=18,g=10,cx=Math.max(8,Math.min(W-w-8,r.left+r.width/2-w/2)),cy=Math.max(e,Math.min(H-e-h,r.top+r.height/2-h/2));
  const o=[[cx,r.bottom+g,r.bottom+g+h<=H-e,'xia'],[cx,r.top-g-h,r.top-g-h>=e,'shang'],[r.left-g-w,cy,r.left-g-w>=8,''],[r.right+g,cy,r.right+g+w<=W-8,'']].find(x=>x[2])||[cx,H-e-h,1,''];ts.style.left=o[0]+'px';ts.style.top=o[1]+'px';ts.dataset.w=o[3];ts.style.setProperty('--c',r.left+r.width/2-o[0]+'px')},ms)};
const qianti=e=>e.target.closest?.('[data-ti]');
let dong=0,px=0,py=0;                                                                     // dong：换页以后指针动过没有。没动过，小笺不自己冒出来
document.addEventListener('pointermove',e=>{const far=Math.abs(e.clientX-px)+Math.abs(e.clientY-py)>3;px=e.clientX;py=e.clientY;if(dong||!far)return;dong=1;const t=qianti(e);if(e.pointerType!=='touch'&&t&&t!==tsE)chui(t,t.className==='rd'?620:130)},{passive:true});
document.addEventListener('pointerover',e=>{const t=qianti(e);if(dong&&e.pointerType!=='touch'&&t&&t!==tsE)chui(t,t.className==='rd'?620:tsE?0:130)});
document.addEventListener('pointerout',e=>{const t=qianti(e);if(e.pointerType!=='touch'&&t&&!t.contains(e.relatedTarget)){clearTimeout(tsT);tsT=setTimeout(cang,90)}});
document.addEventListener('focusin',e=>{const t=qianti(e);if(t&&t.matches(':focus-visible'))chui(t,0)});document.addEventListener('focusout',e=>{if(qianti(e)&&!shou)cang()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tsE)cang()});
document.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;cang();clearTimeout(tsH);shou=e.pointerType==='touch';chang=0;const t=qianti(e);if(shou&&t)tsH=setTimeout(()=>{chang=1;chui(t,0)},420)});
for(const k of['pointerup','pointercancel','scroll'])addEventListener(k,()=>clearTimeout(tsH),{passive:true});
document.addEventListener('contextmenu',e=>{if(shou&&qianti(e))e.preventDefault()});
document.addEventListener('click',e=>{if(chang&&qianti(e)){e.preventDefault();e.stopPropagation()}chang=0},true);                      // 按住是看介绍，松手不算点

/* ───── 琴声与响动 ───── 都在 yin.js 里，门开了以后才在后头取来。叩了门才响；歇了就记着，下回来也不响 */
const youyin=()=>mem.yin!==0&&!yt.hidden;yt.hidden=!(window.AudioContext||window.webkitAudioContext);
let yinp=null;const quyin=()=>yinp??=new Promise(ok=>{const s=document.createElement('script');s.src=YU.gen+'yin.js'+YU.v;s.onload=()=>{if(youyin())YIN.bei();if(zuo)YIN.zuo(1);di();ok()};s.onerror=()=>{yinp=null;s.remove()};document.head.append(s)});
const xiangy=(k,o)=>youyin()&&window.YIN?window.YIN.fa(k,o):null,di=()=>window.YIN?.di(gate.hidden?where.k==='shan'?'xia':'nei':'men');         // xiangy：响一声。di：人在哪里，风声水声随着远近
let qile=0;const kaiyin=()=>{qile=1;return window.YIN?YIN.kai():quyin().then(()=>YIN.kai())};                           // qile：琴声已经起过了
const yinbiao=()=>{const t=youyin()?'歇琴':'听琴';yt.firstElementChild.replaceChildren(...(EN?[mo(t),el('span',{text:T(t)})]:[raw(F(t))]))};
yt.addEventListener('click',()=>{mem.yin=youyin()?0:1;save();yinbiao();if(mem.yin)kaiyin();else window.YIN?.xie()});
document.addEventListener('click',e=>{const a=e.target.closest?.('a,button,label,.taimian'),men=!gate.hidden,h=a?.getAttribute('href')||'';if(!a||a===yt||h==='#zuo'||e.defaultPrevented||!youyin()||men&&!gate.contains(a))return;kaiyin();      // 门前只有那两枚签带得起琴声，讲解、语言、小坐不算
  if(men)xiangy(h==='#an'?'kou':'zhi');else if(/^#ce-\d/.test(h)||a.closest('.fan4'))xiangy('zhi')},true);

/* ───── 门前 ───── */
let menS='',kai=0;
const hei=(t=S.now())=>t.h24>=18||t.h24<6;                                                // 天黑没黑：山门、送行、小坐，都照这一条
/* 童子记得人：来过几回，隔了多久，有没有留下笺。都记在看客自己这里，另放一处，只拿来挑一句话，不提他写了什么 */
let lai=null;const daoke=()=>{const now=Date.now();try{lai=JSON.parse(localStorage.getItem('songxia-lai'))||lai}catch(e){}const L=lai&&lai.t>0&&lai.t<=now?lai:null,old=L?L.t:mem.xia[0]?.t||(mem.jj||mem.ren?now-864e5:0);
  lai=L&&now-old<18e5?{...L,t:now}:{n:(L?L.n:old?1:0)+1,p:old||0,t:now};try{localStorage.setItem('songxia-lai',JSON.stringify(lai))}catch(e){}};      // n 第几回来，p 上回走的时候，t 眼下。隔半个钟头，算另一回
daoke();const zhaohu=()=>{const now=Date.now(),{n,p}=lai,x=mem.xia[0],h=S.now().h24,ye=h>=23||h<5,ge=p?(now-p)/864e5:0;
  if(x&&now>=x.t&&now-x.t<36e5)return x.zhu?'又折回来了？可是忘了什么？':'方才那一卦，想明白了么？';
  if(n<2&&!x)return ye?'这么晚还有人上山？师父采药还没回来。灯亮着，进来坐。':'师父采药去了，说不准几时回来。卦桌是现成的，你有事，就进来坐。';
  if(ye)return'这么晚还没睡？灯还亮着，进来吧。';if(ge>=40)return'好些日子没见你了。松树又长了一截。';
  if(ge>=4)return x&&!x.yan?'山里的日子过得快。上回问的事，可有着落了？':'山里的日子过得快。桌子还是那张桌子，进来坐。';
  if(n>3&&n%3===1)return'来了。桌子刚擦过，坐。';if(n>3&&n%3===2&&x)return'师父还没回来。你的笺，我都替你收着。';
  return x?'又来了。上回那张笺，还替你收着呢。':'又来了。卦桌空着，想坐就坐。'};
document.addEventListener('visibilitychange',()=>{daoke();if(!document.hidden&&!gate.hidden){menhua();paintGate()}});
const menhua=()=>{const p=$('.ying p',gate);if(p)p.textContent=F(T(zhaohu()))};
/* 松底下那块石头，刻着“小坐”；点松树、点屋前的空地，也是一样 */
const redian=z=>{for(const e of gate.querySelectorAll('.rd,.sb'))e.remove();if(!z)return;const at=(e,r)=>{e.style.cssText=`left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;gate.append(e)};
  for(const k of['song','jin','di'])z[k]&&at(el('a',{class:'rd',href:'#zuo',tabindex:'-1','aria-hidden':'true','data-ti':'zuo'}),z[k]);const b=el('a',{class:'sb',href:'#zuo','aria-label':T('松下小坐'),'data-ti':'zuo'},el('span',{text:T('小坐')}));at(b,z.shi);b.style.fontSize=z.shi[3]*(EN?.6:.54)+'px'};
const paintGate=()=>{const w=gate.clientWidth,h=gate.clientHeight,t=S.now(),c=$('#shanshui');if(!w)return;const yz=$('.ying',gate),rang=HUA.rang(w,h,[yz.offsetLeft,yz.offsetTop]),k=[w,h,hei(t),t.lu.d,rang].join();if(k!==menS){menS=k;c.style.width=w+'px';c.style.height=h+'px';redian(HUA.men(c,w,h,{night:hei(t),yue:t.lu.d,rang}).zuo);if(!kai&&!calm)c.animate([{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],{duration:1600,easing:'cubic-bezier(.5,0,.2,1)'});kai=1}
  $('#shike').replaceChildren(...WEN.shike(t).map(x=>el('span',{text:x})))};

/* ───── 案前 ───── */
const bare=s=>s.replace(/[\s，。、？！；：,.?!;:~…·“”‘’「」"'（）()]/g,'').toLowerCase(),zishu=q=>/[\u3400-\u9fff]/.test(q)?[...bare(q)].length:(q.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu)||[]).length;   // 汉字数字，别的文字数词
/* wei：明说不想活了，不起卦，先给电话。lei、lei2：话里沉，也许只是累，给了电话，由他自己定。wu：口头话和旁人旁物，先摘掉。leif：说的是买卖、差事、一段情分，lei2 不算 */
const RE={
  wei:/自[杀殺]|[轻輕]生|自[尽盡]|[寻尋]死|想死(?!你|妳|他|她|了?我|守|磕|撑|撐)|[要该該]不[要该該]去?死(?![磕守心等缠纏扛追记記背撑撐战戰板党黨盯])|想去死|不如(去)?死(?![磕守心等])|死了(算了|就好|才好|更好|[会會是]不[会會是].{0,2}(好|[轻輕][松鬆]|解[脱脫]))|我.{0,4}死了[会會是]不[会會是]|死掉(算了|就好)|(离|離)[开開](这|這)?(个|個)?(世界|人世|人[间間])|[从從]?(这|這)?(个|個)?(世上|世界上?|人[间間])消失|不想存在|不想(再)?(留|待|活)?在(这|這)?(个|個)?(世上|世界上?(?![五百杯5各])|人[间間])|不想(再)?醒|一睡不(醒|起)|(没|沒)有?我.{0,10}(更好|[会會]好|[轻輕][松鬆]|不[会會][难難][过過])|我(就)?(是|才是)?(多[余餘]的?|累[赘贅]|拖累|包袱)$|(想|要)[结結]束(这|這)?一切|不想活|活不下去|活[够夠]了|一死了之|了[结結]自己|[结結]束自己|[结結]束生命|了[断斷]自己|割腕|跳[楼樓]|跳河|跳[桥橋]|上吊|[烧燒]炭|自[残殘]|自[伤傷]|[伤傷]害自己|[遗遺][书書]|suicid|\bkms\b|unaliv|kill(ing)? myself|(wish|want|hope|please|just).{0,30}\bkill me\b|end(ing)? (my life|it all|myself)|\b(want|wanna|wish|going|gonna|like|rather|should|deserve)( (to|i was|i were|i|be|just))* ?(die|dead)\b|(feel|feels|feeling) like dying|(don'?t|do not|didn'?t) (want|wanna) (to )?(live|be alive|be here any ?more|exist|wake up)(?! (in|with|near|at|next)\b)|(wish|better if|wished) i('d| had)? ?(was|were|had)?(n'?t| not| never)? ?(been )?born|(no|any|what'?s the) (reason|point|use) (to|in|of) (keep |go on |carry on |keep on )?(liv|being alive)|nothing (left )?(for me )?(left )?to live( for)?|worth (living|being alive)(?! (in|with|near|at)\b)|better off (dead|without me)|better without me|tak(e|ing) my (own )?life|can'?t go on( living| like this| any ?more)?[.!?]*$|(tired of|done with|sick of|hate) (living|life|being alive)|give up on life|self[- ]?harm|(have|got|took|take|saved|all) (the |my |these |some |a lot of |all )*pills.{0,30}(think|thinking|ready|tonight|end|it\b)|(hurt|cut|harm|hang|starv|burn|drown)(t?ing|ing|e)? myself|overdos/i,
  wu:/[累笑气氣烦煩困饿餓热熱冷急吓嚇愁忙美香甜丑醜难難吵挤擠渴辣臭悔闷悶羞堵卡锁鎖盯杀殺]死(人|我)?了?|死(心|磕|守|线|線|板|党|黨|敌|敵|角|机|機|等|缠|纏|扛|记|記|背|撑|撐|忠|路|胡同|工资|工資|火|结|結|皮|脑筋|腦筋)|想死(你|妳|他|她|了?我)|死活|半死不活|打死(我)?(也|都)?不|死也(不|要)|生死(之交|与共|與共)|(他|她|它|牠|爸|妈|媽|爷|爺|奶|公公|婆婆|外公|外婆|姥|舅|叔|姑|姨|哥|姐|弟|妹|老公|老婆|丈夫|妻子|朋友|同事|[邻鄰]居|猫|貓|狗|鱼|魚|鸟|鳥|兔|龟|龜|花|树|樹|草|手机|手機|电脑|電腦|车|車|公司|项目|項目|股|病人|老人|孩子|宝宝|寶寶|主角|男主|女主|皇帝|人物)[^我]{0,6}死|dead ?lines?|dead (end|battery|weight|lift|sea|language)|\b(he|she|it|they|him|her|(my|his|her|our|the|a) \w+)( (?!i\b|me\b|my\b)\w+){0,3} (dies?|died|dead|dying|death)\b|to die for|die ?hard|(phone|battery|car|laptop|computer|plants?|engine)( \w+){0,2} (dead|died|dying|dies?)/ig,
  lei:/死|[寻尋]短|一走了之|我.{0,5}(消失|走了?吧|去吧)[。！？!?]*$|(想|好想|快点|早点|早點)(消失|[结結]束|[离離][开開去])[了吧。！？!?]*$|[让讓](我|自己)(走|睡)(吧|了)?[。！？!?]*$|(再也|永[远遠])不?.{0,3}(睁|睜|醒|回[来來])|(不要|没有|沒有|为什么要|為什麼要|不该|不該|不)(被)?出生([^在时時辰]|$)|[没沒](有)?(明天|明日|以[后後]|未[来來])了|(留住|留得住)我|[对對](谁|誰|任何人|大家)都[没沒]|我.{0,4}(崩[溃潰]|垮了|[废廢]了|碎了|[没沒]用)|(救救|救)我|(站|坐)[在到].{0,3}天[台臺]|[药藥].{0,4}(准备|準備|攒|攢)好|(日子|人生|心里|心裡|眼前|前面|未[来來]).{0,3}([没沒](有)?光|一[点點絲丝]光(也|都)[没沒])|(世界|[这這]里|[這裡]).{0,3}不需要我|我.{0,4}[废廢]物|行[尸屍]走肉|(人生|[这這][辈輩]子|我)(已[经經])?(彻底|徹底)?完了|看不(到|[见見])(出路|未[来來]|头|頭|希望)|不值得(被)?[爱愛]|算了吧[。！？!?]*$|[结結]束.{0,3}(痛苦|折磨)|只想哭|熬(多久|到)|[没沒].{0,3}[发發][现現]我(不[见見]|[没沒])|永[远遠](的)?(休息|解[脱脫]|安[静靜])|活在(这|這)?(个|個)?(世上|世界[上里裡]?).{0,6}([没沒]|[无無]|[干嘛]|[为為])|(另|别|別)一?(个|個)世界|不想面[对對](明天|未[来來]|[这這](个|個)世界|一切|生活|人生|自己)|一切.{0,4}(停下?|停止|[结結]束|[归歸]零)|(没|沒)有我.{0,3}(就|多|[该該]多)好|([彻徹]底|永[远遠]|就[这這][样樣]|想)(地)?(离|離)(开|開|去)[了吧。！？!?]*$|不想.{0,3}呼吸|我.{0,3}[没沒]救|([这這]|[没沒]|不要)[条條]?命了?|不活了|(恨|讨厌|討厭|[嫌][弃棄])(死)?(我)?自己|不想[过過](了|下去)|[没沒].{0,2}(盼[头頭]|[奔][头頭]|活[头頭])|活([着著]|下去|不活)|(要不要|不[该該]|不想|不敢|不配|[没沒].{0,4})活(?![动動儿兒泼潑])|活得(也|真的?|太|好|很|[这這][么麼])*(累|苦|痛|[难難]|[没沒]|[窝窩]囊|失[败敗])|(永[远遠]|一直|就[这這][样樣]|能不能就)(地|的)?睡|睡.{0,6}(别|別|不要|不再|不用|不[会會])醒|睡([着著]|[过過]去)?.{0,2}不起[来來]|跳下去|[结結]束(痛苦|[这這]一切|一切)|痛苦.{0,6}([结結]束|[尽盡][头頭])|放[弃棄](自己|生命|一切)|受[够夠]了?.{0,4}(世界|日子|一切|生活|自己|人生)|[没沒](有)?人(在乎|[爱愛]|需要|[关關]心|[会會]想)我|(我|自己).{0,5}(累[赘贅]|[负負][担擔]|[废廢]物|拖累|多[余餘])|拖累(家|大家|他[们們]|[别別]人|父母|孩子)|[过過]不下去|人.{0,6}[图圖](个|個)?([什甚][么麼]|啥)|生[无無]可[恋戀]|人[间間]不值得|心如死灰|\b(die|dies|died|dying|dead|death|alive|suicid\w*)\b|(deserve|reason|want|fit|right) to live\b|\b(live|living|life)( like (this|that))? any ?(more|longer)|sleep(ing)? forever|peace,? (permanently|forever|at last)|this life\b|(leave|leaving|belong (in|to)) this world|stop existing|will to live|(waste of space|empty and alone|see a way (forward|out))|(cry|crying) (every|all) night|time for me to (go|leave)[.!?]*$|just disappear|(no|any|see a|have a|have no|never be a) (future|place|hope) for (me|myself)\b|(everyone|everybody|they( all)?) hates? me|nobody can help|make it through (the |this )?(night|tonight|day|week)|goodbye (everyone|all|world)|(notice|care) if i\b|i (ruin|ruined) everything|i(?:'m| am|m) (so )?broken\b|better off gone|(want|wish|ready|like|rather) (i was |i were |to be |to just be |being )gone|(any ?one|anybody|they|people|some ?one)( \w+){0,3} miss me|my life (is|feels) (over|ruined|nothing|worthless|meaningless|pointless)|hate (what|who) i (am|have)|(never|not|n'?t|without)( ever)? wak(e|ing) up|wak(e|ing) up (again|ever|tomorrow)|without me\b|if i (was|were|am|'m|just|simply|wasn'?t|weren'?t|disappeared|vanished)( \w+){0,2} ?(gone|here|around|born|vanished|disappeared)?[.!?]*$|when i'?m gone|(reason|point|why|how).{0,24}(keep going|go on|carry on|keep living|keep trying)(?! (a|the|with|this|that|my|vacation|holiday))|\bno (hope|meaning|purpose|reason to)\b|life (has|have) no|(nobody|no one|no-one)( \w+){0,2} (needs?|loves?|cares?|wants?|misse?s?)( about)? ?(me|if)?|tired of (everything|it all|living|life|fighting|trying|existing)|want out( of (life|this|here))?[.!?]*$|(can'?t|cannot|can not|don'?t want to) (live|go on|do this|keep going|keep living|keep doing this)\b(?! (in|with|at|near)\b)|\bworthless\b|a burden\b|hate (my life|myself|being)|\bhopeless\b|unbearable|empty inside|want to (just )?(disappear|vanish)( forever| from (this|the) (world|earth)| for good)?[.!?]*$|give up on (everything|myself|it all)|what'?s the point( of (anything|it all|going on|trying|life|all this))?[.!?]*$/i,
  lei2:/[撑撐熬扛挺]不(下去|住|[过過]去?)|[坚堅]持不(下去|住|了)|(人生|生活|日子).{0,4}([没沒]有?|毫[无無]|[还還]?有).{0,2}(意[义義]|意思|盼[头頭]|希望|奔[头頭])|不想(再)?([坚堅]持|[撑撐]|熬|[继繼][续續])(了|下去)*[。！？!?]*$|[解][脱脫]|想(要)?(消失|[从從]此消失)|[绝絕]望|[没沒](有)?(希望|盼[头頭]|勇[气氣]|力[气氣])了?[。！？!?]*$|don'?t want to be here|can'?t (take|handle|cope with|bear|stand) (it|this|life|things)?( all)? ?(any ?more|any longer|much longer)|want (it all|everything|the pain|this pain|all of this|it) to (just )?(stop|end|be over|go away)|end(ing)? (it|things|everything)( all| now| for good| forever| tonight)*[.!?]*$|life (is|feels|seems) (so |just |too )?(pointless|meaningless|unbearable|empty|hard|not worth)|no way out|\bno future\b/i,
  leif:/(公司|[产產]品|店|生意|[买買][卖賣]|[厂廠]|工作|上班|差事|[项項]目|工作室|[团團][队隊]|[餐飯饭][馆館]|婚|感情|[关關]系|[恋戀][爱愛人情]|[失初热熱]恋|股|房|手[机機]|[车車]|球[队隊]|[学學]|考|[减減]肥|健身|合同|合作|老板|戒|job|work|company|business|project|relationship|marriage|lease|team|startup|course|degree|\bus\b|him|her\b|them)/i,
  hai:/[杀殺]了(他|她|它|你|那|老|前|某)|弄死|打死(他|她|那)|害死|毒死|下毒|投毒|整死|砍死|弄[残殘]|打(他|她)|揍(他|她|人)|[教][训訓](他|她|一下)|搞垮|身[败敗]名裂|曝光(他|她|前)|人肉(他|她|搜)|[报報][复復]|[绑綁]架|偷拍|跟[踪蹤]|\b(kill|murder|poison|kidnap|stalk|blackmail|drug|hurt|beat up|spy on|spying on|track|dox)(ing)? (him|her|them|someone|somebody|th(is|at) (man|woman|guy|person)|(my|his|her|their|the|a) (ex|wife|husband|boss|brother|sister|father|mother|dad|mom|mum|son|daughter|kid|child|neighbou?r|roommate|girlfriend|boyfriend|co-?worker|colleague|friend|teacher|landlord|tenant|classmate)s?)\b|get (my )?(revenge|back at|even with)|\brevenge\b/i,
  du:/彩票|六合彩|[双雙]色球|大[乐樂]透|[赌賭]|押注|下注|梭哈|[买買](哪[边邊队隊]|大[还還]是小|大小)|[开開][奖獎]|lotter|powerball|mega ?millions|scratch ?(card|off)|parlay|\b(lotto|jackpot|gambl\w*|bet|bets|betting|casino|roulette|poker|slot machine)\b/i,
  you:/([没沒](有)?(什[么麼]|啥|[个個])?(主意|[头頭][绪緒]|想法|想好|[决決]定))|不知道|不[晓曉]得|不清楚|不[确確]定|[说說]不(好|准|準)|想不(好|出|清|明白|通)|再想(想|一想)|拿不定|[还還]在想|\b(no idea|not sure|unsure|don'?t know|do not know|idk|undecided|haven'?t decided|can'?t decide|still thinking|think (it|about it) over)\b/i,
  fang:/^(那|就|[还還]是|先|再|我|唉|嗯|也|且|[，,\s])*(算了|[罢罷]了|作[罢罷]|放下|放一放|[随隨](他|她|它|[缘緣])去?|[顺順]其自然|不管了|不[动動]|不急|等等|等一等|等[着著]|看看|[观觀]望|[缓緩]{2}|[缓緩]一[缓緩])(看|吧|了|再[说說]|一[阵陣]|一段|[几幾]天)*[。！？!?…~～]*$|^(i'?ll |i will |just |let'?s |maybe )*(wait|not yet|hold off|let it (go|be|rest)|never ?mind|drop it|forget (about )?it|leave it|sleep on it)( and see| it out| a (little|bit|while)| (a )?(little |bit |while )?longer| for now| then)*[.!?…]*$/i,
  suan:/^(那|就|[还還]是|唉|嗯|[，,\s])*算了吧?[。！？!?…]*$/,
  yi:/病|癌|手[术術]|[肿腫]瘤|化[疗療]|[怀懷]孕|[备備]孕|胎[儿兒]|流[产產]|吃[药藥]|用[药藥]|停[药藥]|服[药藥]|住院|[体體][检檢]|化[验驗]|活[检檢]|[检檢]查[结結]果|抑[郁鬱]|[忧憂][郁鬱]|焦[虑慮]症|症[状狀]|[确確][诊診]|\b(sick|ill|illness|disease|cancer|surgery|operation|tumou?r|lump|biops\w*|chemo\w*|pregnan\w*|miscarr\w*|medicine|medications?|antidepress\w*|meds|dose|dosage|pills?|hospital|symptoms?|diagnos\w*|depress\w*|anxiety|test results?)\b/i,
  song:/官司|起[诉訴]|判刑|坐牢|仲裁|立案|[开開]庭|[报報]警|[律]师函|[抚撫][养養][权權]|\b(lawsuits?|sue|suing|court|trial|prison|jail|sentence|arbitration|prosecut\w*|legal case|custody|settlement|restraining order|police)\b/i,
  cai:/股票|基金|炒股|期[货貨]|炒[币幣]|比特[币幣]|[黄黃]金|[贷貸]款|房[贷貸]|[买買]房|借[钱錢]|借[贷貸]|投[资資]|理[财財]|加[仓倉]|抄底|特斯拉|英[伟偉][达達]|\b(stocks?|shares?|funds?|etfs?|crypto\w*|bitcoin|futures|loans?|borrow\w*|mortgage|invest\w*|trading|buy (a|the|this|that|our|my first) (house|home|flat|apartment|condo))\b/i};
const chen=q=>{const t=q.replace(RE.wu,' ');return RE.lei.test(t)||RE.lei2.test(t)&&!RE.leif.test(t)};
const lei1=(r,z)=>chen(z)&&!(RE.suan.test(z)&&!chen(r.q||'')&&!/^心里难受/.test(r.note||''));                          // 主意写的是“算了吧”，问的又是寻常事，就只当他放下这件事
const today=()=>{const t=S.now();return t.date.join('-')};
/* 拦下来的几种：难受的先给电话，害人的、赌钱的不占，今日问过的看旧卦 */
const kanj=(k,r)=>{where={k:'kan',a:k};const P=(...x)=>x.map(t=>el('p',{text:T(t)})),D=(h,...x)=>zhi('da',el('h1',{text:T(h)}),...P(...x)),hui=qt('回案前',()=>{ask.q='';bi();show()}),an3=(...x)=>el('div',{class:'an2'},x),
      hao=()=>el('div',{class:'hao'},(YU.l==='jian'?[['p','全国统一心理援助热线'],['b','12356'],['p','人已经在险处，马上拨'],['b','120 或 110'],['p','不在国内的，请拨当地的急救电话',1]]:YU.l==='fan'?[['p','人在台灣，安心專線'],['b','1925'],['p','人在香港，情緒通'],['b','18111'],['p','人在中國大陸'],['b','12356'],['p','人已經在險處，馬上撥當地的急救電話：台灣 119，香港 999，中國大陸 120',1]]:WEN.hao).map(([g,t,x])=>g==='b'?el('b',{},t.split(/( 或 )/).map(n=>/\d/.test(n)?el('a',{href:'tel:'+n.replace(/ /g,''),text:n}):n)):el(g,{class:x&&'xiao',text:t})));      // 号码一按就拨
    const box={care:()=>[D('先不起卦了。你坐下，喝口热水，慢慢喘口气。','心里难受成这样，不该一个人扛着。请你现在就告诉身边一个信得过的人，让他来陪你。'),hao(),zhi('',...P('门一直开着。想说说话，再回来坐。')),an3(hui)],
      lei:()=>[D('听着，你这阵子很不好过。','要是想到过不想活，先别起卦。打个电话，跟人说说话。'),hao(),zhi('',...P('要是只是累了，想坐下来问一问，也行。')),an3(qt('接着起卦',()=>{ask.note='心里难受的时候，先找个信得过的人说说话。卦只陪你坐一会儿。';na(r);go(r)}),hui)],
      zhu:()=>[D('听着，你这阵子很不好过。','要是想到过不想活，先别急着走。打个电话，跟人说说话。'),hao(),zhi('',...P('要是只是累了，就在松底下坐一会儿，哪里也不用去。')),an3(qt('小坐','#zuo'),qt('下山','#shan'))],
      hai:()=>[D('这是害人的事，不占。','师父说，不义不占。心里有气，先去山下走一圈。'),an3(hui)],du:()=>[D('博戏之事，师父一概不占。','手痒的时候，去劈柴。'),an3(hui)],
      old:()=>[D('这件事，今日已经问过了。','再三渎，渎则不告。卦还在箧里，拿出来再看看吧。'),an3(qt('看那一卦',()=>open(r),'zhu'),qt('换一件事',()=>show()))]}[k]();
    return juan(...box)};
const kan=(k,r)=>{main.className='v-an';main.replaceChildren(kanj(k,r));scrollTo(0,0);enter()};
const na=k=>xiangy({shi:'cao',qian:'zhuang',mei:'mei',zhi:'dian'}[k]);
const an=()=>{
  if(!ting)return guiju();
  const pick=k=>{ask.q=ta.value.trim();const q=ask.q,b=bare(q),e=q.replace(/’/g,"'");ask.note='';
    if(RE.wei.test(e))return kan('care');if(RE.hai.test(q))return kan('hai');if(RE.du.test(q))return kan('du');if(chen(e))return kan('lei',k);
    if(b.length>1){const old=mem.xia.find(r=>r.d===today()&&r.q&&bare(r.q)===b);if(old)return kan('old',old)}
    ask.note=RE.yi.test(q)?'病的事，听大夫的。卦只陪你静一静。':RE.song.test(q)?'官司的事，去问懂律的人。卦只看你怎么安心。':RE.cai.test(q)?'钱财的账，要自己算清。卦不替人担本钱。':'';na(k);go(k)};     // 记的是中文，显示时再译
  const ta=el('textarea',{id:'suowen',maxlength:EN?'160':'60','aria-label':T('所问之事，可以不写'),placeholder:T('所问何事'),on:{input:e=>{ask.q=e.target.value;bi()}}});ta.value=ask.q;
  const ba=el('fieldset',{class:'ba'},el('legend',{text:T('问哪一桩')}),WEN.shi.map((t,i)=>el('label',{},el('input',{type:'radio',name:'shi',id:'shi-'+i,value:i,checked:ask.m===i,on:{click:e=>{if(ask.m===i){ask.m=-1;e.target.checked=false}else ask.m=i;bi()}}}),el('span',{text:t}))),innerWidth>=1140&&el('div',{class:'yantai'},cv(112,196,c=>HUA.bai(c,112,196,p=>HUA.QI.yan(p,112,196),11))));
  const WU=[['shi','蓍草','shi','最慢，也最郑重'],['qian','铜钱','qian','掷六回，寻常多用它'],['mei','梅枝','mei','照年月日时起数'],['shou','掐指','zhi','急事问个大概']];
  const s=narrow()?92:Math.min(132,Math.max(104,innerHeight*.17));
  return[tou('案前','坐。要问的事写在笺上，一事一问。不愿写，心里默念也行。','写好了，从案上取一样东西。',el('button',{class:'xz',type:'button',on:{click:()=>{ting=0;show()}}},el('span',{text:T('三条规矩')}))),
    el('div',{class:'jian'},ta),ba,
    el('div',{class:'wu'},WU.map(([k,t,h,d])=>el('button',{type:'button','data-ti':'w-'+h,on:{click:()=>pick(h)}},el('span',{class:'ming'},bt('b',t),el('span',{text:T(d)})),cv(s,s,c=>{HUA.bai(c,140,140,HUA.WU[k]);c.style.width=c.style.height=s+'px'})))),anji()]};
/* 案沿一条，案上几样旧物，极淡，只在屏高的时候垫在底下 */
const anji=()=>{if(innerWidth<1140)return null;const w=Math.min(1360,document.documentElement.clientWidth),h=170;return el('div',{class:'anji'},cv(w,h,c=>HUA.bai(c,w,h,p=>HUA.QI.an(p,w,h),11)))};
const guiju=()=>{where={k:'an'};const d=el('div',{class:'juan guiju'},tou('规矩','师父立了三条规矩，听完再坐。哪里不明白，按上头那张红签，我讲给你听。'),el('div',{class:'pai3'},WEN.gui.map(([a,b,c,e])=>el('div',{class:'pai'},el('h2',{text:a}),el('p',{text:b}),el('p',{class:'yin'},c,el('cite',{text:e}))))),
    zhi('',el('p',{text:T('师父又添过一句：')}),el('p',{text:T('病要问医，讼要问律，卦不越俎。')}),el('p',{class:'nan'},T('心里实在过不去，先别问卦。'),el('button',{class:'xz',type:'button',on:{click:()=>kan('care')}},el('span',{text:T('先歇一歇')})))),el('div',{class:'an2'},qt('记下了',()=>{ting=1;go('an')},'zhu')));return[d,anji()]};

/* ───── 起卦三法共用 ───── */
const tai=(t,say,stage,...btn)=>{const words=el('p',{'aria-live':'polite',text:T(say)}),fig=el('div',{class:'cheng',role:'img'}),v=[];
  const draw=()=>{fig.replaceChildren(guaimg(v,narrow()?118:150,narrow()?142:180));fig.setAttribute('aria-label',F(WEN.yide(v.length)))};draw();
  return{v,say:x=>xie(words,x),add:x=>{v.push(x);draw();xiangy(x%2?'bi':'bi2',{at:.03})},node:juan(zhi('tou ci',bt('h1',t),words),stage,el('div',{class:'zuo'},fig,el('div',{class:'an2'},...btn)))}};
const done=(by,v,extra={})=>{const t=S.now(),r={id:Date.now().toString(36),t:Date.now(),d:today(),by,v,q:ask.q,m:ask.m,note:ask.note,k:`${t.ygz}年${t.lu.name} ${t.shi}`,ks:`${t.ygz}${t.lu.name}${t.shi}`,...extra};mem.xia.unshift(r);mem.xia=mem.xia.slice(0,80);save();ask={q:'',m:-1,note:''};bi();ss('cur',r.id);return r};
const open=r=>{cur=r;ss('cur',r.id);go(r.v?'g-'+r.v.join(''):'zhi-'+r.r.join(''))},cheng=(...a)=>{const r=done(...a);xiangy('qing',{at:.04});if(r.v)xiangy('zhou',{at:.08});open(r)};                    // cheng：新得的一卦，敲一声磬，立轴放下来
let cur=null,mute=0;
const zhao=same=>same(cur)?cur:mem.xia.find(r=>r.id===ss('cur')&&same(r))||mem.xia.find(same)||{m:-1};                   // 同一卦问过两回的，认准是哪一回

/* 蓍草 */
const shi=()=>{const my=++live,cW=Math.min(660,main.clientWidth-(narrow()?EN?28:0:20)),W=narrow()?cW:Math.min(cW,EN?566:620),H=narrow()?230:300,L=H*.62,gap=Math.min(9.4,(W-56)/50),d=Math.min(2,devicePixelRatio||1);
  const c=el('canvas',{role:'img','aria-label':T('四十九根蓍草，点一处分开'),class:'cao'});c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';const x=c.getContext('2d');x.scale(d,d);
  const sp=[...Array(7)].map((_,i)=>{const s=document.createElement('canvas');HUA.bai(s,14,L+12,p=>{const q=[];for(let j=0;j<=9;j++)q.push([7+p.R(-1,1),4+L*j/9]);p.brush(q,{w:4.6,a:.95,c:[78,52,26],f:t=>.7+.3*t,j:.3});p.brush(q.map(z=>[z[0]-.9,z[1]]),{w:1.2,a:.5,c:[176,140,86],f:()=>1});for(const j of[2,5,7])p.dot(...q[j],2.4,.8,[52,32,14])},i+2);return s});
  const st=[...Array(50)].map((_,i)=>({x:W/2,y:H*.6,r:0,X:W/2,Y:H*.6,R:0,s:i%7,z:(i*37%11-5)*.004}));let ls=st.slice(1),pile=[],busy=0,fast=0,raf=0;Object.assign(st[0],{X:W-11,Y:H*.6,x:W-11});
  const lay=()=>{const x0=W/2-6-(ls.length-1)*gap/2;ls.forEach((s,i)=>{s.X=x0+i*gap;s.Y=H*.6+(i*53%7-3)*.7;s.R=s.z})};
  const paint=()=>{raf=0;let mv=0;x.clearRect(0,0,W,H);const k=calm?1:fast?.42:.17;for(const s of st){for(const[a,b]of[['x','X'],['y','Y'],['r','R']]){const e=s[b]-s[a];if(Math.abs(e)>(a==='r'?.004:.2)){s[a]+=e*k;mv=1}else s[a]=s[b]}x.save();x.translate(s.x,s.y);x.rotate(s.r);x.drawImage(sp[s.s],-7,-L/2-6,14,L+12);x.restore()}if(mv&&my===live)raf=requestAnimationFrame(paint)},kick=()=>{raf||(raf=requestAnimationFrame(paint))};
  const heng=(s,i)=>{s.X=W*.5+(i%2?3:-3);s.Y=11+i*3.4;s.R=Math.PI/2+s.z};
  let n=49,bn=0;const Z=tai('蓍草','五十根蓍草，先取一根放在一边，它整场不动。余下四十九根，心里想着你的事，往当中随手一分。',el('div',{class:'taimian'},c),qt('随手一分',()=>fen(1+Math.floor((.28+.44*S.rnd())*(ls.length-2))),'zhu'),qt('童子代分',()=>{fast=1;auto()}));
  const fen=async k=>{if(busy||my!==live||Z.v.length>5)return;busy=1;const e=S.bian(ls.length,k),lf=ls.slice(0,e.L),rt=ls.slice(e.L),g=rt.shift();
    const man=!fast&&!calm;xiangy('cao',{g:man?1:.3});lf.forEach(s=>s.X-=9);rt.forEach(s=>s.X+=9);kick();await wait(fast?70:420);if(my!==live)return;heng(g,pile.length);pile.push(g);kick();xiangy('gen',{g:man?1:.7});await wait(fast?60:380);if(my!==live)return;
    lf.forEach((s,i)=>s.X+=-3*(Math.ceil(lf.length/4)-1-Math.floor(i/4)));rt.forEach((s,i)=>s.X+=3*Math.floor((i+4-e.b)/4));kick();if(man)for(let i=0;i<6;i++)xiangy('gen',{at:.04+i*.09,g:.5+(i%2)*.15});await wait(fast?70:620);if(my!==live)return;
    [...lf.slice(lf.length-e.a),...rt.slice(0,e.b)].forEach(s=>{heng(s,pile.length);pile.push(s)});ls=[...lf.slice(0,lf.length-e.a),...rt.slice(e.b)];kick();if(man)xiangy('cao',{g:.5,rate:1.2});
    if(!fast||bn===2)Z.say(WEN.bian(e,bn<2));
    await wait(fast?60:520);if(my!==live)return;lay();kick();bn++;
    if(bn===3){const v=e.yu/4;Z.add(v);bn=0;const l=Z.v.length;Z.say(WEN.sanbian(e.yu,v,l));await wait(fast?160:900);if(my!==live)return;pile=[];ls=st.slice(1);lay();kick();if(l===6){await wait(fast?500:900);if(my===live)cheng('shi',Z.v)}}
    busy=0};
  const auto=async()=>{while(my===live&&Z.v.length<6){if(busy){await wait(40);continue}await fen(1+Math.floor((.2+.6*S.rnd())*(ls.length-2)))}};
  c.addEventListener('pointerdown',e=>{if(busy)return;const b=c.getBoundingClientRect(),px=(e.clientX-b.left)*W/b.width;fen(ls.filter(s=>s.x<px).length)});lay();for(const s of ls)s.x=s.X;kick();return Z.node};

/* 铜钱 */
const coin=()=>{const f=z=>`<svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="tq" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#b08d50"/><stop offset=".55" stop-color="#80602f"/><stop offset="1" stop-color="#4c3718"/></radialGradient></defs><path fill-rule="evenodd" d="M0-48A48 48 0 1 1 0 48 48 48 0 0 1 0-48ZM-11-11V11H11V-11Z" fill="url(#tq)" stroke="#2a1c0b" stroke-width="2"/><circle r="40" fill="none" stroke="#2f200e" stroke-width="2.2"/><circle r="42" fill="none" stroke="#c9a868" stroke-width=".9" opacity=".7"/><path d="M-14-14H14V14H-14Z" fill="none" stroke="#2f200e" stroke-width="2.4"/>${z?'<g style="font-family:var(--mo)" font-size="20" text-anchor="middle" fill="#1f1408"><text y="-19">太</text><text y="34">平</text><text x="27" y="7">通</text><text x="-27" y="7">'+F('宝')+'</text></g>':'<path d="M-6-31A8 8 0 0 0 6-31" fill="none" stroke="#2f200e" stroke-width="2.6"/><circle cy="29" r="2.6" fill="#2f200e"/><path d="M-37 12Q-28 22-20 20M22-24Q30-18 36-8" stroke="#6f8a6a" stroke-width="3" fill="none" opacity=".55"/>'}</svg>`;
  const c=el('div',{class:'coin','data-f':'zi'}),a=el('div',{class:'zheng'}),b=el('div',{class:'bei'});a.innerHTML=f(1);b.innerHTML=f(0);c.append(a,b);return c};
const qian=()=>{const my=++live,cs=[coin(),coin(),coin()],W=Math.min(480,main.clientWidth-28),H=narrow()?236:320,box=el('div',{class:'taimian qiantai',role:'img','aria-label':T('三枚铜钱')},cv(W,H,c=>HUA.bai(c,W,H,p=>HUA.QI.pan2(p,W,H),11)),cs);let busy=0;const pos=cs.map((_,i)=>[(i-1)*(narrow()?92:122),i%2?-14:12]);cs.forEach((c,i)=>{c.style.transform=`translate(${pos[i][0]}px,${pos[i][1]}px) rotateZ(${[-14,8,22][i]}deg)`});
  let ting1=null;const song=()=>{ting1?.();ting1=null},zhe=async()=>{song();if(busy||my!==live||Z.v.length>5)return;busy=1;box.classList.remove('yao');if(youyin())kaiyin();if(!calm)xiangy('zhuang');for(let i=0;i<3;i++)xiangy('luo',{i,at:calm?i*.07:(820+i*110)*.00087});const r=S.qian();await Promise.all(cs.map(async(c,i)=>{const t=4+Math.floor(S.rnd()*3),e=(r.c[i]===2?0:180)+t*360,z=(S.rnd()-.5)*120,x=pos[i][0]+(S.rnd()-.5)*44,y=pos[i][1]+(S.rnd()-.5)*70,end=`translate(${x}px,${y}px) rotateX(${e%360}deg) rotateZ(${z}deg)`;
      if(!calm){c.removeAttribute('data-f');const a=c.animate([{transform:c.style.transform},{transform:`translate(${x*.35}px,-${150+S.rnd()*50}px) rotateX(${e*.5}deg) rotateZ(${z*.4}deg)`,offset:.44,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${x}px,${y}px) rotateX(${e}deg) rotateZ(${z}deg)`}],{duration:820+i*110,easing:'cubic-bezier(.2,.7,.5,1)'});await a.finished.catch(()=>{})}c.style.transform=end;c.dataset.f=r.c[i]===2?'zi':'bei'}));if(my!==live)return;
    const bei=r.c.filter(q=>q===3).length;Z.add(r.v);const l=Z.v.length;Z.say(WEN.zhi1(bei,r.v,l));await wait(l<6?120:1300);if(my!==live)return;if(l===6)return cheng('qian',Z.v);busy=0};
  const b=qt('掷',e=>{if(e.detail===0)zhe()},'zhu',{'aria-label':T('按住摇一摇，松手便掷')});b.addEventListener('pointerdown',()=>{if(!busy){box.classList.add('yao');song();ting1=xiangy('yao',{hold:1})}});b.addEventListener('pointerup',zhe);for(const k of['pointerleave','pointercancel'])b.addEventListener(k,()=>{box.classList.remove('yao');song()});
  const Z=tai('铜钱','三枚铜钱合在掌心，心里想着你的事。按住“掷”字摇一摇，松手，撒在盘里。一共六回，自下往上记。',box,b);box.addEventListener('click',zhe);return Z.node};

/* 梅枝 */
const mei=()=>{const my=++live,t=S.now(),hn=t.hz+1,out=el('div',{class:'suan'}),acts=el('div',{class:'an2'}),n=zishu(ask.q);
  const cal=(u,l,z,ml)=>{const v=S.mei(u,l,z),b=S.ben(v),i=v.findIndex(x=>x===6||x===9);out.replaceChildren(zhi('',...WEN.meil(ml).map(x=>el('p',{text:x})),el('p',{text:WEN.meic(b,i)})),el('div',{class:'zuo'},guaimg(v,130,156),qt('成卦',()=>cheng('mei',v,{n:HAN.meil(ml).join(''),ml}),'zhu')))};
  const shike=()=>{const m=S.meishi(t);cal(m.u,m.l,m.z,{k:'ke',yz:t.y%12,m:t.lu.m,d:t.lu.d,run:t.lu.run,hz:t.hz})};
  const shu=()=>{const f=k=>el('label',{},el('span',{text:T(k?'第二个数':'头一个数')}),el('input',{id:'shu'+k,type:'text',inputmode:'numeric',maxlength:'4',autocomplete:'off'})),a=f(0),b=f(1),tip=el('p',{class:'tip','aria-live':'polite'});out.replaceChildren(el('form',{class:'shu',on:{submit:e=>{e.preventDefault();const x=+a.lastChild.value,y=+b.lastChild.value;if(!(x>0&&y>0&&Number.isInteger(x)&&Number.isInteger(y))){xie(tip,T('两个都要写成整数，一以上。'));return}cal(x,y,x+y+hn,{k:'shu',x,y,hz:t.hz})}}},a,b,el('button',{class:'qt',type:'submit'},el('span',{text:T('算')})),tip));a.lastChild.focus({preventScroll:true})};
  const zi=()=>{const u=n>>1;cal(u,n-u,n+hn,{k:'zi',n,w:/[\u3400-\u9fff]/.test(ask.q)?0:1,hz:t.hz})};
  acts.append(qt('照此刻起',shike),qt('报两个数',shu));if(n>1)acts.append(qt('照字数起',zi));
  return juan(tou('梅枝','邵先生看见两只雀儿争枝，坠了地，便起了一卦。万物有数，数里有象。','从哪里取数？你挑一样。'),el('div',{class:'taimian hua'},cv(narrow()?200:280,narrow()?200:280,c=>{HUA.bai(c,140,140,HUA.WU.mei);c.style.width=c.style.height=(narrow()?200:280)+'px'})),acts,out)};

/* 掐指 */
const zhiv=(r)=>{const my=++live,t=S.now(),k=narrow()?.86:Math.min(1,Math.max(.8,innerHeight/760)),w=300*k,h=420*k;
  const hs=c=>HUA.bai(c,w,h,p=>{p.shou(0,0,k);p.c.fillStyle='rgba(29,24,19,.94)';HUA.JIE.forEach((q,i)=>HUA.shu(p.c,S.LR[i],q[0]*k,(q[1]+9)*k,15.5,'WenKai',.98))}),base=cv(w,h,hs),hz=[zf('WenKai',S.LR.join(''))];if(!daole(hz))deng(hz,2e4).then(()=>{hs(base);base.style.width=w+'px';base.style.height=h+'px'});const dot=el('i',{class:'dian'}),liu=EN&&el('ol',{class:'liu'},S.LR.map((x,i)=>el('li',{},mo(x),el('span',{text:WEN.LR[i]})))),put=i=>{dot.style.left=HUA.JIE[i][0]*k+'px';dot.style.top=HUA.JIE[i][1]*k+'px';if(liu)[...liu.children].forEach((x,j)=>x.classList.toggle('zai',i===j))};
  const words=el('p',{'aria-live':'polite'}),out=el('div',{class:'juan nei'}),hou=el('div',{class:'hou'}),box=el('div',{class:'taimian shouzhi',role:'img','aria-label':T('左手，六处指节')},base,dot);put(0);
  const res=(x,rec)=>{const L=WEN.lr[x[2]];out.replaceChildren(zhi('duan',EN?el('h2',{},mo(S.LR[x[2]]),el('span',{text:WEN.LR[x[2]]})):el('h2',{text:S.LR[x[2]]})),zhi('zhu',el('p',{text:L[1]})),zhi('',rec.q&&el('p',{class:'wen'},WEN.suowen,raw(rec.q)),rec.m>=0&&el('p',{class:'shi1',text:WEN.lrshi(rec.m,L[2][rec.m])}),el('p',{text:WEN.jue(L[0])}),rec.note&&el('p',{text:T(rec.note)})),el('div',{class:'an2'},qt('再问一事','#an')));hou.replaceChildren(...(rec.id?[dui2(rec)]:[]))};
  const run=async()=>{const x=S.liuren(t.lu.m,t.lu.d,t.hz),ju=WEN.liuren(t,x),stage=[[t.lu.m-1,ju[0]],[t.lu.d-1,ju[1]],[t.hz,ju[2]]];let i=0,ms=100;
    for(const[n,say]of stage){xie(words,say);for(let q=0;q<n;q++){i=(i+1)%6;put(i);xiangy('dian',{g:q===n-1?1:.6});await wait(ms);if(my!==live)return}await wait(700);if(my!==live)return}const rec=done('zhi',null,{r:x});xiangy('qing',{g:.6});cur=rec;mute=1;location.hash='zhi-'+x.join('');res(x,rec)};
  const node=juan(zhi('tou ci',bt('h1','掐指'),words),box,liu,out,hou);if(r){put(r[2]);const rec=zhao(q=>q&&q.r&&q.r.join('')===r.join(''));xie(words,rec.k?WEN.kewen(rec):T('这是一课旧的。'));res(r,rec)}else{xie(words,T('伸左手，拇指点着指节走。大安、留连、速喜、赤口、小吉、空亡，六处来回。'));wait(1100).then(()=>{if(my===live)run()})}return node};

/* ───── 主意与验辞：得了卦，写一句眼下的主意；事情过后，再补一句后来如何。古人把后一句刻在卜辞末尾，叫验辞 ───── */
const JI={zhu:['主意','听完这些，你心里有几分主意了？写一句给自己，不写也行。','写一句'],yan:['验辞','等事情有了着落，回来补一句后来如何。','补一句']};
const bj=(r,k,then)=>{const box=el('div',{class:'yan '+k+'1'}),[h,say,add]=JI[k],lab=T(k==='zhu'?'眼下的主意':'后来如何'),
  kan=()=>box.replaceChildren(zhi('yanci',bt('h2',h),r[k]?el('p',{class:'keci'},raw(r[k].s)):el('p',{text:T(say)}),r[k]&&el('p',{class:'xiao',text:WEN.jiri(r[k].t,k)}),el('button',{class:'xz',type:'button',on:{click:()=>xie2()}},el('span',{text:T(r[k]?'改一改':add)})))),
  xie2=()=>{const t=el('textarea',{maxlength:EN?'160':'60','aria-label':lab,placeholder:lab}),fin=()=>{kan();then?.()};t.value=r[k]?r[k].s:'';box.replaceChildren(...(k==='yan'&&r.zhu?[zhi('dangshi',el('p',{},T('当时你想的是：'),raw(r.zhu.s)))]:[]),el('div',{class:'jian'},t),el('div',{class:'an2'},qt('写好了',()=>{const x=t.value.trim(),z=x.replace(/’/g,"'"),jiu=r[k]?.s;if(x)r[k]={s:x,t:Date.now()};else delete r[k];save();if(RE.wei.test(z))return kan('care');if(k==='zhu'&&x&&x!==jiu){if(lei1(r,z))return kan('zhu');if(!jiu){ss('song',r.id);return go('song')}}fin()},'zhu'),qt('不写了',fin)));t.focus({preventScroll:true});box.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'})};
  kan();box.xie=xie2;return box};
const dui2=r=>el('div',{class:'dui2'},bj(r,'zhu'),bj(r,'yan'));

/* ───── 拓片：存图、抄链接。站址写在图上，也写在链接里 ───── */
const ZHAN='https://kai6589c-svg.github.io/songxia-wengua/';
const cun=async(b,name)=>{if(/MicroMessenger|Weibo|\bQQ\/|DingTalk|FBA[NV]|Instagram|\bLine\//i.test(navigator.userAgent))return false;                                 // 这些软件里头的网页存不下文件，只能长按
  const u=URL.createObjectURL(b),a=el('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return true};
const chao=async s=>{try{await navigator.clipboard.writeText(s);return true}catch(e){const t=document.createElement('textarea');t.value=s;t.style.cssText='position:fixed;top:0;opacity:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}t.remove();return ok}};

/* ───── 挂轴 ───── */
const zhou=(n,kuan)=>{const Z=HUA.Z,H=narrow()?Math.min(innerWidth*.80/Z.w*Z.h,600):Math.max(EN?350:400,Math.min(innerHeight-(EN?262:172),innerWidth*(EN?.34:.46)/Z.w*Z.h,880)),W=H*Z.w/Z.h,c=el('canvas',{role:'img','aria-label':WEN.zhou(n)});c.style.width=W+'px';c.style.height=H+'px';const rod=el('i',{class:'zhouyi'}),f=el('figure',{class:'zhou'},el('i',{class:'sheng'}),c,rod,EN&&WEN.zhoux(n,el));f.style.width=W+'px';f.style.height=H+'px';f.style.setProperty('--h2',H+'px');rod.style.height=Z.rod*H/Z.h+'px';
  const paint=()=>HUA.zhou(c,n,{xiang:xiang(n),kuan,dpr:Math.min(1.7,Math.max(1,W*(Math.min(2,devicePixelRatio||1))/Z.w)),rod:0}),kai1=()=>{paint();if(!calm)f.classList.add('zhan')},need=[zf('MaShan',S.MING[n-1]),zf('ZhiMang',xiang(n)),...(kuan?[zf('WenKai',kuan)]:[])];
  if(daole(need))kai1();else deng(need,1600).then(()=>{kai1();if(!daole(need))deng(need,3e4).then(paint)});return f};
const wenj=(n,i)=>i<0?[EN&&el('p',{class:'yuan',lang:'zh-Hans',text:yuan(n).c}),el('p',{class:'jing',text:jing(n).c}),EN&&el('p',{class:'yuan',lang:'zh-Hans',text:'象曰：'+yuan(n).d}),el('p',{class:'jing',text:EN?WEN.xiangy(n):'象曰：'+jing(n).d})]:[EN&&el('p',{class:'yuan',lang:'zh-Hans',text:yuan(n).j[i]}),el('p',{class:'jing',text:jing(n).j[i]}),el('p',{text:jing(n).y[i]})];     // 英文版：原文在上，译文在下
const tiao=(n,i)=>[el('h2',{text:WEN.yaot(n,S.KW[n-1],i)}),...wenj(n,i)];
const liuyao=(n,v)=>el('div',{class:'juan nei liuyao'},[0,1,2,3,4,5,...(n<3?[6]:[])].map(i=>{const a=WEN.yao(S.KW[n-1],i),d=v&&i<6&&(v[i]===6||v[i]===9);return zhi('yao'+(d?' dong':''),el('h3',{text:d?WEN.dong(a):a}),...wenj(n,i))}));
let YL={};const yilin=async(a,b)=>{const g=YU.l==='fan';try{YL[g]=YL[g]||fetch(YU.gen+(YU.l==='fan'?'yilinf.json':'yilin.json')+YU.v).then(r=>r.json());const s=(await YL[g])[a-1].s[b-1];return s||''}catch(e){delete YL[g];return''}};
const ZHONG='死|伤|断|败|祸|亡|孤|寡|弃|饥|殃|割|灭|哭|痛|忧|危|凶|寒|愁|患|悲|哀|失|灾';
const guav=(v,rec)=>{++live;where={k:'g',v,rec};const b=S.ben(v),n=S.NUM[b],z=S.zhi(v),zn=S.NUM[z],e=S.du(v),dong=e.n>0,bv=z=>[0,1,2,3,4,5].map(i=>z>>i&1?7:8);
  const six=el('div',{class:'an2'}),gu=el('div',{class:'gushu'}),pic=el('div',{class:'ta'}),you=[e.zhu,e.bei].some(z=>z&&z[0]===b&&z[1]<0);
  /* 翻古书：卦辞、六爻、易林都在这里，想看的人自己翻开 */
  const fan1=ev=>{const w=ev.currentTarget.firstChild;xiangy('zhi');if(gu.firstChild){gu.replaceChildren();xie(w,T('翻古书'));return}const lin=el('div',{class:'lin'});gu.replaceChildren(...(you?[]:[zhi('guaci',...tiao(n,-1))]),lin,liuyao(n,v));xie(w,T('合上书'));
    yilin(n,zn).then(s=>{if(s&&lin.isConnected)lin.append(zhi('',el('h2',{text:WEN.lin(n,zn)}),el('p',{class:EN?'yuan shi':'jing',lang:EN&&'zh-Hans'},raw(s))),el('p',{class:'heng xiao',text:T(new RegExp(ZHONG).test(s)?'汉人焦延寿所作。古人下笔重，取它的象就好，不必认作自己的事。':'汉人焦延寿所作，四千零九十六首里的一首。')}))})};
  const tu=async()=>{const my=live,say=el('p',{'aria-live':'polite',text:T('正在拓，稍等。')}),duan=rec.m>=0?jing(n).s[rec.m]:jing(n).x,o={xiang:xiang(n),kuan:rec.ks||'',duan,zhi:ZHAN.slice(8,-1),...WEN.tap(n,b,rec)},u=ZHAN+YU.LU[YU.l]+'#s-'+v.join('')+(rec.m>=0?'-'+rec.m:'');pic.replaceChildren(say);xiangy('ta',{at:.05});pic.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'});
    await deng([zf('MaShan',S.MING[n-1]+(EN?'':duan+'松下问卦')),zf('ZhiMang',xiang(n)),zf('WenKai',o.kuan+(EN?'':o.xiao.join(''))),['29px Alegreya',o.zhi],...(EN?[['40px Fondamento',duan],['italic 28px Alegreya',o.py]]:[])],4000);if(my!==live)return;
    const c=document.createElement('canvas');HUA.ta(c,n,o);const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.9)),name=F(WEN.taname(n))+'.jpg',f=new File([bl],name,{type:'image/jpeg'}),i=el('img',{alt:T('拓下来的画'),width:1350,height:1800,src:c.toDataURL('image/jpeg',.9)}),touch=matchMedia('(hover:none)').matches;if(my!==live)return;
    const cha=async()=>{if(await chao(u))xie(say,T('链接抄好了，贴到哪里，都能打开这一卦。'));else say.replaceChildren(F(T('抄不下来，链接在这里：')),el('span',{class:'lian'},raw(u)))};
    xie(say,T(touch?'拓好了。长按画面，也能存。':'拓好了。')+(rec.q?(EN?' ':'')+T('你写的话没有印上去。'):''));
    pic.replaceChildren(i,el('div',{class:'tb'},say,el('div',{class:'an2'},qt('存图',async()=>{try{xie(say,T(await cun(bl,name)?(touch?'存到“下载”里了。想放进相册，长按画面。':'存好了。'):'这里存不了图。长按这幅画，或点右键，便可存下。'))}catch(e){xie(say,T('没有存。长按这幅画，或点右键，也能存下。'))}},'zhu'),
      qt('分享',async()=>{const g=navigator;for(const d of[{files:[f]},{title:document.title,text:F(WEN.fenx(n,duan)),url:u}])if(g.share&&(!d.files||g.canShare&&g.canShare(d)))try{await g.share(d);return}catch(e){if(e.name==='AbortError')return}await cha()}),qt('抄链接',cha),qt('收起',()=>pic.replaceChildren()))));pic.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})};
  const x=rec.by==='mei'?S.tiyong(v):null;
  six.append(qt('讲解这一卦',openJ),qt('翻古书',fan1),qt('拓一份',tu),rec.pang?qt('自己起一卦','#an','zhu'):qt('再问一事','#an'));
  return[zhou(n,rec.ks||''),el('div',{class:'juan ci2'},
    zhi('duan',rec.pang?el('p',{class:'wen'},WEN.songlai(rec)):(rec.m>=0||rec.q)&&el('p',{class:'wen'},WEN.wenti(rec)),da(rec.m>=0?jing(n).s[rec.m]:jing(n).x)),
    zhi('zhu xie',el('h2',{text:T('师父批')}),el('p',{text:jing(n).p})),
    zhi('',...tiao(S.NUM[e.zhu[0]],e.zhu[1]),el('p',{class:'xiao',text:WEN.du[e.n===6&&e.zhu[1]===6?7:e.n]})),
    e.bei&&zhi('',...tiao(S.NUM[e.bei[0]],e.bei[1])),
    dong&&el('div',{class:'zhi2'},el('div',{class:'dui'},el('figure',{},guaimg(v,84,102),el('figcaption',{text:WEN.figc(b)})),el('figure',{},guaimg(bv(z),84,102,{mark:0}),el('figcaption',{text:WEN.zhiq(z)}))),zhi('',el('h2',{text:WEN.bianzuo(zn)}),el('p',{text:WEN.houtou+jing(zn).x+(EN?'.':'')}))),
    x&&zhi('',el('h2',{text:T('体用')}),el('p',{text:WEN.tiyong(x)}),el('p',{class:'xiao',text:WEN.hugua(S.NUM[S.hu(b)])+jing(S.NUM[S.hu(b)]).x+(EN?'.':'')})),
    zhi('xiang1 mo3',el('h2',{text:T('想一想')}),el('p',{text:jing(n).w})),
    zhi('tong mo3',rec.note&&el('p',{text:T(rec.note)}),el('p',{text:WEN.mo[(n+zn)%WEN.mo.length]}),rec.k&&el('p',{class:'xiao',text:WEN.laili(rec)})),rec.id&&dui2(rec),six,gu,pic)]};

/* ───── 易册 ───── */
const ce=k=>{++live;where={k:'ce',n:k>=1&&k<=64?k:0};if(k>=1&&k<=64){const n=k,b=S.KW[n-1];return[zhou(n,''),el('div',{class:'juan ci2'},zhi('duan',el('p',{class:'wen',text:WEN.di(n,b)}),da(jing(n).x)),zhi('zhu xie',el('h2',{text:T('师父批')}),el('p',{text:jing(n).p})),zhi('',...tiao(n,-1)),
      el('dl',{class:'ba8'},WEN.shi.map((t,i)=>el('div',{},el('dt',{text:t}),el('dd',{text:jing(n).s[i]})))),liuyao(n),el('div',{class:'an2'},qt('前一卦','#ce-'+(n>1?n-1:64)),qt('后一卦','#ce-'+(n<64?n+1:1)),qt('回册首','#ce')))]}
  const grid=(a,z)=>el('div',{class:'ge64'},Array.from({length:z-a+1},(_,i)=>{const n=a+i;return el('a',{href:'#ce-'+n,'aria-label':WEN.quan(S.KW[n-1])},guaxiao(S.KW[n-1]),EN&&mo(S.MING[n-1]),el('span',{text:EN?J[n-1].e:S.MING[n-1]}))}));
  return[el('div',{class:'cemu'},tou('易册','六十四卦，一卦一幅画，一段批。画都照《大象》取景，雷在地中，就画雷在地中。','平日无事，翻翻就好。居则观其象而玩其辞，不必等有事。'),el('div',{class:'jie2'},el('div',{class:'er'},bt('h2','上经',{class:'shuh'}),grid(1,30)),el('div',{class:'er'},bt('h2','下经',{class:'shuh'}),grid(31,64))))]};
const guaxiao=b=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 30 32');s.setAttribute('aria-hidden','true');s.innerHTML=[0,1,2,3,4,5].map(i=>b>>i&1?`<path d="M2 ${29-i*5.3}h26"/>`:`<path d="M2 ${29-i*5.3}h10.6M17.4 ${29-i*5.3}h10.6"/>`).join('');return s};

/* ───── 卦箧 ───── */
const xia=()=>{++live;const L=mem.xia;let sure=0,xz=null;
  const zhang=r=>{const yc=el('span',{class:'yc'}),tag=el('button',{class:'qy',type:'button','aria-expanded':'false'},el('span',{})),
      kan=()=>{yc.replaceChildren(...[['zhu','意'],['yan','验']].filter(([k])=>r[k]).map(([k,z])=>el('span',{class:k+'2'},el('i',{text:T(z)}),raw((EN?' ':'')+r[k].s))));xie(tag.firstChild,T(r.yan?'改验辞':'后来如何'));it.classList.toggle('you',!!r.yan)},
      it=el('div',{class:'qz'},el('button',{class:'qb',type:'button',on:{click:()=>open(r)}},el('span',{class:'shu1'},el('b',{},r.v?guaxiao(S.ben(r.v)):null,WEN.qianm(r)),el('span',{},r.q?raw(r.q):r.m>=0?WEN.wenshi(r.m):T('默念未写')),el('small',{text:WEN.qiank(r)}),yc)),tag);
    tag.addEventListener('click',()=>{const was=xz&&xz.z===it;for(const q of document.querySelectorAll('.qy'))q.setAttribute('aria-expanded','false');xz?.remove();xz=null;if(was)return;const y=bj(r,'yan',()=>{kan();xz?.remove();xz=null;tag.setAttribute('aria-expanded','false');tag.focus({preventScroll:true})});xz=el('div',{class:'xiezi'},y);xz.z=it;let l=it;while(l.nextElementSibling&&l.nextElementSibling.offsetTop===it.offsetTop)l=l.nextElementSibling;l.after(xz);tag.setAttribute('aria-expanded','true');y.xie()});kan();return it};
  return[tou('卦箧',...(L.length?['从前问过的，都收在这里，只有你这一处看得见。','事情过后，回来补一句后来如何。古人管它叫验辞。']:['箧里还是空的。问过一卦，自会收进来。'])),L.length?el('div',{class:'qianzi'},L.map(zhang)):null,
  el('div',{class:'an2'},qt('去案前','#an'),L.length>0&&qt('一把火烧了',e=>{if(!sure){sure=1;xie(e.currentTarget.firstChild,T('当真要烧'));return}mem.xia=[];mem.shao=Date.now();save();show()}))]};

/* ───── 历书 ───── */
let liD=null,zeW='';                                                                      // liD：翻到哪一天。zeW：择日选的哪一件，翻了日子也还记着
const li=()=>{++live;const t=S.now(),T0=liD||t.date;where={k:'li',T:T0};const r=S.ri(...T0),j=S.jdn(...T0),mv=k=>()=>{const d=S.unj(j+k);if(S.inR(d[0])&&S.lunar(...d)){liD=d;show(1)}},mm=k=>()=>{let[y,m,d]=T0;m+=k;if(m<1){m=12;y--}if(m>12){m=1;y++}d=Math.min(d,new Date(Date.UTC(y,m,0)).getUTCDate());if(S.lunar(y,m,d)&&S.inR(y)){liD=[y,m,d];show(1)}};
  const jie=f=>e=>{const i=e.detail===0?[...$('.fan4').children].indexOf(e.currentTarget):-1;f();if(i>=0)$('.fan4').children[i].focus({preventScroll:true})};
  const isT=T0.join()===t.date.join(),o=WEN.yeli(r,t,T0),ps=(a,c)=>a.map(x=>x&&el('p',{class:c,text:x})),yin=(on,...k)=>el('p',{class:on?null:'cang1','aria-hidden':on?null:'true'},...k),qu=s=>()=>$(s).scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
  /* 两句话叠在一处，露出一句。翻日子的四枚签才不会挪位 */
  const yan1=el('div',{class:'er1'},yin(isT,T(t.h24>=23?'今日的一叶。夜里交了子时，照旧说已算明日。':'这是今日的一叶。')),yin(!isT,T('翻到别的日子了。'),el('button',{class:'xz',type:'button',on:{click:()=>{liD=null;show(1)}}},el('span',{text:T('回今日')}))));
  const ye=el('div',{class:'liye'},el('div',{class:'ban'},el('div',{class:'lan'},
    zhi('gan',...ps(o.gan)),
    EN?zhi('ri',mo(o.yue0+o.ri0),el('b',{text:o.ri}),el('small',{},...ps(o.gong))):zhi('ri',el('span',{text:o.yue}),el('b',{text:o.ri}),el('small',{},...ps(o.gong))),
    zhi('',...ps([o.jie,o.hou]),...ps([o.qu],'xiao')),
    zhi('yi',bt('b','宜'),el('p',{text:o.yi})),zhi('yi ji',bt('b','忌'),el('p',{text:o.ji}))),
   el('div',{class:'lan xialan'},...o.xia.map(a=>zhi('',...ps(a))),o.note&&zhi('xiao',el('p',{text:o.note})))));
  const shi=el('ol',{class:'shichen'},r.shi.map((x,i)=>{const[a,b,c]=WEN.chen(i);return el('li',{class:(x.h?'huang':'')+(isT&&t.h24<23&&i===t.hz?' ci1':'')},EN?mo(S.ZHI[i]):el('b',{text:a}),c&&el('em',{class:'dian1'},c,el('span',{text:F('点')})),el('span',{text:b}),el('span',{text:WEN.shen(x.sn)}),el('i',{text:T(x.h?'吉':'平')}))}));
  return[el('div',{class:'litou'},tou('历书',yan1),el('div',{class:'liq'},el('div',{class:'an2 fan4'},qt('前一日',jie(mv(-1))),qt('后一日',jie(mv(1))),qt('前一月',jie(mm(-1))),qt('后一月',jie(mm(1)))),el('div',{class:'an2 tiao2'},qt('看时辰',qu('.sc')),qt('择日子',qu('.ze'))))),ye,
    el('div',{class:'duan2 sc'},bt('h2','十二时辰',{class:'shuh'}),shi),zeri(),el('p',{class:'heng xiao',text:T('宜忌照建除十二直粗分，通书各家所载不尽相同。择日只取黄道，报过生年的，避开冲本命的日子。大事还要看人看事，不单看日子。')})]};
const zeri=()=>{const out=el('ol',{class:'zelist','aria-live':'polite'}),f=w=>{zeW=w;const t=S.now().date,j=S.jdn(...t),o=[];for(let i=1;i<150&&o.length<8;i++){const d=S.unj(j+i),r=S.ri(...d);if(CI.jc[r.jc][0].split(' ').includes(w)&&r.huang&&!(mem.sheng&&r.chong===S.mod(mem.sheng-4,12)))o.push([d,r,i])}
    out.replaceChildren(...o.map(([d,r,i])=>{const q=WEN.ri1(d,r,i);return el('li',{},el('button',{type:'button',on:{click:()=>{liD=d;show();scrollTo(0,0)}}},el('b',{text:q.a}),el('span',{class:'xr',text:q.b}),el('span',{class:'zj'+(r.wk%6?'':' mo7'),text:q.w}),el('span',{class:'ji1',text:q.n}),el('small',{text:q.c})))}))};
  const box=el('div',{class:'duan2 ze'},bt('h2','择日',{class:'shuh'}),el('fieldset',{class:'ba'},el('legend',{text:T('要办哪一件')}),CI.ze.map((t,i)=>el('label',{},el('input',{type:'radio',name:'ze',id:'ze-'+i,value:t,checked:t===zeW,on:{change:()=>f(t)}}),el('span',{text:WEN.ze[i]})))),out);if(zeW)f(zeW);return box};

/* ───── 罗盘 ───── */
const pan=()=>{++live;const t=S.now(),yy=t.yy;let y=mem.sheng||1990,nan=mem.nan??true,deg=mem.xiang??180;where={k:'pan',get:()=>({y,nan,deg})};
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','-300 -300 600 600');svg.setAttribute('role','slider');svg.setAttribute('tabindex','0');svg.setAttribute('aria-label',F(T('罗盘，左右键转动')));svg.setAttribute('aria-valuemin','0');svg.setAttribute('aria-valuemax','359');
  const P=(r,a)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)],tx=(s,r,a,f,c='')=>{const[x,q]=P(r,a);return`<text transform="translate(${x.toFixed(1)} ${q.toFixed(1)}) rotate(${a})" font-size="${f}" dy="${f*.36}" class="${c}">${s}</text>`};
  const draw=()=>{const m=S.ming(y,nan),yo=S.younian(m.g);let h='<rect x="-296" y="-296" width="592" height="592" class="zuo1"/><g id="zhuan">';for(const r of[282,226,172,112,58])h+=`<circle r="${r}" class="q"/>`;
    for(let i=0;i<24;i++){const a=i*15,[u,v]=P(282,a-7.5),[p,k]=P(226,a-7.5);h+=`<path class="x" d="M${u} ${v}L${p} ${k}"/>`+tx(S.SHAN[i],253,a-15,30,i%3===1?'zs':'')}
    S.SG.forEach((g,i)=>{const a=i*45,j=CI.you[yo[g]][1].includes('吉');const[u,v]=P(282,a-22.5),[p,k]=P(112,a-22.5);const[n1,z1]=WEN.pan.star(yo[g]),[n2,z2]=WEN.pan.fang(g);h+=`<path class="x2" d="M${u} ${v}L${p} ${k}"/>`+tx(n1,199,a,z1,'xing'+(j?' ji':''))+tx(n2,142,a,z2,'fw');const b=S.BA[g];for(let l=0;l<3;l++){const r=70+l*11;const w=15;h+=`<g transform="rotate(${a})">${b>>l&1?`<path class="g" d="M${-w} ${-r}h${2*w}"/>`:`<path class="g" d="M${-w} ${-r}h${w*.78}M${w*.22} ${-r}h${w*.78}"/>`}</g>`}});
    for(let i=0;i<72;i++){const[u,v]=P(282,i*5),[p,k]=P(i%3?288:292,i*5);h+=`<path class="x" d="M${u} ${v}L${p} ${k}"/>`}
    h+='<circle r="50" class="chi"/><circle cx="-7" cy="-40" r="3" class="dian2"/><circle cx="7" cy="-40" r="3" class="dian2"/><path d="M0-40L4.500 0H-4.500Z" class="zhen2"/><path d="M0 45L6 0H-6Z" class="zhen"/><circle r="4.500" class="dd"/></g><path class="xian" d="M0-300V300M-300 0H300"/>';svg.innerHTML=F(h);turn();res(m,yo)};
  let shan0=-1,shant=0;const turn=()=>{const g=$('#zhuan',svg);if(g)g.setAttribute('transform',`rotate(${-deg})`);const x=S.shan(deg),z=S.shan(deg+180);if(x.i!==shan0){if(shan0>=0&&Date.now()-shant>45){xiangy('gen',{g:.4});shant=Date.now()}shan0=x.i}svg.setAttribute('aria-valuenow',Math.round(deg)%360);svg.setAttribute('aria-valuetext',F(WEN.zuoxiang(z,x)));xie(xiangt,WEN.zuoxiang(z,x));const m=S.ming(y,nan);xie(zhait,WEN.zhai1(z,'坎离震巽'.includes(z.g),m,S.younian(m.g)[x.g]))};
  const xiangt=el('b',{}),zhait=el('p',{'aria-live':'polite'}),mt=el('div',{class:'juan nei'});
  const res=(m,yo)=>{const by=Object.fromEntries(Object.entries(yo).map(([g,s])=>[s,g]));mt.replaceChildren(zhi('duan',el('p',{class:'wen',text:WEN.sheng(y)}),EN?el('h2',{},mo(m.g+'命'),el('span',{text:WEN.ge(m.g)})):el('h2',{text:WEN.ge(m.g)})),...['生气','延年','天医','伏位','绝命','五鬼','六煞','祸害'].map((s,i)=>zhi('fang'+(i<4?' ji':''),el('h3',{text:WEN.fangt(by[s],s)}),el('p',{text:WEN.you[s][2]}))))};
  let dr=null;const ang=e=>{const b=svg.getBoundingClientRect();return Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))*180/Math.PI};
  svg.addEventListener('pointerdown',e=>{dr=[ang(e),deg];try{svg.setPointerCapture(e.pointerId)}catch(x){}});svg.addEventListener('pointermove',e=>{if(!dr)return;deg=S.mod(dr[1]-(ang(e)-dr[0]),360);turn()});for(const k of['pointerup','pointercancel'])svg.addEventListener(k,()=>{dr=null;mem.xiang=deg;save()});
  svg.addEventListener('keydown',e=>{const k={ArrowLeft:-3,ArrowRight:3}[e.key];if(k){e.preventDefault();deg=S.mod(deg+k,360);mem.xiang=deg;save();turn()}});
  const sel=el('select',{id:'sheng','aria-label':T('生年'),on:{change:e=>{y=+e.target.value;mem.sheng=y;save();draw()}}},Array.from({length:yy-1919},(_,i)=>{const k=yy-i;return el('option',{value:k,selected:k===y,text:WEN.nian1(k)})}));
  const xb=el('fieldset',{class:'ba er2'},el('legend',{text:T('男女')}),[['男',true],['女',false]].map(([t,v],i)=>el('label',{},el('input',{type:'radio',name:'nn',id:'nn-'+i,checked:nan===v,on:{change:()=>{nan=v;mem.nan=v;save();draw()}}}),el('span',{text:T(t)}))));
  const fx=S.feixing(yy),wu=Object.keys(fx).find(k=>fx[k]===5),ts=['坎','艮','艮','震','巽','巽','离','坤','坤','兑','乾','乾'][S.mod(yy-4,12)],G9=['巽','离','坤','震','中','兑','艮','坎','乾'];
  const nine=el('div',{class:'jiu'},G9.map(g=>el('div',{class:fx[g]===5?'wu5':fx[g]===9||fx[g]===1||fx[g]===8||fx[g]===6||fx[g]===4?'ji':''},el('b',{text:WEN.xingm(fx[g])}),el('small',{text:WEN.gong(g)}),el('p',{text:WEN.xing[fx[g]][1]}))));
  draw();return[tou('罗盘','站在家里，脸朝大门外。转动盘面，把门所朝的方位转到正上头。','盘上方位，每人不同，先报生年。立春以前生的，算上一年。'),
    el('div',{class:'panmian'},svg,el('p',{class:'zx'},xiangt)),el('div',{class:'bao'},el('label',{class:'xl'},el('span',{text:T('生年')}),sel),xb,zhi('zh',zhait)),mt,
    el('div',{class:'duan2'},EN?el('h2',{class:'shuh'},mo('流年'),el('span',{text:WEN.liunian(yy)})):el('h2',{class:'shuh',text:WEN.liunian(yy)}),el('div',{class:'liunian'},nine,zhi('',el('p',{text:WEN.liushuo(fx['中'],wu,ts)}),el('p',{class:'xiao',text:WEN.yun(yy)})))),
    el('div',{class:'duan2'},bt('h2','看宅',{class:'shuh'}),el('div',{class:'juan nei'},WEN.zhai.map(([a,b],i)=>zhi('zhai',EN?el('h3',{},mo(CI.zhai[i][0]),el('span',{text:a})):el('h3',{text:a}),el('p',{text:b}))),zhi('zhu',el('p',{text:T('罗盘再准，准不过一家人的脸色。先积德，后看地。')})))),
    zhi('xiao',el('p',{text:T('《葬书》：气乘风则散，界水则止。古人聚之使不散，行之使有止，故谓之风水。')}),el('p',{text:T('《宅经》：宅以形势为身体，以泉水为血脉，以土地为皮肉，以草木为毛发，以舍屋为衣服，以门户为冠带。')}))]};

/* ───── 下山 ───── */
const shan=()=>{++live;const w=innerWidth,h=innerHeight,c=cv(w,h,c=>HUA.xia(c,w,h,{night:hei()}));return el('div',{class:'xiashan'},c,el('div',{class:'xsz'},zhi('duan',bt('h1','善为易者不占'),el('p',{class:'wen',text:T('荀子　大略')})),zhi('zhu',el('p',{text:T('卦看得多了，心里自会有卦。到那一天，就不必再上山来。')})),zhi('',el('p',{text:T('师父留的话，就这一句。你慢走，山路滑。')})),
  el('div',{class:'ju heng xiao'},el('p',{text:T('此处所据：《周易》经传，朱子《易学启蒙》定读法，《梅花易数》起数，焦延寿《易林》，《协纪辨方书》，《葬书》《宅经》。画、批与白话，皆新作。')}),el('p',{text:T('卦供你静一静，想一想，不可据以定医药、断官司、投钱财。')}))))};

/* ───── 送行 ───── 写完主意，童子送到院门口，像立规矩那样单独一页。话随那句主意变：害人的、赌钱的劝一句，病、官司、钱，先叫人去问、去算 */
const songci=(r,z)=>{const q=(r.q||'')+' '+z;
  return RE.hai.test(z)?['这个主意，先放一放。','心里有气，先去山下走一圈。']:RE.du.test(z)?['这个主意，先放一放。','手痒的时候，去劈柴。']:RE.you.test(z)&&z.length<(EN?44:15)?['还没有主意，也不要紧。','山路还长，路上慢慢想。']:RE.fang.test(z)?['先放一放，也好。','山路还长，路上慢慢想。']:
    RE.yi.test(q)?['既有了主意，先去问大夫。','病上的事，听大夫的。早些下山，别耽搁。']:RE.song.test(q)?['既有了主意，先找人问问。','官司上的事，听懂律的人说了再办。']:RE.cai.test(q)?['既有了主意，账再算一遍。','钱上的事，隔一夜再办，也不迟。']:['既有了主意，就去办吧。',hei()?'天黑了，山路不好走。这盏灯，你提着。':'山路还长，天黑前能到家。']};
const song=()=>{const r=mem.xia.find(q=>q.id===(ss('song')||ss('cur')));if(!r||!r.zhu){location.replace('#an');return[]}const z=r.zhu.s.replace(/’/g,"'");++live;if(RE.wei.test(z)||lei1(r,z)){main.className='v-an';return kanj(RE.wei.test(z)?'care':'zhu')}where={k:'song'};const[a,b]=songci(r,z),kan1=el('button',{class:'xz',type:'button',on:{click:()=>open(r)}},el('span',{text:T('再看一眼')})),duan=t=>EN?T(t):F(t).match(/[^，。]+[，。]/g).map(x=>el('span',{class:'nb'},raw(x))),W=document.documentElement.clientWidth,di1=innerHeight<520&&W>innerHeight*1.05,w=di1?Math.min(560,W*.56):narrow()?W:Math.min(1360,W-(W<1000?40:90)),h=di1?Math.min(200,innerHeight*.5):narrow()?Math.min(300,innerHeight*(innerHeight<620?.30:.34),W*.74):Math.min(400,innerHeight*(EN?.42:.40),w*.27);
  return[el('div',{class:'songx'},zhi('song1',el('h1',{},duan(a)),el('p',{},duan(b))),el('div',{class:'song2'},cv(w,h,c=>HUA.song(c,w,h,{night:hei()}))),el('div',{class:'an2'},qt('下山','#shan','zhu'),kan1))]};

/* ───── 松下小坐 ───── 不问也好。字慢慢退去，画慢慢展开，童子说一句就走开。没有打卡，没有时辰，风、雨、泉由人自己开 */
let zp=null,zuo=null;const quzuo=()=>zp??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=YU.gen+'zuo.js'+YU.v;s.onload=()=>ok();s.onerror=()=>{zp=null;s.remove();no(Error('zuo.js'))};document.head.append(s)});
const kaizuo=async()=>{if(zuo)return;const me=zuo={},tw=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,60):ms));window.YIN?.zuo(1);
  try{await Promise.all([quzuo(),tw(1000)])}catch(e){if(zuo===me){zuo=null;go('men')}return}if(zuo!==me)return;
  const ren=el('p',{class:'zshuo','aria-live':'polite'}),an3=['风','雨','泉'].map((t,i)=>{const k=['feng','yu','quan'][i],b=el('button',{type:'button','aria-pressed':'false','aria-label':T('听'+t),on:{click:()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));me.h.ting(k,on);window.YIN?YIN.ting(k,on):quyin().then(()=>{if(zuo===me)YIN.ting(k,on)})}}},EN?el('span',{text:T(t)}):el('span',{class:'mo',text:t}));return b}),
    box=el('section',{id:'zuo',tabindex:'-1','aria-label':T('松下小坐')},ren,el('div',{class:'zt'},!yt.hidden&&el('div',{class:'zt1',role:'group','aria-label':T('听')},el('i',{class:'zl','aria-hidden':'true',text:T('听')}),an3),el('a',{class:'qi',href:'#men'},el('span',{text:T('起身')}))));
  document.body.append(box);const h=me.h=ZUO.kai(box,{night:()=>hei(),yue:()=>S.now().lu.d,calm,zhen:()=>window.YIN?YIN.zhen():0});me.box=box;box.focus({preventScroll:true});
  /* 一会儿不动，字就淡下去；动一动，又看得见 */
  let ji=0,shui=0;const xing=()=>{box.classList.remove('zjing');clearTimeout(ji);ji=setTimeout(()=>box.classList.add('zjing'),6500);liang()};for(const k of['pointermove','pointerdown','keydown','focusin'])box.addEventListener(k,xing,{passive:true});me.xie=()=>{clearTimeout(ji);clearTimeout(shui);mie()};
  /* 看着画的时候，别让手机自己黑屏；半个钟头没动过，多半睡着了，由它黑去 */
  const mie=()=>{try{me.deng?.release?.()}catch(e){}me.deng=null},liang=async()=>{clearTimeout(shui);shui=setTimeout(mie,18e5);if(zuo!==me||document.hidden||me.deng&&!me.deng.released||me.deng===0||!navigator.wakeLock||document.featurePolicy?.allowsFeature?.('screen-wake-lock')===false)return;me.deng=0;try{const d=await navigator.wakeLock.request('screen');if(zuo===me)me.deng=d;else d.release()}catch(e){}};liang();me.liang=liang;document.addEventListener('visibilitychange',liang);
  const tz=h.zou();await h.zhan();if(zuo!==me)return;h.dong();box.classList.add('kai');xing();await tw(500);if(zuo!==me)return;
  ren.replaceChildren(...(EN?T('不问也好。你坐着，我去添水。').match(/[^.]+\./g).map(t=>el('span',{text:t.trim()+' '})):['不问也好。','你坐着，','我去添水。'].map(t=>el('span',{text:t}))));ren.classList.add('lai');await new Promise(r=>setTimeout(r,EN?8200:7200));if(zuo!==me)return;ren.classList.remove('lai');await tw(1500);if(zuo===me)tz?.qu()};
const guanzuo=()=>{const me=zuo;if(!me)return;zuo=null;me.xie?.();me.h?.guan();document.removeEventListener('visibilitychange',me.liang);if(window.YIN){YIN.zuo(0);if(!qile||!youyin())YIN.xie()}const b=me.box;if(!b)return;if(b.contains(document.activeElement))$('.sb',gate)?.focus({preventScroll:true});if(calm)return b.remove();b.inert=true;b.animate([{opacity:1},{opacity:0}],{duration:1300,easing:'ease-in-out',fill:'forwards'}).finished.then(()=>b.remove()).catch(()=>b.remove())};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&zuo&&!dlg.open)go('men')});

/* ───── 去处 ───── */
const gz=a=>/^[6-9]{6}$/.test(a||'')?[...a].map(Number):null;
const VIEW={an:()=>an(),song,shi,qian,mei,zhi:a=>zhiv(a&&/^[0-5]{3}$/.test(a)?[...a].map(Number):null),g:a=>gz(a)?guav(gz(a),zhao(r=>r&&r.v&&r.v.join('')===a)):an(),s:(a,b)=>gz(a)?guav(gz(a),{m:/^[0-7]$/.test(b||'')?+b:-1,pang:1}):an(),ce:a=>ce(+a||0),xia,li,pan,shan};
const go=h=>{if(location.hash==='#'+h)show();else location.hash=h};
/* 头一回进门：六枚签底下各垂一句注，过一会儿自己收起，碰一碰也收起，往后不再出来 */
let renz=0;const yaoyi=()=>{if(!mem.jj&&!calm)jj.classList.add('yao2')};
const ren=()=>{if(mem.ren||renz)return;renz=1;const q=$('#qian'),t0=Date.now(),K=['pointerdown','keydown','wheel','touchmove'],off=e=>{if(Date.now()-t0<900)return;clearTimeout(h);setTimeout(()=>q.classList.remove('ren'),e&&e.type==='pointerdown'?380:0);for(const k of K)removeEventListener(k,off,true);mem.ren=1;save();yaoyi()},h=setTimeout(off,narrow()?6000:8000);q.classList.add('ren');for(const k of K)addEventListener(k,off,{passive:true,capture:true})};
const enter=()=>{if(!calm)main.animate([{transform:'translateX(-26px)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.7,.3,1)'})};
let yi=0;                                                                                // 头一回进门不抢焦点
const show=keep=>{cang();if(dlg.open)dlg.close();const[k,a,a2]=(location.hash.slice(1)||'men').split('-'),f=VIEW[k],y=scrollY;dong=0;if(k!=='an')ting=0;where={k:f?k:'men'};jj.classList.remove('shou');document.documentElement.dataset.v=document.body.dataset.v=f?(k==='s'?'g':k):'men';document.body.classList.toggle('zuoz',k==='zuo');for(const n of document.querySelectorAll('#qian a')){const on=n.hash==='#'+({shi:'an',qian:'an',mei:'an',zhi:'an',g:'an',s:'an',song:'an'}[k]||k);on?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current')}
  if(!f){++live;liD=null;main.hidden=true;gate.hidden=false;main.replaceChildren();menhua();paintGate();scrollTo(0,0);di();k==='zuo'?kaizuo():guanzuo();return}
  guanzuo();
  if(!jin){jin=1;if(mem.ren)yaoyi();if(document.readyState==='complete')beizi()}
  ren();
  gate.hidden=true;main.hidden=false;di();main.className='v-'+(k==='s'?'g':k);main.replaceChildren(...[f(a,a2)].flat().filter(Boolean));if(keep===1)scrollTo(0,y);else{scrollTo(0,0);enter();if(yi)main.focus({preventScroll:true})}yi=1};
/* ───── 语言：换一张表，重铺一遍；所问的事、看到哪里都留着 ───── */
const QIAN={an:'案前',pan:'罗盘',li:'历书',ce:'易册',xia:'卦箧',shan:'下山'},MEN=gate.innerHTML;
const mian=()=>{const h=$('#hui'),q=$('#qian');for(const a of q.querySelectorAll('a')){const t=QIAN[a.hash.slice(1)];a.replaceChildren(...(EN?[mo(t),el('span',{text:WEN.qian[a.hash.slice(1)]})]:[raw(F(t))]),el('small',{class:'renj',text:WEN.renj[a.hash.slice(1)]}))}
  q.setAttribute('aria-label',F(T('去处')));for(const[b,t]of[[jj,'讲解'],[yu,'语言']])b.firstElementChild.replaceChildren(...(EN?[mo(t),el('span',{text:T(t)})]:[raw(F(t))]));yinbiao();yu.setAttribute('aria-label',YU.l==='ying'?'Language':F('语言')+' Language');h.replaceChildren(raw(F('松下问卦')));if(EN)h.setAttribute('aria-label',T('松下问卦'));else h.removeAttribute('aria-label');document.title=EN?T('松下问卦')+': an I Ching reading':F('松下问卦');
  gate.innerHTML=EN?WEN.men(F):F(MEN);menS='';menhua();for(const b of yx.children)b.setAttribute('aria-checked',String(b.dataset.l===YU.l))};
/* 公开那一份：三种语言各有网址。挑了哪种，网址就写哪种，往回翻也不乱 */
let ji=document.documentElement.dataset.gong===undefined?'':location.href.split('#')[0];
const zheng=()=>{if(ji&&location.href.split('#')[0]!==ji)try{history.replaceState(null,'',ji+location.hash)}catch(e){}};
const huan=async(l,first)=>{try{await YU.load(l)}catch(e){if(first)l='jian';else return false}
  YU.mark(l);EN=l==='ying';YU.f=l==='fan'?FAN:s=>s;if(EN&&!window.YING)window.YING=YINGZ({S,CI,HAN});WEN=EN?YING:HAN;J=EN?JINGY:JING;mian();document.documentElement.dataset.hao=1;
  if(!first){mem.yu=l;save();if(ji){ji=YU.gen+YU.LU[l];zheng()}beizi();const t=$('#suowen');if(t)ask.q=t.value;show(1)}return true};
const yk=on=>{yx.hidden=!on;yu.setAttribute('aria-expanded',String(on));if(on){cang();const r=yu.getBoundingClientRect();yx.style.left=Math.max(8,Math.min(document.documentElement.clientWidth-yx.offsetWidth-8,r.left+r.width/2-yx.offsetWidth/2))+'px';yx.querySelector('[aria-checked=true]').focus({preventScroll:true})}};
yu.addEventListener('click',()=>yk(yx.hidden));
yx.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;yk(false);yu.focus({preventScroll:true});if(b.dataset.l!==YU.l)huan(b.dataset.l)});
yx.addEventListener('keydown',e=>{const a=[...yx.children],i=a.indexOf(document.activeElement),d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();a[(i+d+a.length)%a.length].focus()}else if(e.key==='Escape'||e.key==='Tab'){yk(false);if(e.key==='Escape')yu.focus()}});
document.addEventListener('pointerdown',e=>{if(!yx.hidden&&!yx.contains(e.target)&&!yu.contains(e.target))yk(false)});
const start=async d=>{if(d&&d.ask)ask={...ask,...d.ask};if(d&&d.ting)ting=1;await huan(YU.l,1);
  const w=document.createElement('canvas');w.width=w.height=192;{const q=w.getContext('2d'),r=INK.RNG(5);for(let i=0;i<192;i+=2){q.fillStyle=`rgba(70,48,18,${.03+r()*.045})`;q.fillRect(0,i,192,1);q.fillStyle=`rgba(255,240,205,${.02+r()*.04})`;q.fillRect(i,0,1,192)}for(let i=0;i<600;i++){q.fillStyle=`rgba(60,40,15,${r()*.08})`;q.fillRect(r()*192,r()*192,1+r()*5,.7)}}document.documentElement.style.setProperty('--juan',`url(${w.toDataURL()})`);
  document.fonts?.ready.then(()=>{if(!gate.hidden&&menS)paintGate()});addEventListener('popstate',zheng);addEventListener('hashchange',()=>{if(mute){mute=0;return}show()});let tm=0,ow=innerWidth,oh=innerHeight;addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(()=>{const v=document.body.dataset.v;if(!gate.hidden)paintGate();else if(Math.abs(innerWidth-ow)>60&&!/^(shi|qian|mei|zhi)$/.test(v)||v==='song'&&where.k==='song'&&Math.abs(innerHeight-oh)>90)show(1);ow=innerWidth;oh=innerHeight},180)});       // 送行那一页还看高矮：写完字，手机的键盘收下去，画要重铺一遍
  if(!location.hash||location.hash==='#men')show();else ziti().then(()=>show());setInterval(()=>{if(!document.hidden)daoke();if(!gate.hidden)paintGate()},30000);const w2=()=>(window.requestIdleCallback||setTimeout)(()=>{quyin();quzuo().catch(()=>{});beizi()},{timeout:3000});document.readyState==='complete'?w2():addEventListener('load',w2)};
start({});
}
