/* 语言：简、繁、英。网址里写明了的，照网址；看客自己挑过的，照他挑的；都没有，认他的浏览器 */
const YU={l:'jian',L:['jian','fan','ying'],
  HL:{jian:'zh-Hans',fan:'zh-Hant',ying:'en'},LU:{jian:'zh/',fan:'zh-hant/',ying:'en/'},  // LU：公开那一份里，三种语言各有一个网址
  FILE:{jian:[],fan:['fan.js'],ying:['jingy.js','ying.js','jiangy.js']},p:{},
  ZI:{jian:['mashan-0','zhimang','wenkai-0'],fan:['yuji-0','wenkai-0','wenkaif-0'],ying:['mashan-0','fondamento','alegreya','alegreyai']},                // 门前先要的几份字
  gen:'',v:'',zv:{"alegreya":"?v=177d2f7c","alegreyai":"?v=65272f44","fondamento":"?v=fb7c33a9","mashan-0":"?v=ff8b2606","wenkai-0":"?v=f43ebee6","wenkaif-0":"?v=4f95ffac","yuji-0":"?v=b88d239b","zhimang":"?v=e4035276"},                                                                       // gen：文件都从这里取，网页在哪一层都一样
  f:s=>s,                                                                                 // 简体出字；繁体时由 fan.js 换成转写
  ren(ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']){
    for(const x of ls){const s=String(x).toLowerCase();if(/^(zh|yue)\b/.test(s))return/hans/.test(s)?'jian':/hant|-(tw|hk|mo)\b|^yue/.test(s)?'fan':'jian';if(/^en\b/.test(s))return'ying'}return'ying'},
  load(l){return Promise.all(YU.FILE[l].map(f=>YU.p[f]||(YU.p[f]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=YU.gen+f+YU.v;s.async=false;s.onload=ok;s.onerror=()=>{delete YU.p[f];s.remove();no(Error(f))};document.head.append(s)}))))},
  mark(l){YU.l=l;const h=document.documentElement;h.lang=YU.HL[l];h.dataset.yu=l}};
try{const u=new URL(document.currentScript.src);YU.gen=new URL('.',u).href;YU.v=u.search}catch(e){}
{let m=null;const z=document.documentElement.dataset.lian;try{m=JSON.parse(localStorage.getItem('songxia-wengua')||'{}').yu}catch(e){}
  YU.mark(YU.L.includes(z)?z:YU.L.includes(m)?m:YU.ren());for(const f of YU.ZI[YU.l]){const k=document.createElement('link');Object.assign(k,{rel:'preload',as:'font',type:'font/woff2',crossOrigin:'',href:`${YU.gen}fonts/${f}.woff2${YU.zv[f]||''}`});document.head.append(k)}
  /* 余下的字记在 zi.css 里，不拦着门开 */
  YU.zi=new Promise(ok=>{const k=document.createElement('link');k.rel='stylesheet';k.media='print';k.href=YU.gen+'zi.css'+YU.v;k.onload=k.onerror=()=>{k.media='all';YU.zik=1;ok()};document.addEventListener('DOMContentLoaded',()=>document.head.append(k))});        // 排在 style.css 后头，字的先后才对
  if(YU.l!=='jian'){YU.load(YU.l).catch(()=>{});setTimeout(()=>{document.documentElement.dataset.hao=1},6000)}}
