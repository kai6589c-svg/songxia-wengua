/* 算：干支历法、起卦诸法、八宅九星。LI 为历法底表，由 build 填入 */
const SUAN=(()=>{
const GAN=[...'甲乙丙丁戊己庚辛壬癸'],ZHI=[...'子丑寅卯辰巳午未申酉戌亥'],SHU=[...'鼠牛虎兔龙蛇马羊猴鸡狗猪'];
const SHI=['夜半','鸡鸣','平旦','日出','食时','隅中','日中','日昳','晡时','日入','黄昏','人定'];
const QI=['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'];
const HOU=['雁北乡','鹊始巢','雉雊','鸡始乳','征鸟厉疾','水泽腹坚','东风解冻','蛰虫始振','鱼陟负冰','獭祭鱼','候雁北','草木萌动','桃始华','仓庚鸣','鹰化为鸠','玄鸟至','雷乃发声','始电','桐始华','田鼠化为鴽','虹始见','萍始生','鸣鸠拂其羽','戴胜降于桑','蝼蝈鸣','蚯蚓出','王瓜生','苦菜秀','靡草死','麦秋至','螳螂生','鵙始鸣','反舌无声','鹿角解','蜩始鸣','半夏生','温风至','蟋蟀居壁','鹰始挚','腐草为萤','土润溽暑','大雨时行','凉风至','白露降','寒蝉鸣','鹰乃祭鸟','天地始肃','禾乃登','鸿雁来','玄鸟归','群鸟养羞','雷始收声','蛰虫坯户','水始涸','鸿雁来宾','雀入大水为蛤','菊有黄华','豺乃祭兽','草木黄落','蛰虫咸俯','水始冰','地始冻','雉入大水为蜃','虹藏不见','天气上升地气下降','闭塞而成冬','鹖鴠不鸣','虎始交','荔挺出','蚯蚓结','麋角解','水泉动'];
const mod=(a,n)=>((a%n)+n)%n, jdn=(y,m,d)=>Math.floor(Date.UTC(y,m-1,d)/864e5)+2440588;
const unj=j=>{const t=new Date((j-2440588)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()]};
const gz=i=>GAN[mod(i,10)]+ZHI[mod(i,12)];
/* 数目写作汉字 */
const D=[...'〇一二三四五六七八九'];
const han=n=>n<10?D[n]:n<20?'十'+(n%10?D[n%10]:''):n<100?D[n/10|0]+'十'+(n%10?D[n%10]:''):n<1000?D[n/100|0]+'百'+(n%100?(n%100<10?'零':n%100<20?'一':'')+han(n%100):''):[...String(n)].map(c=>D[c]).join('');
const nian=n=>[...String(n)].map(c=>D[c]).join('');
const riming=d=>d<=10?'初'+(d===10?'十':D[d]):d<20?'十'+D[d-10]:d===20?'二十':d<30?'廿'+D[d-20]:'三十';
const yueming=['','正','二','三','四','五','六','七','八','九','十','冬','腊'];
/* 节气：第 i 个（小寒为 0）交节，返回自该年元旦零时起的分钟（东八区） */
const qi=(y,i)=>{const k=((y-1900)*24+i)*3,v=c=>parseInt(LI.S[k+c],36);return LI.mean[i]+LI.lo+(v(0)*36+v(1))*36+v(2)};
const inR=y=>y>=1900&&y<=2100;
/* 农历 */
const lunar=(y,m,d)=>{let ly=y,j=jdn(y,m,d),s;const st=Y=>jdn(Y,1,1)+(LI.Y[Y-1900]&63);if(!inR(ly))return null;if(j<st(ly))ly--;if(!inR(ly))return null;s=j-st(ly);const v=LI.Y[ly-1900],leap=v>>6&15,b=v>>10;let i=0;for(;;i++){const n=29+(b>>i&1);if(s<n)break;s-=n}
  let mo=i+1,r=false;if(leap){if(mo===leap+1)r=true;if(mo>leap)mo--}return{y:ly,m:mo,run:r,d:s+1,da:29+(b>>i&1)===30,name:(r?'闰':'')+yueming[mo]+'月'+riming(s+1),yn:(r?'闰':'')+yueming[mo]+'月',rn:riming(s+1)}};
/* 四柱。t 为当地钟表时刻的年月日时分；交节以东八区时刻比较 */
const zhu=(y,m,d,h=12,mi=0,zone=480)=>{
  const zi=h>=23?1:0,j=jdn(y,m,d)+zi,dg=mod(j+49,60),hz=mod(Math.floor((h+1)/2),12),hg=mod((dg%5)*2+hz,10);
  const now=(jdn(y,m,d)-jdn(y,1,1))*1440+h*60+mi+(480-zone);                       // 换到东八区，自本年元旦起的分钟
  let yy=now>=qi(y,2)?y:y-1;let n=-1;for(let i=0;i<24;i+=2)if(now>=qi(y,i))n=i/2;       // n：0 小寒(丑) 1 立春(寅)…
  const mz=n<0?0:mod(n+1,12),yg=mod(yy-4,60),mg=mod((yg%5)*2+2+mod(mz-2,12),10);let q=-1;for(let i=0;i<24;i++)if(now>=qi(y,i))q=i;
  const qd=q<0?[y-1,23]:[y,q],start=q<0?qi(y-1,23)-((jdn(y,1,1)-jdn(y-1,1,1))*1440):qi(y,q),days=Math.floor(now/1440)-Math.floor(start/1440);
  return{y:yg,m:[mg,mz],d:dg,h:[hg,hz],yy,ygz:gz(yg),mgz:GAN[mg]+ZHI[mz],dgz:gz(dg),hgz:GAN[hg]+ZHI[hz],hz,mz,qi:mod(qd[1],24),qiName:QI[mod(qd[1],24)],qiDay:days,hou:HOU[mod(qd[1],24)*3+Math.min(2,Math.max(0,Math.floor(days/5)))],ji:jdn(y,m,d)+zi}};
const now=(t=new Date())=>{const y=t.getFullYear(),m=t.getMonth()+1,d=t.getDate(),h=t.getHours(),mi=t.getMinutes(),z=zhu(y,m,d,h,mi,-t.getTimezoneOffset()),e=unj(z.ji);return{...z,date:[y,m,d],h24:h,lu:lunar(...e),shi:SHI[z.hz]}};

/* 卦：六位二进制，初爻为最低位。八卦：初爻在低位 */
const BA={乾:7,兑:3,离:5,震:1,巽:6,坎:2,艮:4,坤:0},BN=Object.fromEntries(Object.entries(BA).map(([k,v])=>[v,k])),XIANG={乾:'天',兑:'泽',离:'火',震:'雷',巽:'风',坎:'水',艮:'山',坤:'地'},XING={乾:'金',兑:'金',离:'火',震:'木',巽:'木',坎:'水',艮:'土',坤:'土'},XT=['乾','兑','离','震','巽','坎','艮','坤'];
const KW=[63,0,17,34,23,58,2,16,55,59,7,56,61,47,4,8,25,38,3,48,41,37,32,1,57,39,33,30,18,45,28,14,60,15,40,5,53,43,20,10,35,49,31,62,24,6,26,22,29,46,9,36,52,11,13,44,54,27,50,19,51,12,21,42];  // 文王序：第 n 卦的六位
const NUM=[];KW.forEach((b,i)=>NUM[b]=i+1);
const MING=['乾','坤','屯','蒙','需','讼','师','比','小畜','履','泰','否','同人','大有','谦','豫','随','蛊','临','观','噬嗑','贲','剥','复','无妄','大畜','颐','大过','坎','离','咸','恒','遁','大壮','晋','明夷','家人','睽','蹇','解','损','益','夬','姤','萃','升','困','井','革','鼎','震','艮','渐','归妹','丰','旅','巽','兑','涣','节','中孚','小过','既济','未济'];
const lo=b=>b&7,up=b=>b>>3&7,quan=b=>lo(b)===up(b)?MING[NUM[b]-1]+'为'+XIANG[BN[lo(b)]]:XIANG[BN[up(b)]]+XIANG[BN[lo(b)]]+MING[NUM[b]-1];
const ben=v=>v.reduce((s,x,i)=>s|(x%2)<<i,0),zhi=v=>v.reduce((s,x,i)=>s|((x===6||x===7)?1:0)<<i,0),hu=b=>(b>>1&7)|(b>>2&7)<<3;   // 6→阳 9→阴
const yaoName=(b,i)=>{const n=b>>i&1?'九':'六';return i===0?'初'+n:i===5?'上'+n:n+D[i+1]};
/* 朱子《易学启蒙》：看动爻多寡定读哪一条 */
const du=v=>{const dong=v.map((x,i)=>x===6||x===9?i:-1).filter(i=>i>=0),jing=[0,1,2,3,4,5].filter(i=>!dong.includes(i)),a=ben(v),z=zhi(v),n=dong.length;
  if(n===0)return{n,zhu:[a,-1]};if(n===1)return{n,zhu:[a,dong[0]]};if(n===2)return{n,zhu:[a,dong[1]],bei:[a,dong[0]]};if(n===3)return{n,zhu:[a,-1],bei:[z,-1]};
  if(n===4)return{n,zhu:[z,jing[0]],bei:[z,jing[1]]};if(n===5)return{n,zhu:[z,jing[0]]};return a===63||a===0?{n,zhu:[a,6]}:{n,zhu:[z,-1]}};

/* 随手：取密码学随机 */
const rnd=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296};
/* 揲蓍：一变。left 为左手所得 */
const bian=(n,left)=>{let L=Math.max(1,Math.min(n-2,left)),R=n-L;R--;const a=L%4||4,b=R%4||4;return{L,R,gua:1,a,b,qu:1+a+b,yu:n-1-a-b}};
const qian=()=>{const c=[0,0,0].map(()=>rnd()<.5?3:2);return{c,v:c[0]+c[1]+c[2]}};           // 背为三，字为二
/* 梅花：上下数与动爻数 */
const mei=(u,l,t)=>{const U=BA[XT[mod(u-1,8)]],L=BA[XT[mod(l-1,8)]],b=L|U<<3,i=mod(t-1,6);return[0,1,2,3,4,5].map(k=>{const y=b>>k&1;return k===i?(y?9:6):(y?7:8)})};
const SHENG={木:'火',火:'土',土:'金',金:'水',水:'木'},KE={木:'土',土:'水',水:'火',火:'金',金:'木'};
const tiyong=v=>{const i=v.findIndex(x=>x===6||x===9),b=ben(v),T=i<3?up(b):lo(b),Y=i<3?lo(b):up(b),t=XING[BN[T]],y=XING[BN[Y]];return{ti:BN[T],yong:BN[Y],t,y,r:t===y?0:SHENG[y]===t?1:SHENG[t]===y?2:KE[y]===t?3:4}};     // 0 比和 1 用生体 2 体生用 3 用克体 4 体克用
const yu=(n,k)=>n%k?'余'+han(n%k):'刚好除尽，算'+han(k);
/* 照此刻起：年月日数得上卦，再加时数得下卦与动爻 */
const meishi=t=>{const yz=t.y%12,a=yz+1+t.lu.m+t.lu.d,c=a+t.hz+1;return{u:a,l:c,z:c,lines:[`${ZHI[yz]}年数${han(yz+1)}，${t.lu.yn}数${han(t.lu.m)}，${t.lu.rn}数${han(t.lu.d)}，合作${han(a)}。以八除之，${yu(a,8)}，在上为${XT[mod(a-1,8)]}。`,`加${ZHI[t.hz]}时数${han(t.hz+1)}，合作${han(c)}。以八除之，${yu(c,8)}，在下为${XT[mod(c-1,8)]}。`,`再以六除，${yu(c,6)}，定动爻。`]}};
/* 小六壬 */
const LR=['大安','留连','速喜','赤口','小吉','空亡'],liuren=(m,d,hz)=>{const a=mod(m-1,6),b=mod(a+d-1,6),c=mod(b+hz,6);return[a,b,c]};

/* 通书 */
const JC=[...'建除满平定执破危成收开闭'],XIU=[...'角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸'],QIN=[...'蛟龙貉兔狐虎豹獬牛蝠鼠燕猪貐狼狗雉鸡乌猴猿犴羊獐马鹿蛇蚓'];
const SHEN=['青龙','明堂','天刑','朱雀','金匮','天德','白虎','玉堂','天牢','玄武','司命','勾陈'],HUANG=[1,1,0,0,1,1,0,1,0,0,1,0],LONG=[8,10,0,2,4,6,8,10,0,2,4,6];   // 子起申…
const NAYIN=['海中金','炉中火','大林木','路旁土','剑锋金','山头火','涧下水','城头土','白蜡金','杨柳木','泉中水','屋上土','霹雳火','松柏木','长流水','沙中金','山下火','平地木','壁上土','金箔金','覆灯火','天河水','大驿土','钗钏金','桑柘木','大溪水','沙中土','天上火','石榴木','大海水'];
const FANG={坎:'正北',艮:'东北',震:'正东',巽:'东南',离:'正南',坤:'西南',兑:'正西',乾:'西北'};
const PG=['甲不开仓，财物耗散','乙不栽植，千株不长','丙不修灶，必见灾殃','丁不剃头，头必生疮','戊不受田，田主不祥','己不破券，二比并亡','庚不经络，织机虚张','辛不合酱，主人不尝','壬不汲水，更难提防','癸不词讼，理弱敌强'],PZ=['子不问卜，自惹祸殃','丑不冠带，主不还乡','寅不祭祀，神鬼不尝','卯不穿井，水泉不香','辰不哭泣，必主重丧','巳不远行，财物伏藏','午不苫盖，屋主更张','未不服药，毒气入肠','申不安床，鬼祟入房','酉不会客，醉坐颠狂','戌不吃犬，作怪上床','亥不嫁娶，不利新郎'];
const ri=(y,m,d)=>{const z=zhu(y,m,d,12,0,480),g=z.d%10,b=z.d%12,s=k=>mod(k-LONG[b],12);
  // 通书按日论月令：交节当天即入新月
  const doy=(jdn(y,m,d)-jdn(y,1,1)+1)*1440-1;let n=-1;for(let i=0;i<24;i+=2)if(doy>=qi(y,i))n=i/2;const mz=n<0?0:mod(n+1,12),yy=doy>=qi(y,2)?y:y-1,yg=mod(yy-4,60),mg=mod((yg%5)*2+2+mod(mz-2,12),10);let q=null;for(let i=0;i<24;i++)if(Math.floor(qi(y,i)/1440)===jdn(y,m,d)-jdn(y,1,1))q=[QI[i],mod(qi(y,i),1440)];
  let nx=null;{let i=0;while(i<24&&Math.floor(qi(y,i)/1440)<=jdn(y,m,d)-jdn(y,1,1))i++;const Y=i<24?y:y+1;if(inR(Y))nx=[QI[i%24],jdn(Y,1,1)+Math.floor(qi(Y,i%24)/1440)-jdn(y,m,d)]}
  const hs=mod(b-LONG[mz],12);
  return{date:[y,m,d],lu:lunar(y,m,d),wk:mod(jdn(y,m,d)+1,7),ygz:gz(yg),mgz:GAN[mg]+ZHI[mz],dgz:gz(z.d),d:z.d,b,g,mz,jie:q,next:nx,qiName:(q||[z.qiName])[0],hou:q?HOU[QI.indexOf(q[0])*3]:z.hou,
   jc:mod(b-mz,12),xiu:mod(jdn(y,m,d)+11,28),shen:SHEN[hs],huang:HUANG[hs],nayin:NAYIN[z.d>>1],chong:mod(b+6,12),sha:['南','东','北','西'][b%4],
   xi:['艮','乾','坤','离','巽'][g%5],cai:['艮','艮','坤','坤','坎','坎','震','震','离','离'][g],pz:[PG[g],PZ[b]],
   shi:ZHI.map((c,i)=>({g:GAN[mod((g%5)*2+i,10)]+c,sn:SHEN[s(i)],h:HUANG[s(i)]}))}};

/* 八宅：命卦、游年。年以立春为界 */
const ju=n=>mod(n-1,9)+1,nianxing=y=>ju(11-mod(y,9)),GONG=[0,'坎','坤','震','巽','中','乾','兑','艮','离'];
const ming=(y,nan)=>{let s=nan?nianxing(y):ju(15-nianxing(y));const g=s===5?(nan?'坤':'艮'):GONG[s];return{s,g,dong:'坎离震巽'.includes(g)}};
const YOU={0:'伏位',4:'生气',2:'绝命',1:'祸害',6:'五鬼',3:'天医',5:'六煞',7:'延年'};               // 位：1 初爻 2 中爻 4 上爻
const younian=g=>Object.fromEntries(Object.keys(BA).map(k=>[k,YOU[BA[g]^BA[k]]]));
/* 紫白：某年入中之星，与九宫飞布 */
const FEI=['中','乾','兑','艮','离','坎','坤','震','巽'],feixing=y=>{const c=nianxing(y),o={};FEI.forEach((g,i)=>o[g]=ju(c+i));return o};
const SHAN=[...'壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥'],SG=['坎','艮','震','巽','离','坤','兑','乾'];     // 二十四山，每宫三山
const shan=deg=>{const i=mod(Math.floor((mod(deg,360)+22.5)/15),24);return{i,n:SHAN[i],g:SG[i/3|0]}};
return{GAN,ZHI,SHU,SHI,QI,XIANG,XING,XT,BA,BN,KW,NUM,MING,JC,XIU,QIN,SHEN,LR,FANG,SHAN,SG,GONG,FEI,D,mod,han,nian,riming,yueming,jdn,unj,gz,lunar,zhu,now,ri,lo,up,quan,ben,zhi,hu,yaoName,du,rnd,bian,qian,mei,meishi,yu,tiyong,liuren,ming,younian,nianxing,feixing,shan,inR,qi}
})();
