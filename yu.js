/* 语言：简、繁、英。先认看客的浏览器；看客自己挑过，以他挑的为准 */
const YU={l:'jian',L:['jian','fan','ying'],
  HL:{jian:'zh-Hans',fan:'zh-Hant',ying:'en'},
  FILE:{jian:[],fan:['fan.js'],ying:['jingy.js','ying.js','jiangy.js']},p:{},
  f:s=>s,                                                                                 // 简体出字；繁体时由 fan.js 换成转写
  ren(ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']){
    for(const x of ls){const s=String(x).toLowerCase();if(/^(zh|yue)\b/.test(s))return/hans/.test(s)?'jian':/hant|-(tw|hk|mo)\b|^yue/.test(s)?'fan':'jian';if(/^en\b/.test(s))return'ying'}return'ying'},
  load(l){return Promise.all(YU.FILE[l].map(f=>YU.p[f]||(YU.p[f]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.async=false;s.onload=ok;s.onerror=()=>{delete YU.p[f];s.remove();no(Error(f))};document.head.append(s)}))))},
  mark(l){YU.l=l;const h=document.documentElement;h.lang=YU.HL[l];h.dataset.yu=l}};
{let m=null;try{m=JSON.parse(localStorage.getItem('songxia-wengua')||'{}').yu}catch(e){}
  YU.mark(YU.L.includes(m)?m:YU.ren());for(const f of({jian:['mashan','wenkai'],fan:['yuji','wenkai','wenkaif'],ying:['mashan','fondamento','alegreya']})[YU.l]){const k=document.createElement('link');Object.assign(k,{rel:'preload',as:'font',type:'font/woff2',crossOrigin:'',href:`fonts/${f}.woff2`});document.head.append(k)}
  if(YU.l!=='jian'){YU.load(YU.l).catch(()=>{});setTimeout(()=>{document.documentElement.dataset.hao=1},6000)}}
