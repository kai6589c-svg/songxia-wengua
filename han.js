/* 中文的句子。名目从 SUAN 里取，词从 CI 里取；英文同名的一份在 ying.js */
const HAN=(()=>{
const S=SUAN,D=S.D,han=S.han,F=g=>S.FANG[g];
const LAO={9:'老阳。阳到了头，要变。',8:'少阴，不动。',7:'少阳，不动。',6:'老阴。阴到了头，要变。'},YN=['初','二','三','四','五','上'];
const ZI=['三枚都是字','一背二字','一字二背','三枚都是背'],DAN={6:'交',7:'单',8:'拆',9:'重'};
const xiang=n=>JING[n-1].d.split('，')[0];
const o={...CI,
  /* 名目 */
  ming:n=>S.MING[n-1],quan:b=>S.quan(b),figc:b=>S.quan(b),zhiq:b=>'之 '+S.quan(b),yao:(b,i)=>i===6?(b?'用九':'用六'):S.yaoName(b,i),xiang,LR:S.LR,
  /* 门前 */
  shike:t=>[`${t.ygz}年　${t.mgz}月`,`${t.dgz}日　${t.hgz}时`,`${t.lu.name}　${t.shi}`],
  /* 起卦 */
  yide:n=>'已得'+D[n]+'爻',
  bian:(e,hai)=>`左手余${D[e.a]}，右手余${D[e.b]}，连指间夹的一根，去掉${han(e.qu)}根。还剩${han(e.yu)}根。${hai?'合拢，再分。':''}`,
  sanbian:(yu,v,l)=>`三变成一爻。余${han(yu)}根，四四数去，得${D[v]}。${LAO[v]}${l<6?`再把四十九根合起来，分第${D[l+1]}爻。`:'六爻已足。'}`,
  zhi1:(bei,v,l)=>`${ZI[bei]}，记作“${DAN[v]}”。${LAO[v]}${l<6?`这是${YN[l-1]}爻。再摇，掷第${D[l+1]}回。`:'六爻已足。'}`,
  /* 梅枝：m 记着从哪里取的数，句子由它写出来 */
  meil:m=>{const Z=S.ZHI,X=n=>S.XT[S.mod(n-1,8)],hn=m.hz+1;
    if(m.k==='ke'){const a=m.yz+1+m.m+m.d,c=a+hn;return[`${Z[m.yz]}年数${han(m.yz+1)}，${(m.run?'闰':'')+S.yueming[m.m]}月数${han(m.m)}，${S.riming(m.d)}数${han(m.d)}，合作${han(a)}。以八除之，${S.yu(a,8)}，在上为${X(a)}。`,`加${Z[m.hz]}时数${han(hn)}，合作${han(c)}。以八除之，${S.yu(c,8)}，在下为${X(c)}。`,`再以六除，${S.yu(c,6)}，定动爻。`]}
    if(m.k==='shu'){const z=m.x+m.y+hn;return[`头一个数${han(m.x)}，以八除之，${S.yu(m.x,8)}，在上为${X(m.x)}。`,`第二个数${han(m.y)}，以八除之，${S.yu(m.y,8)}，在下为${X(m.y)}。`,`两数相加，再加${Z[m.hz]}时数${han(hn)}，合作${han(z)}。以六除之，${S.yu(z,6)}，定动爻。`]}
    const u=m.n>>1,l=m.n-u,z=m.n+hn;return[`你写了${han(m.n)}个${m.w?'词':'字'}，分作两半。上半${han(u)}${m.w?'词':'字'}，为${X(u)}；下半${han(l)}${m.w?'词':'字'}，为${X(l)}。${m.n%2?(m.w?'词':'字')+'数不匀，少的在上，像天；多的在下，像地。':''}`,`总数加${Z[m.hz]}时数${han(hn)}，合作${han(z)}。以六除之，${S.yu(z,6)}，定动爻。`]},
  meic:(b,i)=>`上${S.BN[S.up(b)]}下${S.BN[S.lo(b)]}，动在${S.yaoName(b,i)}。`,
  /* 掐指 */
  liuren:(t,x)=>[`从大安起正月，顺着数到${t.lu.yn}，落在${S.LR[x[0]]}。`,`就从${S.LR[x[0]]}起初一，数到${t.lu.rn}，落在${S.LR[x[1]]}。`,`再从${S.LR[x[1]]}起子时，数到${S.ZHI[t.hz]}时，落在${S.LR[x[2]]}。`],
  lrshi:(m,x)=>`${CI.shi[m]}：${x}。`,jue:x=>`诀曰：${x}。`,kewen:r=>r.k+'所问。',
  /* 得卦 */
  zhou:n=>`立轴一幅：${xiang(n)}，${S.MING[n-1]}卦`,
  suowen:'所问：',wenti:r=>[r.q&&['所问：',document.createTextNode(r.q),r.m>=0?'　　':''],r.m>=0&&CI.shi[r.m]],
  yaot:(n,b,i)=>`《${S.MING[n-1]}》${i<0?'卦辞':o.yao(b,i)}`,dong:s=>s+'　动',
  lin:(a,b)=>`《易林》${S.MING[a-1]}之${S.MING[b-1]}`,bianzuo:n=>`变作《${S.MING[n-1]}》`,houtou:'事走到后头，是这个样子：',
  tiyong:x=>`${x.ti}为体，属${x.t}；${x.yong}为用，属${x.y}。${CI.ti[x.r]}`,hugua:n=>`中间藏着互卦《${S.MING[n-1]}》：`,
  laili:r=>r.k&&r.k+(r.by==='shi'?'，蓍草所得。':r.by==='qian'?'，铜钱所得。':'，梅枝所得。'),
  songlai:r=>'旁人起的一卦，送来给你看。'+(r.m>=0?`问的是${CI.shi[r.m]}。`:''),
  /* 拓片：题在画旁的字，存下来的名字，分享时说的话 */
  tap:(n,b,r)=>({xiao:[`第${han(n)}卦　${S.quan(b)}`,r.m>=0?`占${CI.shi[r.m]}`:'']}),taname:n=>`松下问卦 ${S.MING[n-1]}`,fenx:(n,d)=>`《${S.MING[n-1]}》：${d}`,
  /* 验辞 */
  jiri:(t,k)=>{const d=new Date(t),l=S.lunar(d.getFullYear(),d.getMonth()+1,d.getDate());return l?`${S.gz(l.y-4)}年${l.name}${k==='zhu'?'记下':'补记'}。`:''},
  /* 易册、卦箧 */
  di:(n,b)=>`第${han(n)}卦　${S.quan(b)}`,
  qianm:r=>r.v?S.MING[S.NUM[S.ben(r.v)]-1]+(S.zhi(r.v)!==S.ben(r.v)?'之'+S.MING[S.NUM[S.zhi(r.v)]-1]:''):S.LR[r.r[2]],wenshi:m=>'问'+CI.shi[m],qiank:r=>r.k+(r.v?'':'，掐指'),
  /* 历书 */
  yeli:(r,t,T)=>({gan:[r.ygz+'年',r.mgz+'月',r.dgz+'日'],yue:r.lu.yn,ri:r.lu.rn,gong:[`公历${S.nian(T[0])}年`,`${han(T[1])}月${han(T[2])}日　周${'日一二三四五六'[r.wk]}`],
    jie:r.jie?`今日${r.jie[0]}，${S.ZHI[Math.floor((Math.floor(r.jie[1]/60)+1)/2)%12]}时交节`:`${r.qiName}后第${han(S.zhu(...T,12).qiDay)}日`,hou:'物候　'+r.hou,qu:r.next&&`去${r.next[0]}${han(r.next[1])}日`,
    yi:CI.jc[r.jc][0].replace(/ /g,'　'),ji:CI.jc[r.jc][1].replace(/ /g,'　'),
    xia:[[`${S.JC[r.jc]}日　${r.shen}${r.huang?'黄道':'黑道'}`,CI.jc[r.jc][2]],[`值宿${S.XIU[r.xiu]}${'木金土日月火水'[r.xiu%7]}${S.QIN[r.xiu]}`,'纳音'+r.nayin,`冲${S.SHU[r.chong]}　煞${r.sha}`],['喜神'+F(r.xi),'财神'+F(r.cai)],['彭祖百忌',...r.pz]],
    note:r.b===0?'今日逢子。彭祖说子不问卜，师父规矩松些，真有急事，仍可一问。':r.b===7?'彭祖说未日不服药，那是古话。该吃的药，照吃。':''}),
  chen:i=>[S.ZHI[i],S.SHI[i],`${(i*2+23)%24}–${(i*2+1)%24}`],shen:s=>s,
  ri1:(d,r,n)=>({a:r.lu.name,b:`${d[0]}年${d[1]}月${d[2]}日`,w:'周'+'日一二三四五六'[r.wk],n:n===1?'明天':n===2?'后天':n+'天后',c:`${r.dgz}日　${S.JC[r.jc]}日　${r.shen}`}),
  /* 罗盘 */
  pan:{star:s=>[s,34],fang:g=>[g+F(g).replace('正',''),26]},
  zuoxiang:(z,x)=>`坐${z.n}向${x.n}`,
  zhai1:(z,d,m,yo)=>`${z.g}宅，属${d?'东':'西'}四宅。你是${m.dong?'东':'西'}四命，${d===m.dong?'宅与命相配。':'宅与命不同路，把床和书案挪到吉方，一样住得安稳。'}大门落在${yo}方。`,
  sheng:y=>`${S.gz(y-4)}年生　属${S.SHU[S.mod(y-4,12)]}`,ge:g=>g+'命',fangt:(g,s)=>`${F(g)}　${s}`,nian1:k=>`${S.nian(k)}　${S.gz(k-4)}　${S.SHU[S.mod(k-4,12)]}`,
  liunian:yy=>`${S.gz(yy-4)}流年`,gong:g=>g==='中'?'中宫':F(g),xingm:q=>CI.xing[q][0].slice(0,2),
  liushuo:(z,wu,ts)=>`今年${o.xingm(z)}入中宫。${wu==='中'?'五黄居中，屋子正当中少敲打。':`五黄落在${F(wu)}`}${wu!=='中'?(ts===wu?'，太岁也在这一方，两样凑到一处。动土拆墙，避开它。':`，太岁在${F(ts)}。动土拆墙，避开这两方。`):`太岁在${F(ts)}，动土避开。`}`,
  yun:yy=>yy>=2024&&yy<2044?'如今是下元九运，甲辰年起，癸亥年止，离火当令。九宫照古图，上为南。':'九宫照古图，上为南。'};
return o})();
