/* ECG course add-on, shared by index.html (zh) and en.html (en).
   Loaded after the engine script and before the page UI script.
   Every string is written as L2(中文, English). */
const LEN = document.documentElement.lang === 'en';
const L2 = (z, e) => LEN ? e : z;

/* ===================== 1. AV-block rhythms for the engine ===================== */
Object.assign(RH, {
avb1:{zh:L2('第一度房室阻斷','First-degree AV block'),en:'First-degree AV Block',fam:'o_block',
  k:{reg:'g_reg',p:'p_normal',pr:'pr_long',qrs:'q_narrow',pq:'pq_same'},
  gen(s,r){const rr=60/(60+r()*20),pr=.27+r()*.05;let t=-r()*rr;while(t<DUR+.6){sinusBeat(s,t,rr,pr);t+=rr*jit(r);}},
  tbl:L2(['依基本心律','規律','正常，向上圓滑','> 0.20 秒，固定','規律且相等','1:1','正常','SA node；AV node 傳導變慢'],
         ['Depends on underlying rhythm','Regular','Normal, upright and rounded','> 0.20 sec, constant','Regular and equal','1:1','Normal','SA node; slow conduction through the AV node']),
  why:L2('每個 P 後面都有 QRS，只是 PR 固定超過 0.20 秒：電流全部通過，只是在 AV node 走得比較慢。嚴格說是「延遲」，不是「阻斷」。','Every P is followed by a QRS, but the PR is fixed at more than 0.20 s. Every impulse gets through; it just crosses the AV node slowly. Strictly, this is a delay, not a block.'),
  ems:L2('通常沒有症狀，不需要為它本身處置。留意原因：下壁心肌梗塞、β-blocker、鈣離子阻斷劑、毛地黃、迷走張力高。若合併束支阻斷或暈厥，要警覺會不會惡化。','Usually no symptoms and no treatment for the block itself. Look for a cause: inferior MI, beta-blockers, calcium channel blockers, digitalis, high vagal tone. With a bundle branch block or syncope, watch for progression.')},
avb2a:{zh:L2('第二度房室阻斷 第一型','Second-degree AV block, type I'),en:'Mobitz I (Wenckebach)',fam:'o_block',
  k:{reg:['g_group','g_cyc'],p:'p_extra',pr:'pr_inc',qrs:'q_narrow',pq:'pq_pmore'},
  gen(s,r){const pp=60/(74+r()*14),n=r()<.5?4:5;s.variant=n+':'+(n-1);const prs=n===4?[.18,.28,.33]:[.17,.26,.31,.34];let p=.1+r()*.3-pp*n;let i=0;
    while(p<DUR+.4){addP(s,p+.045,'n');if(i%n<n-1)addQRS(s,p+prs[i%n],pp,false);p+=pp;i++;}},
  tbl:L2(['心房規律；心室較慢','成組出現（grouped beating）','正常；有一個 P 後面沒有 QRS','逐漸變長，直到掉一個 QRS，再重來','P-P 相等；R-R 不相等','P 比 QRS 多，例如 4:3、5:4','通常正常','SA node；多半在 AV node 內阻斷'],
         ['Atria regular; ventricles slower','Grouped beating','Normal; one P has no QRS after it','Lengthens until a QRS drops, then resets','P-P equal; R-R unequal','More P than QRS, e.g. 4:3, 5:4','Usually normal','SA node; block is usually inside the AV node']),
  why:L2('PR 一下比一下長，最後一個 P 傳不下去、掉一個 QRS，然後從頭來過：AV node 越來越「累」，休息一拍後恢復。','The PR gets longer beat by beat until one P fails to conduct and a QRS drops; then the cycle restarts. The AV node tires progressively and recovers after the missed beat.'),
  ems:L2('多半可逆、較良性：迷走張力高、下壁心肌梗塞、藥物。看灌流；有症狀依緩脈流程處置（AV node 層級的阻斷通常對 atropine 有反應）。','Often reversible and relatively benign: high vagal tone, inferior MI, drugs. Assess perfusion; if symptomatic, follow the bradycardia protocol (block at AV-node level usually responds to atropine).'),
  ovr:{pq:L2('P 比 QRS 多：每一組的最後一個 P 傳不下去，所以少一個 QRS。','More P than QRS: the last P of each group fails to conduct, so one QRS is missing.')}},
avb2b:{zh:L2('第二度房室阻斷 第二型','Second-degree AV block, type II'),en:'Mobitz II',fam:'o_block',
  k:{reg:['g_group','g_pause'],p:'p_extra',pr:['pr_normal','pr_long'],qrs:'q_wide',pq:'pq_pmore'},
  gen(s,r){const pp=60/(76+r()*14),n=r()<.5?3:4,pr=.16+r()*.03;s.variant=n+':'+(n-1);let p=.1+r()*.3-pp*n;let i=0;
    while(p<DUR+.4){addP(s,p+.045,'n');if(i%n<n-1)addQRS(s,p+pr,pp,true);p+=pp;i++;}},
  tbl:L2(['心房規律；心室較慢','掉拍處不規律','正常；有些 P 後面突然沒有 QRS','有傳下去的 PR 全部固定','P-P 相等；掉拍處 R-R 為 P-P 的 2 倍','P 比 QRS 多，例如 3:2、4:3','常 ≥ 0.12 秒（阻斷在 His 以下）','SA node；阻斷在 His bundle 或 bundle branches'],
         ['Atria regular; ventricles slower','Irregular where a beat drops','Normal; some P waves suddenly have no QRS','All conducted PR intervals are constant','P-P equal; R-R is twice P-P at the dropped beat','More P than QRS, e.g. 3:2, 4:3','Often ≥ 0.12 sec (block below the His)','SA node; block in the His bundle or bundle branches']),
  why:L2('PR 完全固定，卻毫無預警掉一個 QRS，而且 QRS 常常是寬的：問題在 AV node 下方的 His–Purkinje，不是「累」，而是「時通時不通」。','The PR stays exactly the same, then a QRS drops without warning, and the QRS is often wide. The problem is in the His–Purkinje system below the node: it conducts all or nothing instead of tiring.'),
  ems:L2('危險：可能突然變成完全房室阻斷。先貼好貼片、準備經皮節律（TCP），儘早通報並送往能放置節律器的醫院。atropine 通常無效，不要因為等它而延誤節律。','Dangerous: it can suddenly become complete heart block. Apply pads early, prepare transcutaneous pacing (TCP), notify and transport to a hospital that can place a pacemaker. Atropine usually does not work; do not delay pacing for it.'),
  ovr:{pq:L2('P 比 QRS 多：有些 P 在 His–Purkinje 被擋住，後面沒有 QRS。','More P than QRS: some impulses are stopped in the His–Purkinje system, so no QRS follows.'),
       qrs:L2('QRS 寬，但前面有固定 PR 的 P 波：起點仍是 SA node，變寬是因為其中一條 bundle branch 本來就不通。','The QRS is wide, but each has a P before it at a fixed PR. The origin is still the SA node; it is wide because one bundle branch is already blocked.'),
       pr:L2('有傳下去的每一下，PR 都一模一樣，沒有逐漸變長。這就是和第一型最大的差別。','Every conducted beat has exactly the same PR, with no lengthening. This is the key difference from type I.')}},
avb3:{zh:L2('第三度（完全）房室阻斷','Third-degree (complete) AV block'),en:'Complete Heart Block',fam:'o_block',
  k:{reg:'g_reg',p:'p_extra',pr:'pr_var',qrs:'q_narrow',pq:'pq_pmore'},
  gen(s,r){const pp=60/(78+r()*16);let p=r()*pp-pp;while(p<DUR+.3){addP(s,p+.045,'n');p+=pp;}
    const j=r()<.5;s.variant=j?L2('交界逸搏','junctional escape'):L2('心室逸搏','ventricular escape');s.kq=j?'q_narrow':'q_wide';const rr=60/(j?42+r()*7:29+r()*8);let t=r()*rr*.6;while(t<DUR+.6){addQRS(s,t,Math.min(rr,1.1),!j);t+=rr*jit(r);}},
  tbl:L2(['心房 60–100；心室 40–60（交界逸搏）或 20–40（心室逸搏）','P-P 規律，R-R 也規律，但各走各的','正常，但和 QRS 無關','不固定，P 與 QRS 沒有關係','P-P 相等、R-R 相等，兩者速率不同','P 比 QRS 多（房室分離）','窄（交界逸搏）或寬（心室逸搏）','心房由 SA node；心室由逸搏起點'],
         ['Atria 60–100; ventricles 40–60 (junctional escape) or 20–40 (ventricular escape)','P-P regular and R-R regular, but independent','Normal, unrelated to the QRS','Not constant; P and QRS are unrelated','P-P equal and R-R equal, at different rates','More P than QRS (AV dissociation)','Narrow (junctional escape) or wide (ventricular escape)','Atria: SA node; ventricles: escape focus']),
  why:L2('P 有 P 的節奏、QRS 有 QRS 的節奏，兩者互不理會：心房的電流完全過不去，心室只能靠下層的逸搏起點自己跳。','The P waves keep one rhythm and the QRS complexes another, and neither follows the other. No atrial impulse gets through, so the ventricles depend on an escape focus lower down.'),
  ems:L2('評估灌流、貼上貼片、準備經皮節律。QRS 寬、速率 20–40 的心室逸搏很不穩定，atropine 多半無效。不要給抗心律不整藥物壓制逸搏，那是病人唯一的心跳。','Assess perfusion, apply pads, prepare transcutaneous pacing. A wide ventricular escape at 20–40 is unstable, and atropine usually fails. Never suppress the escape rhythm with antiarrhythmics; it is the only heartbeat the patient has.'),
  ovr:{pq:L2('P 比 QRS 多，而且沒有任何一個 P 真的「帶」出 QRS：房室完全分離。','More P than QRS, and no P actually produces a QRS: complete AV dissociation.'),
       reg:L2('R-R 規則，因為逸搏起點以自己的固有速率穩定發電。別忘了也量 P-P：它同樣規則，但速率不同。','R-R is regular because the escape focus fires steadily at its own rate. Measure P-P too: it is also regular, at a different rate.'),
       qrs:L2('看逸搏起點在哪：QRS 窄代表在 AV junction，QRS 寬代表在心室。越低、越寬、越慢，就越不穩定。','This shows where the escape focus is: narrow means the AV junction, wide means the ventricles. The lower, wider and slower it is, the less stable.')}}
});
RIDS.push('avb1','avb2a','avb2b','avb3');
FAMS.o_block=['avb1','avb2a','avb2b','avb3'];

/* ===================== 2. Multi-lead synthesis ===================== */
/* Components are [time from QRS onset (s), sigma (s), amplitude (mV)].
   Only I and II are written for the limb leads; the other four are derived, so Einthoven's law always holds. */
const VL=['V1','V2','V3','V4','V5','V6'];
const XL=['V4R','V7','V8','V9'];
const P0={I:.07,II:.13,V1:.04,V2:.06,V3:.06,V4:.06,V5:.06,V6:.06,V4R:.04,V7:.05,V8:.05,V9:.04};
const Q0={
 norm:{I:[[.012,.006,-.05],[.036,.010,.62],[.061,.009,-.09]],II:[[.012,.007,-.07],[.036,.010,1.0],[.062,.009,-.16]],
  V1:[[.022,.008,.22],[.047,.010,-.9]],V2:[[.024,.008,.42],[.050,.010,-1.25]],V3:[[.028,.009,.75],[.053,.010,-.85]],V4:[[.012,.006,-.05],[.034,.010,1.35],[.058,.009,-.45]],V5:[[.012,.006,-.08],[.037,.010,1.25],[.061,.009,-.18]],V6:[[.012,.006,-.08],[.038,.010,.95],[.062,.009,-.06]],
  V4R:[[.022,.008,.14],[.046,.010,-.4]],V7:[[.012,.006,-.07],[.038,.010,.65]],V8:[[.012,.006,-.06],[.038,.010,.5]],V9:[[.012,.006,-.05],[.038,.010,.4]]},
 rbbb:{I:[[.012,.006,-.05],[.036,.010,.6],[.098,.020,-.26]],II:[[.012,.007,-.06],[.036,.010,.9],[.098,.020,-.24]],
  V1:[[.020,.008,.24],[.043,.009,-.3],[.096,.017,.82]],V2:[[.022,.008,.38],[.046,.009,-.6],[.098,.018,.6]],V3:[[.028,.009,.7],[.053,.010,-.6],[.1,.02,.12]],V4:[[.034,.010,1.2],[.060,.010,-.3],[.1,.02,-.2]],V5:[[.012,.006,-.08],[.037,.010,1.15],[.1,.02,-.32]],V6:[[.012,.006,-.08],[.038,.010,.9],[.1,.021,-.36]]},
 lbbb:{I:[[.045,.018,.6],[.095,.018,.62]],II:[[.045,.018,.42],[.095,.018,.36]],
  V1:[[.016,.007,.07],[.072,.026,-1.2]],V2:[[.018,.008,.12],[.074,.026,-1.6]],V3:[[.02,.008,.18],[.076,.026,-1.3]],V4:[[.03,.012,.45],[.082,.022,-.5]],V5:[[.045,.018,.75],[.095,.018,.68]],V6:[[.045,.018,.78],[.095,.018,.82]]},
 lafb:{I:[[.012,.007,-.1],[.040,.011,.75]],II:[[.020,.008,.28],[.054,.012,-.55]],
  V1:[[.022,.008,.18],[.049,.011,-.8]],V2:[[.024,.008,.35],[.052,.011,-1.15]],V3:[[.028,.009,.6],[.055,.011,-.9]],V4:[[.034,.010,1.0],[.060,.010,-.6]],V5:[[.037,.010,.95],[.062,.010,-.45]],V6:[[.038,.010,.75],[.063,.010,-.35]]},
 vesc:{I:[[.06,.028,.5],[.13,.026,-.12]],II:[[.06,.028,.85],[.13,.026,-.25]],
  V1:[[.02,.01,.1],[.085,.03,-1.05]],V2:[[.085,.03,-1.2]],V3:[[.085,.03,-.8]],V4:[[.06,.028,.5]],V5:[[.06,.028,.8]],V6:[[.06,.028,.8]]}
};
const T0={
 norm:{I:.17,II:.25,V1:-.04,V2:.38,V3:.42,V4:.38,V5:.3,V6:.2,V4R:-.04,V7:.15,V8:.12,V9:.1},
 rbbb:{I:.17,II:.22,V1:-.24,V2:-.16,V3:.2,V4:.3,V5:.26,V6:.2},
 lbbb:{I:-.2,II:-.08,V1:.42,V2:.55,V3:.45,V4:.2,V5:-.22,V6:-.26},
 lafb:{I:.14,II:.22,V1:-.04,V2:.35,V3:.38,V4:.34,V5:.26,V6:.18},
 vesc:{I:-.18,II:-.3,V1:.38,V2:.42,V3:.3,V4:-.1,V5:-.25,V6:-.25}
};
const S0={lbbb:{V1:.12,V2:.16,V3:.12,V5:-.06,V6:-.08,I:-.05}};
function sstep(x,a,b){const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);}
/* ev: {p:[times], q:[{t,k}], rr, st:{lead:mV}, tall:bool, g:gain} */
function rawLead(ev,ld,t){
  let v=0;const g=ev.g||1;
  for(const p of ev.p||[]){const d=t-p;if(d<-.02||d>.2)continue;
    if(ld==='V1')v+=G(d,.035,.015,.05)+G(d,.07,.015,-.035);else v+=G(d,.045,.019,P0[ld]);}
  for(const q of ev.q||[]){const d=t-q.t;if(d<-.05||d>.75)continue;const Q=Q0[q.k][ld]||Q0.norm[ld];
    const tl=ev.tall&&/^V[123]$/.test(ld);for(const c of Q)v+=G(d,c[0],c[1],c[2])*g*(tl&&c[2]<0?.5:1);
    if(ev.tall&&(ld==='V1'||ld==='V2'||ld==='V3'))v+=G(d,.04,.013,ld==='V1'?.45:.75);
    const wide=q.k!=='norm'&&q.k!=='lafb';const qt=clamp(.39*Math.sqrt(ev.rr||.8),.29,.42)+(wide?.05:0);const tc=qt-.09;
    const st=((ev.st||{})[ld]||0)+((S0[q.k]||{})[ld]||0);
    let ta=(T0[q.k][ld]!==undefined?T0[q.k][ld]:T0.norm[ld]);ta+=st>0?st*.55:st*.25;
    v+=G(d,tc,.043,ta);
    if(st)v+=st*sstep(d,wide?.12:.07,wide?.15:.095)*(1-sstep(d,tc-.01,tc+.095));}
  return v;
}
function leadV(ev,ld,t){
  if(P0[ld]!==undefined)return rawLead(ev,ld,t);
  const a=rawLead(ev,'I',t),b=rawLead(ev,'II',t);
  return ld==='III'?b-a:ld==='aVR'?-(a+b)/2:ld==='aVL'?a-b/2:b-a/2;
}
function stOf(st,ld){const a=st.I||0,b=st.II||0;return ld==='III'?b-a:ld==='aVR'?-(a+b)/2:ld==='aVL'?a-b/2:ld==='aVF'?b-a/2:(st[ld]||0);}
function traceLead(c,ev,ld,x0,sx,sy,y0,ta,tb,col,w){
  c.strokeStyle=col;c.lineWidth=w||1.6;c.lineJoin='round';c.beginPath();const n=Math.ceil((tb-ta)*sx*1.5);
  for(let i=0;i<=n;i++){const t=ta+(tb-ta)*i/n,x=x0+(t-ta)*sx,y=y0-leadV(ev,ld,t)*sy;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
}
function mmPaper(c,x,y,w,h,mm){
  const mi=tok('--grid-mi'),ma=tok('--grid-ma');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.lineWidth=1;
  if(mm>=2.2){c.strokeStyle=mi;c.beginPath();for(let i=0;i*mm<=w;i++)if(i%5){c.moveTo(x+i*mm,y);c.lineTo(x+i*mm,y+h);}for(let i=0;i*mm<=h;i++)if(i%5){c.moveTo(x,y+i*mm);c.lineTo(x+w,y+i*mm);}c.stroke();}
  c.strokeStyle=ma;c.globalAlpha=mm>=2.2?1:.55;c.beginPath();for(let i=0;i*mm<=w;i+=5){c.moveTo(x+i*mm,y);c.lineTo(x+i*mm,y+h);}for(let i=0;i*mm<=h;i+=5){c.moveTo(x,y+i*mm);c.lineTo(x+w,y+i*mm);}c.stroke();c.restore();
}

/* ===================== 3. Heart drawing ===================== */
const SIL='M150 196C112 210 88 252 92 300C94 344 112 372 134 392C176 440 262 496 384 520C412 524 432 510 440 484C458 430 468 356 446 296C440 250 416 208 372 192C316 172 206 176 150 196Z';
const HV={
 seg:{
  int1:'M160 218C186 232 226 262 252 306',int2:'M160 218C160 262 204 300 250 308',int3:'M160 218C112 270 152 338 250 312',
  bach:'M160 218C210 180 302 190 372 236',his:'M252 308L282 341',
  rbb:'M282 341C300 386 322 430 352 470',rp1:'M352 470C298 474 226 444 180 392',rp2:'M320 424C284 418 250 402 218 368',rp3:'M276 465C262 452 250 440 244 424',
  lbb:'M282 341C292 352 299 362 304 374',laf:'M304 374C336 388 380 392 426 332',lpf:'M304 374C324 412 356 456 394 486',
  lp1:'M394 486C430 470 446 412 440 352',lp2:'M366 384C388 408 408 420 432 420',lp3:'M348 446C366 440 384 440 402 452'},
 reg:{ra:{poly:'50,150 266,150 266,316 50,352',o:[160,215],R:200},la:{poly:'266,150 500,150 500,300 266,308',o:[280,212],R:210},
  rv:{poly:'50,352 252,320 284,344 372,494 372,560 50,560',o:[350,472],R:300},sep:{poly:'252,306 308,308 404,488 372,500 284,344',o:[300,366],R:180},
  lv:{poly:'308,306 500,300 500,560 372,560 372,498 404,488',o:[396,484],R:250}},
 cav:{ra:'M126 238C152 216 204 218 236 246C250 274 248 300 234 318C200 334 160 334 132 318C112 292 112 262 126 238Z',
  la:'M286 236C320 212 382 216 404 246C412 268 400 288 380 293C346 298 306 298 290 290C278 272 278 250 286 236Z',
  rv:'M172 352C212 336 250 336 262 347C284 388 308 430 334 470C290 470 208 438 172 352Z',
  lv:'M316 320C344 306 390 304 408 326C422 372 416 436 390 466C360 452 330 400 316 320Z'},
 cut:{sa:[160,218],av:[252,308],his:[268,326],rbb:[306,398],lbb:[294,356],laf:[372,384]}
};
let labUid=0;
function glassHeart(o){
  const p='gh'+(++labUid);const cl=n=>`url(#${p}-${n})`;
  const tube=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="${w*.28}" transform="translate(${-w*.2} 0)"/>`;
  const regs=Object.keys(HV.reg).map(k=>`<clipPath id="${p}-c-${k}"><polygon points="${HV.reg[k].poly}"/></clipPath>`).join('');
  const waves=Object.keys(HV.reg).map(k=>{const r=HV.reg[k];return `<g clip-path="${cl('c-'+k)}"><circle data-w="${k}" cx="${r.o[0]}" cy="${r.o[1]}" r="0"/></g>`;}).join('');
  const segB=Object.values(HV.seg).map(d=>`<path d="${d}"/>`).join('');
  const segL=Object.keys(HV.seg).map(k=>`<path data-s="${k}" d="${HV.seg[k]}" pathLength="1" stroke-dasharray="0 2"/>`).join('');
  const lab=(x,y,t,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}">${t}</text>`;
  const svg=`<svg id="${p}" class="gheart" viewBox="40 20 460 520" role="img" aria-label="${L2('心臟剖面與傳導系統動畫','Animated heart section with the conduction system')}">
  <defs>
   <radialGradient id="${p}-wall" cx=".38" cy=".25" r=".95"><stop offset="0" stop-color="#5b7f9e"/><stop offset=".55" stop-color="#2f4d69"/><stop offset="1" stop-color="#16283a"/></radialGradient>
   <radialGradient id="${p}-cavR" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#29466a"/><stop offset="1" stop-color="#0e1c2d"/></radialGradient>
   <radialGradient id="${p}-cavL" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#58304a"/><stop offset="1" stop-color="#200f1d"/></radialGradient>
   <linearGradient id="${p}-ao" x1="0" x2="1"><stop offset="0" stop-color="#e0788a"/><stop offset="1" stop-color="#8e2f45"/></linearGradient>
   <filter id="${p}-gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
   <clipPath id="${p}-sil"><path d="${SIL}"/></clipPath>${regs}
  </defs>
  <g opacity=".92">${tube('M158 205L154 74','#4a74a8',34)}${tube('M146 376L142 520','#4a74a8',32)}
   ${tube('M418 232L486 220','#b45468',15)}${tube('M432 268L488 274','#b45468',15)}
   ${tube('M250 226C240 150 252 92 306 88C352 86 366 116 366 158','#b3485e',38)}
   ${tube('M276 92L270 44','#b3485e',12)}${tube('M306 88L306 40','#b3485e',12)}${tube('M334 92L344 46','#b3485e',12)}
   ${tube('M300 236C304 186 326 158 368 146L440 132','#5b86bb',30)}</g>
  <path d="${SIL}" fill="${cl('wall')}" stroke="#a9cbe6" stroke-opacity=".55" stroke-width="2.5"/>
  <g clip-path="${cl('sil')}">${waves}</g>
  <path d="${HV.cav.ra}" fill="${cl('cavR')}" stroke="#a9cbe6" stroke-opacity=".35"/><path d="${HV.cav.rv}" fill="${cl('cavR')}" stroke="#a9cbe6" stroke-opacity=".35"/>
  <path d="${HV.cav.la}" fill="${cl('cavL')}" stroke="#f0b7c4" stroke-opacity=".35"/><path d="${HV.cav.lv}" fill="${cl('cavL')}" stroke="#f0b7c4" stroke-opacity=".35"/>
  <g stroke="#e9f2fa" stroke-opacity=".75" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M176 338Q196 352 206 368M240 330Q226 346 212 366"/><path d="M322 304Q340 322 352 340M396 300Q382 322 360 340"/></g>
  <path d="M118 256C126 226 150 206 186 200" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/>
  <path d="M448 330C454 380 448 428 436 462" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="7" stroke-linecap="round"/>
  <g fill="none" stroke="#d3b264" stroke-opacity=".55" stroke-width="3.2" stroke-linecap="round">${segB}</g>
  <g fill="none" stroke="#ffd98a" stroke-width="9" stroke-opacity=".55" stroke-linecap="butt" filter="${cl('gl')}">${segL}</g>
  <g fill="none" stroke="#fff3c9" stroke-width="4" stroke-linecap="butt">${segL}</g>
  <circle data-n="sag" cx="160" cy="218" r="20" fill="#ffd98a" opacity="0" filter="${cl('gl')}"/><circle data-n="avg" cx="252" cy="308" r="20" fill="#ffd98a" opacity="0" filter="${cl('gl')}"/><circle data-n="esc" cx="-90" cy="-90" r="18" fill="#ff8a70" opacity="0" filter="${cl('gl')}"/>
  <circle cx="160" cy="218" r="9" fill="#f1c65b" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/><circle cx="252" cy="308" r="8" fill="#f1c65b" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>
  <g class="gl" ${o&&o.labels===false?'style="display:none"':''}>${lab(138,212,'SA node','end')}${lab(236,302,'AV node','end')}${lab(180,258,'RA')}${lab(345,262,'LA')}${lab(232,398,'RV')}${lab(376,362,'LV')}</g>
  <g data-n="cut" style="display:none"><circle r="15" fill="#c81d3a" stroke="#fff" stroke-width="2.5"/><path d="M-6 -6L6 6M6 -6L-6 6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>
  <g class="hits"></g></svg>`;
  return {id:p,svg};
}
/* one node cache per drawn heart */
function heartRefs(id){const s=document.getElementById(id);const r={svg:s,w:{},s:{},n:{}};
  s.querySelectorAll('[data-w]').forEach(e=>r.w[e.dataset.w]=e);
  s.querySelectorAll('[data-s]').forEach(e=>(r.s[e.dataset.s]=r.s[e.dataset.s]||[]).push(e));
  s.querySelectorAll('[data-n]').forEach(e=>r.n[e.dataset.n]=e);return r;}
/* Scenario timing. a:[{t,ok}] atrial events; q:[{t,k,src}] ventricular events. */
const SEGA={int1:[0,.085],int2:[0,.09],int3:[0,.1],bach:[0,.065]};
const SEGV={his:[-.045,-.018],rbb:[-.018,.006],lbb:[-.018,-.008],laf:[-.008,.012],lpf:[-.008,.012],rp1:[.006,.03],rp2:[0,.024],rp3:[.018,.03],lp1:[.012,.034],lp2:[.004,.02],lp3:[.006,.02]};
const SEGOFF={rbb:['rbb','rp1','rp2','rp3'],lbb:['lbb','laf','lpf','lp1','lp2','lp3'],laf:['laf','lp2']};
function lit(els,f,fade){if(!els)return;for(const e of els){e.setAttribute('stroke-dasharray',f<=0?'0 2':f.toFixed(3)+' 2');e.style.opacity=fade;}}
function heartAt(R,sc,t){
  R.last=[sc,t];if(R.v3){H3.stateAt(R.v3,sc,t);R.v3.draw();return;}
  const seg={},wave={};let sa=0,av=0,esc=0;
  for(const a of sc.a){const d=t-a.t;if(d<-.03||d>.75)continue;
    if(d<.12)sa=Math.max(sa,1-Math.abs(d-.01)/.12);
    for(const k in SEGA){const [x,y]=SEGA[k];seg[k]=[clamp((d-x)/(y-x),0,1),1-clamp((d-.16)/.12,0,1)];}
    const end=a.q!=null?a.q-a.t-.04:.2;if(d>.075&&d<end+.06)av=Math.max(av,d<end?1:1-(d-end)/.06);
    wave.ra=[d,.085,.2,.34];wave.la=[d-.03,.08,.18,.32];}
  for(const q of sc.q){const d=t-q.t;if(d<-.06||d>.75)continue;
    if(q.src==='vent'){esc=Math.max(esc,d<0?0:1-d/.3);wave.lv=[d,.12,.32,.5,HV.cut.laf];wave.sep=[d-.05,.08,.3,.48,[400,470]];wave.rv=[d-.07,.09,.28,.46,[372,480]];continue;}
    if(q.src==='junc'){av=Math.max(av,d<-.05?0:1-clamp((d+.05)/.2,0,1));}
    const off=(SEGOFF[sc.off]||[]);
    for(const k in SEGV){if(off.includes(k)){seg[k]=[0,1];continue;}const [x,y]=SEGV[k];seg[k]=[clamp((d-x)/(y-x),0,1),1-clamp((d-.12)/.12,0,1)];}
    wave.sep=[d,.04,.25,.42];
    wave.rv=sc.off==='rbb'?[d-.045,.1,.24,.42,[330,440]]:[d-.008,.05,.25,.42];
    wave.lv=sc.off==='lbb'?[d-.045,.1,.24,.42,[320,400]]:sc.off==='laf'?[d-.01,.075,.25,.42]:[d-.008,.055,.26,.43];}
  for(const k in HV.seg){const v=seg[k]||[0,1];lit(R.s[k],v[0],v[1]);}
  for(const k in HV.reg){const e=R.w[k],w=wave[k],r=HV.reg[k];if(!w||w[0]<=0||w[0]>w[3]){e.setAttribute('r',0);continue;}
    const f=clamp(w[0]/w[1],0,1),o=w[4]||r.o;e.setAttribute('cx',o[0]);e.setAttribute('cy',o[1]);e.setAttribute('r',(f*r.R).toFixed(1));
    const rec=clamp((w[0]-w[2])/(w[3]-w[2]),0,1);
    e.setAttribute('fill',rec>0?'#3fc4a2':'#f0596f');e.setAttribute('fill-opacity',rec>0?(.75*(1-rec)).toFixed(2):'.8');
    e.setAttribute('stroke',f<1?'#ffd36b':'none');e.setAttribute('stroke-width',14);}
  R.n.sag.setAttribute('opacity',(sa*.95).toFixed(2));R.n.avg.setAttribute('opacity',(av*.95).toFixed(2));
  if(esc>0){R.n.esc.setAttribute('cx',HV.cut.laf[0]+34);R.n.esc.setAttribute('cy',HV.cut.laf[1]);}R.n.esc.setAttribute('opacity',esc.toFixed(2));
}
const CUT3={sa:['SA node',[-20,-34],'sa'],av:['AV node',[-52,62],'av'],his:['His',[-64,-46],'his'],rbb:[L2('右束支','Right bundle'),[-60,92],'rbb'],lbb:[L2('左束支','Left bundle'),[92,-58],'lbb'],laf:[L2('左前分支','Left anterior fascicle'),[70,-70],'laf','lbb']};
function heartCut(R,site){R.site=site;if(R.v3){const c=CUT3[site];R.v3.setCut(site||null,c&&{p:R.v3.m.pt[c[2]],t:c[0]+' ✕',d:c[1],at:c[3]||c[2]});return;}const g=R.n.cut;if(!site){g.style.display='none';return;}const c=HV.cut[site];g.style.display='';g.setAttribute('transform',`translate(${c[0]} ${c[1]})`);}

/* ===================== 4. Block scenarios ===================== */
function mkSc(o){const s=Object.assign({a:[],q:[],off:null,cut:null,rr:.8},o);return s;}
function runSinus(n,pp,pr,k){const a=[],q=[];for(let i=0;i<n;i++){const t=.12+i*pp;a.push({t,q:t+pr});q.push({t:t+pr,k});}return {a,q,rr:pp};}
function evOf(sc){return {p:sc.hideP?[]:sc.a.map(x=>x.t),q:sc.q,rr:Math.min(sc.rr,1)};}
const BLK=[
 {id:'none',n:L2('沒有阻斷','No block'),h:L2('正常傳導','Normal conduction'),sc:()=>mkSc({...runSinus(9,.8,.16,'norm')}),
  see:L2(['每個 P 後面都有 QRS，PR 0.16 秒','QRS 窄（< 0.12 秒）','V1 以向下為主、V6 以向上為主'],['A QRS follows every P, PR 0.16 s','Narrow QRS (< 0.12 s)','V1 mostly negative, V6 mostly positive']),
  why:L2('SA node 發電，電流傳遍心房，在 AV node 停一下，再經 His–Purkinje 高速通道讓兩個心室幾乎同時收縮。先記住這個樣子，再去切斷其他位置。','The SA node fires, the current crosses the atria, pauses in the AV node, then takes the fast His–Purkinje route so both ventricles contract almost together. Remember this pattern before you cut anything.')},
 {id:'sa',n:'SA node',h:L2('SA node 停擺，交界逸搏接手','SA node fails, junctional escape takes over'),sc:()=>{const q=[];for(let t=.55;t<7;t+=1.32)q.push({t,k:'norm',src:'junc'});return mkSc({q,cut:'sa',rr:1.1});},
  see:L2(['看不到 P 波（SA node 沒有發電）','速率掉到 40–60','QRS 仍然窄'],['No P waves (the SA node is silent)','Rate falls to 40–60','QRS is still narrow']),
  why:L2('最上層的 pacemaker 失職，AV junction 用自己的固有速率接手。它在 His 上方，所以往下走的還是正常高速通道，QRS 不會變寬。','The top pacemaker has failed, so the AV junction takes over at its own rate. It sits above the His bundle, so the route down is still the normal fast one and the QRS stays narrow.'),
  ems:L2('依症狀性緩脈處置；不要壓制逸搏。','Treat as symptomatic bradycardia; do not suppress the escape rhythm.')},
 {id:'av1',n:L2('AV node：變慢','AV node: slowed'),h:L2('第一度房室阻斷','First-degree AV block'),sc:()=>mkSc({...runSinus(9,.86,.30,'norm'),cut:'av'}),
  see:L2(['每個 P 都有 QRS','PR 固定，但 > 0.20 秒（這裡是 0.30 秒）','QRS 窄'],['Every P has a QRS','PR constant but > 0.20 s (here 0.30 s)','Narrow QRS']),
  why:L2('全部都過得去，只是在 AV node 停太久。看動畫：AV node 亮的時間變長了。','Everything gets through, but it waits too long in the AV node. Watch the animation: the node stays lit for longer.'),rid:'avb1'},
 {id:'av2',n:L2('AV node：越來越累','AV node: tiring'),h:L2('第二度第一型（Mobitz I）','Second-degree type I (Mobitz I)'),sc:()=>{const a=[],q=[],pr=[.18,.28,.33],pp=.75;for(let i=0;i<10;i++){const t=.1+i*pp,j=i%4;if(j<3){a.push({t,q:t+pr[j]});q.push({t:t+pr[j],k:'norm'});}else a.push({t});}return mkSc({a,q,cut:'av',rr:pp});},
  see:L2(['PR 一下比一下長','然後掉一個 QRS','再從短的 PR 重新開始（4:3）'],['PR lengthens beat by beat','Then one QRS is dropped','The cycle restarts with a short PR (4:3)']),
  why:L2('AV node 還沒完全恢復，下一個電流又到了，於是傳得更慢，直到有一次完全過不去；休息一拍後恢復。','The next impulse arrives before the AV node has fully recovered, so it conducts more slowly each time until one fails completely. After that pause the node recovers.'),rid:'avb2a'},
 {id:'his2',n:L2('His 以下：時通時不通','Below the His: intermittent'),h:L2('第二度第二型（Mobitz II）','Second-degree type II (Mobitz II)'),sc:()=>{const a=[],q=[],pp=.78;for(let i=0;i<10;i++){const t=.1+i*pp;if(i%3<2){a.push({t,q:t+.17});q.push({t:t+.17,k:'rbbb'});}else a.push({t,q:t+.17,drop:1});}return mkSc({a,q,cut:'his',off:'rbb',rr:pp});},
  see:L2(['有傳下去的 PR 完全固定','毫無預警掉一個 QRS（3:2）','QRS 常常是寬的，這裡合併 RBBB'],['Conducted PR intervals are identical','A QRS drops without warning (3:2)','The QRS is often wide; here with RBBB']),
  why:L2('AV node 沒問題，壞的是下方的 His–Purkinje。這一段只有通或不通，不會越走越慢，所以 PR 不會先變長來警告你。','The AV node is fine; the damage is in the His–Purkinje system below it. That tissue conducts or fails, without slowing first, so the PR gives you no warning.'),rid:'avb2b'},
 {id:'av3',n:L2('AV node：完全切斷','AV node: cut through'),h:L2('完全房室阻斷＋交界逸搏','Complete block with junctional escape'),sc:()=>{const a=[],q=[];for(let t=.1;t<7;t+=.72)a.push({t});for(let t=.42;t<7;t+=1.34)q.push({t,k:'norm',src:'junc'});return mkSc({a,q,cut:'av',rr:1.1});},
  see:L2(['P 規則、QRS 也規則，但互不相干','心室率 40–60','QRS 窄'],['P waves regular and QRS regular, but unrelated','Ventricular rate 40–60','Narrow QRS']),
  why:L2('心房的電流到 AV node 就停了。切斷點下方的 AV junction 自己發電，走的仍是正常高速通道，所以 QRS 窄。','Atrial impulses stop at the AV node. The junction just below the cut fires on its own and still uses the normal fast route, so the QRS is narrow.'),rid:'avb3'},
 {id:'his3',n:L2('His：完全切斷','His: cut through'),h:L2('完全房室阻斷＋心室逸搏','Complete block with ventricular escape'),sc:()=>{const a=[],q=[];for(let t=.1;t<7;t+=.72)a.push({t});for(let t=.5;t<7;t+=1.85)q.push({t,k:'vesc',src:'vent'});return mkSc({a,q,cut:'his',rr:1.1});},
  see:L2(['P 規則、QRS 也規則，但互不相干','心室率只有 20–40','QRS 寬大'],['P waves regular and QRS regular, but unrelated','Ventricular rate only 20–40','Wide QRS']),
  why:L2('切在更低的位置，連交界的備援都到不了心室，只剩心室肌自己跳：起點低、又只能細胞傳細胞，所以又慢又寬，也最不穩定。','The cut is lower, so even the junctional backup cannot reach the ventricles. Only ventricular tissue is left to fire. It starts low and spreads cell to cell, so it is slow, wide and the least stable.'),rid:'avb3'},
 {id:'rbbb',n:L2('右束支','Right bundle'),h:L2('右束支阻斷（RBBB）','Right bundle branch block (RBBB)'),sc:()=>mkSc({...runSinus(9,.8,.16,'rbbb'),off:'rbb',cut:'rbb'}),
  see:L2(['QRS ≥ 0.12 秒','V1 出現 rSR′（最後一波向上）','V6、Lead I 有又深又寬的 S'],['QRS ≥ 0.12 s','V1 shows rSR′ (the last wave is upright)','V6 and lead I have a wide, slurred S']),
  why:L2('左心室先正常收縮，右心室要等電流慢慢從中隔繞過來。最後那一段電流朝右前方走，正對著 V1，所以 V1 最後向上、V6 最後向下。','The left ventricle activates normally, and the right waits for current to creep across from the septum. That last current heads right and forward, straight at V1, so V1 ends upright and V6 ends negative.'),
  ems:L2('可以是正常變異；新出現且合併胸痛或喘，要想到前壁心肌梗塞與肺栓塞。RBBB 不會遮住 ST 上升，照常判讀 STEMI。','Can be a normal variant. New RBBB with chest pain or dyspnea suggests anterior MI or pulmonary embolism. RBBB does not hide ST elevation, so read for STEMI as usual.')},
 {id:'lbbb',n:L2('左束支','Left bundle'),h:L2('左束支阻斷（LBBB）','Left bundle branch block (LBBB)'),sc:()=>mkSc({...runSinus(9,.8,.16,'lbbb'),off:'lbb',cut:'lbb'}),
  see:L2(['QRS ≥ 0.12 秒','V1 又深又寬、整個向下','V6 寬大、有切跡的 R，沒有 q'],['QRS ≥ 0.12 s','V1 is deep, wide and negative','V6 has a broad, notched R with no q']),
  why:L2('右心室先收縮，厚重的左心室最後才由右往左慢慢啟動。電流一路背向 V1、朝向 V6，所以 V1 向下、V6 向上。ST 和 T 也會跟主波反方向，這是 LBBB 本來就有的。','The right ventricle goes first, and the thick left ventricle is activated late, from right to left. The current runs away from V1 and toward V6. ST and T also point opposite the main QRS, which is expected in LBBB.'),
  ems:L2('LBBB 本身就有 ST 上升，不能直接套 STEMI 標準；改用 Sgarbossa／Smith 修正版準則，看「不該同向卻同向」的 ST 變化。有典型缺血症狀就及早通報。','LBBB produces ST elevation by itself, so standard STEMI criteria do not apply. Use the Sgarbossa or Smith-modified criteria and look for ST changes in the same direction as the QRS. With typical ischemic symptoms, notify early.')},
 {id:'lafb',n:L2('左前分支','Left anterior fascicle'),h:L2('左前分支阻斷（LAFB）','Left anterior fascicular block (LAFB)'),sc:()=>mkSc({...runSinus(9,.8,.16,'lafb'),off:'laf',cut:'laf'}),
  see:L2(['QRS 幾乎不變寬','Lead II 變成 rS（向下為主）','電軸左偏：I 向上、II 和 aVF 向下'],['QRS barely widens','Lead II becomes rS (mostly negative)','Left axis deviation: I up, II and aVF down']),
  why:L2('左後分支先把電流送到下壁，再往上往左繞去前壁。主電流最後朝左上方走，背離 Lead II 的正極，所以 II 變成向下。','The posterior fascicle activates the inferior wall first, and current then sweeps up and left to reach the anterior wall. The main vector ends up pointing up and left, away from the positive pole of lead II.'),
  ems:L2('單獨出現通常無症狀。合併 RBBB 稱為雙束支阻斷，若病人有暈厥，要警覺完全房室阻斷。','Usually silent on its own. Combined with RBBB it is a bifascicular block; with syncope, watch for complete heart block.')}
];
BLK.forEach(b=>{if(!b.ems&&b.rid)b.ems=RH[b.rid].ems;});

/* ===================== 5. STEMI cases ===================== */
const LEADS12=['I','aVR','V1','V4','II','aVL','V2','V5','III','aVF','V3','V6'];
const CASES=[
 {id:'lm',a:L2('左主幹／多支病變','Left main or multivessel'),h:L2('廣泛 ST 下降＋aVR 上升','Diffuse ST depression with ST elevation in aVR'),site:[300,217],off:[],wall:['ant','lat','sep','apex'],
  st:{I:-.14,II:-.19,V1:.08,V2:-.05,V3:-.15,V4:-.25,V5:-.28,V6:-.22},
  clue:L2(['I、II、V4–V6 等多個導程 ST 下降','aVR 上升，而且 ≥ V1','不是單一牆壁，而是整個左心室內膜下缺血'],['ST depression in many leads, such as I, II and V4–V6','ST elevation in aVR, at least as high as in V1','Not one wall: subendocardial ischemia of the whole left ventricle']),
  note:L2('這不是典型 STEMI，也不只見於左主幹：嚴重三支病變、大量失血、休克、嚴重缺氧都可能出現。先找並處理灌流與氧合問題，同時及早通報。','This is not a classic STEMI and is not specific to the left main: severe three-vessel disease, major blood loss, shock and severe hypoxia can all cause it. Look for and treat perfusion and oxygenation problems while notifying early.')},
 {id:'lad1',a:L2('LAD 近端（S1 之前）','Proximal LAD (before S1)'),h:L2('大範圍前壁 STEMI','Extensive anterior STEMI'),site:[320,240],off:['lad','s1','d1','d2'],wall:['ant','sep','hlat','apex'],
  st:{I:.04,II:-.24,V1:.2,V2:.4,V3:.45,V4:.33,V5:.03,V6:-.08},
  clue:L2(['V1–V4 上升，V1 也明顯','aVL 上升（第一對角枝 D1 受影響）','下壁 II、III、aVF 對側下降','aVR 上升、V6 下降（第一中隔枝 S1 也受影響）'],['ST elevation V1–V4, clearly including V1','aVL elevated (first diagonal, D1, involved)','Reciprocal depression in II, III, aVF','aVR elevated and V6 depressed (first septal, S1, also involved)']),
  note:L2('受影響的心肌最多，最容易出現心因性休克、新的束支阻斷、VF。先貼好去顫貼片。','The largest area of muscle is at risk. Cardiogenic shock, new bundle branch block and VF are most likely here. Put defibrillation pads on early.')},
 {id:'lad2',a:L2('LAD 中段（S1 之後、D1 之前）','Mid LAD (after S1, before D1)'),h:L2('前側壁 STEMI','Anterolateral STEMI'),site:[327,284],off:['lad','d1','d2'],wall:['ant','hlat','lat','apex'],
  st:{I:.12,II:-.06,V1:.01,V2:.26,V3:.4,V4:.4,V5:.28,V6:.16},
  clue:L2(['V2–V6 上升，V1 幾乎不動（S1 還通）','I、aVL 上升（D1 不通）','III、aVF 對側下降'],['ST elevation V2–V6 with V1 nearly flat (S1 still open)','I and aVL elevated (D1 blocked)','Reciprocal depression in III and aVF']),
  note:L2('關鍵是「下壁有沒有下降」：有下降，代表阻塞在 D1 之前。','The key question is whether the inferior leads are depressed. If they are, the blockage is before D1.')},
 {id:'lad3',a:L2('LAD 遠端（D1 之後）','Distal LAD (after D1)'),h:L2('心尖前壁 STEMI','Apical anterior STEMI'),site:[352,384],off:['ladd','d2'],wall:['apex','lat'],
  st:{I:.03,II:.08,V1:0,V2:.12,V3:.34,V4:.4,V5:.34,V6:.2},
  clue:L2(['V3–V6 上升','aVL 沒有上升','下壁沒有對側下降，甚至可能微微上升'],['ST elevation V3–V6','No elevation in aVL','No reciprocal inferior depression; there may even be slight elevation']),
  note:L2('如果 LAD 很長、繞過心尖供應下壁（wraparound LAD），前壁和下壁會同時上升。','If a long LAD wraps around the apex to supply the inferior wall (wraparound LAD), anterior and inferior leads rise together.')},
 {id:'d1',a:L2('第一對角枝（D1）','First diagonal (D1)'),h:L2('高側壁 STEMI','High lateral STEMI'),site:[368,322],off:['d1'],wall:['hlat'],
  st:{I:.12,II:-.04,V1:0,V2:.21,V3:-.02,V4:-.03,V5:0,V6:.01},
  clue:L2(['I、aVL、V2 上升','III、aVF 對側下降','上升的導程在紙上不相鄰，很容易漏看'],['ST elevation in I, aVL and V2','Reciprocal depression in III and aVF','The elevated leads are not next to each other on paper, so it is easy to miss']),
  note:L2('看到 III 下降，回頭找 aVL。只看 aVL、I 上升時，也可能是 LCx 的鈍緣枝（OM）。','If III is depressed, go back and check aVL. Elevation in I and aVL alone can also come from an obtuse marginal (OM) branch of the LCx.')},
 {id:'rca1',a:L2('RCA 近端','Proximal RCA'),h:L2('下壁＋右心室 STEMI','Inferior STEMI with right ventricular infarction'),site:[152,262],off:['rca','rcad','rvm'],wall:['inf','rvw'],
  st:{I:-.1,II:.2,V1:.12,V2:-.02,V3:-.05,V4:-.04,V5:0,V6:0,V4R:.15},
  clue:L2(['II、III、aVF 上升，III > II','I、aVL 下降','V1 上升；V4R 上升 → 右心室也受影響'],['ST elevation in II, III, aVF with III > II','Depression in I and aVL','V1 elevated and V4R elevated: the right ventricle is involved']),
  note:L2('下壁 STEMI 要加做右側導程（V4R）。右心室梗塞靠前負荷撐血壓：避免硝酸甘油，低血壓時依協議給輸液。也常合併緩脈與房室阻斷。','In inferior STEMI, record right-sided leads (V4R). An infarcted right ventricle depends on preload: avoid nitroglycerin and give fluids for hypotension per protocol. Bradycardia and AV block are common.')},
 {id:'rca2',a:L2('RCA 中遠端','Mid to distal RCA'),h:L2('下壁 STEMI','Inferior STEMI'),site:[158,410],off:['rcad'],wall:['inf'],
  st:{I:-.07,II:.18,V1:-.04,V2:-.08,V3:-.05,V4:0,V5:0,V6:.02,V4R:0},
  clue:L2(['II、III、aVF 上升，III > II','aVL 對側下降（常常最早出現）','V4R 沒有上升 → 右心室沒事'],['ST elevation in II, III, aVF with III > II','Reciprocal depression in aVL (often the first sign)','V4R not elevated: the right ventricle is spared']),
  note:L2('RCA 多半供應 AV node，所以下壁梗塞常見第一度、Mobitz I 等房室阻斷，通常對 atropine 有反應。','The RCA usually supplies the AV node, so first-degree and Mobitz I block are common in inferior MI and usually respond to atropine.')},
 {id:'lcx',a:L2('LCx（左迴旋枝）','LCx (left circumflex)'),h:L2('下側後壁 STEMI','Inferolateral-posterior STEMI'),site:[404,234],off:['lcx','om','pl'],wall:['inf','lat','post'],
  st:{I:.04,II:.2,V1:-.08,V2:-.16,V3:-.12,V4:0,V5:.12,V6:.18,V7:.14,V8:.13,V9:.1},
  clue:L2(['II、III、aVF 上升，II ≥ III','I 沒有下降，V5–V6 也上升','V1–V3 下降 → 加做 V7–V9'],['ST elevation in II, III, aVF with II ≥ III','No depression in I, and V5–V6 are elevated','V1–V3 depressed: record V7–V9']),
  note:L2('RCA 或 LCx？比 III 和 II 誰高，再看 I 有沒有下降。','RCA or LCx? Compare III with II, then check whether lead I is depressed.')},
 {id:'post',a:L2('LCx 遠端／後側枝','Distal LCx or posterolateral branch'),h:L2('單獨後壁 STEMI','Isolated posterior STEMI'),site:[446,346],off:['pl'],wall:['post'],tall:true,
  st:{I:0,II:.02,V1:-.11,V2:-.24,V3:-.24,V4:-.11,V5:0,V6:.03,V7:.09,V8:.12,V9:.1},
  clue:L2(['標準 12 導程「沒有」ST 上升','V1–V3 水平下降，R 波變高、T 波向上','V7–V9 上升 ≥ 0.5 mm 就能確認'],['The standard 12 leads show NO ST elevation','V1–V3: horizontal depression, tall R, upright T','Elevation ≥ 0.5 mm in V7–V9 confirms it']),
  note:L2('V1–V3 是從前面看後壁，等於把圖倒過來看。胸痛＋V1–V3 下降，不要只當成缺血，把電極移到背後再做一張。','V1–V3 look at the posterior wall from the front, so you see it upside down. With chest pain and V1–V3 depression, do not settle for "ischemia": move the electrodes to the back and record again.')}
];
const NORMCASE={id:'norm',a:L2('沒有阻塞','No blockage'),h:L2('正常 12 導程','Normal 12-lead'),off:[],wall:[],st:{},clue:L2(['所有導程的 ST 都在基線上','R 波從 V1 到 V4–V5 逐漸變高','aVR 全部向下是正常的'],['ST sits on the baseline in every lead','R waves grow from V1 to V4–V5','aVR is normally all negative']),note:L2('在左邊的心臟上點一個位置放血栓，看哪些導程會變。','Tap a point on the heart to place a clot and see which leads change.')};
const WALLS={sep:[L2('中隔','Septal'),['V1','V2']],ant:[L2('前壁','Anterior'),['V3','V4']],lat:[L2('側壁','Lateral'),['V5','V6','I','aVL']],inf:[L2('下壁','Inferior'),['II','III','aVF']],rvw:[L2('右心室','Right ventricle'),['V4R']],post:[L2('後壁','Posterior'),['V7','V8','V9']]};
const WALLART={sep:'LAD',ant:'LAD',lat:L2('LAD 或 LCx','LAD or LCx'),inf:L2('RCA（多數）或 LCx','RCA (usually) or LCx'),rvw:L2('RCA 近端','Proximal RCA'),post:L2('LCx 或 RCA','LCx or RCA')};
const COR={
 rca:'M246 214C190 222 138 254 130 318C129 344 134 366 146 390',rcad:'M146 390C178 432 240 470 330 500',rvm:'M131 344C160 366 194 384 226 390',
 lm:'M282 214L318 221',lad:'M318 221C319 262 325 306 342 352',ladd:'M342 352C356 396 376 446 400 496',s1:'M322 262C312 276 304 288 300 304',d1:'M329 304C356 312 386 326 412 350',d2:'M346 364C370 374 396 392 416 416',
 lcx:'M318 221C364 212 420 232 440 282C444 296 446 308 447 320',om:'M436 270C444 300 440 330 430 356',pl:'M447 320C452 356 448 396 438 430'
};
const DSTREAM={lad:['lad','ladd']};
const WREG={ant:[352,330,74,110],sep:[306,330,44,110],hlat:[412,300,62,66],lat:[432,390,48,90],apex:[392,476,76,56],inf:[262,476,150,46],rvw:[166,390,92,96],post:[452,372,34,110]};
function coronaryHeart(id){
  const tube=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="${w*.28}" transform="translate(${-w*.2} 0)"/>`;
  return `<svg id="${id}" class="gheart" viewBox="40 20 460 520" role="group" aria-label="${L2('冠狀動脈圖，可點選阻塞位置','Coronary artery map; tap a point to block it')}">
  <defs><radialGradient id="${id}-w" cx=".36" cy=".22" r=".95"><stop offset="0" stop-color="#c98a8f"/><stop offset=".5" stop-color="#8d4a56"/><stop offset="1" stop-color="#43202c"/></radialGradient>
  <filter id="${id}-b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter><clipPath id="${id}-s"><path d="${SIL}"/></clipPath></defs>
  <g opacity=".92">${tube('M158 205L154 74','#4a74a8',34)}${tube('M146 376L142 520','#4a74a8',32)}${tube('M250 226C240 150 252 92 306 88C352 86 366 116 366 158','#b3485e',38)}${tube('M276 92L270 44','#b3485e',12)}${tube('M306 88L306 40','#b3485e',12)}${tube('M334 92L344 46','#b3485e',12)}${tube('M300 226C304 186 326 158 368 146L440 132','#5b86bb',30)}</g>
  <path d="${SIL}" fill="url(#${id}-w)" stroke="#f3cdd2" stroke-opacity=".5" stroke-width="2.5"/>
  <g clip-path="url(#${id}-s)"><g filter="url(#${id}-b)">${Object.keys(WREG).map(k=>{const r=WREG[k];return `<ellipse data-wall="${k}" cx="${r[0]}" cy="${r[1]}" rx="${r[2]}" ry="${r[3]}" fill="#1b0f2e" opacity="0"/>`;}).join('')}</g></g>
  <path d="M118 256C126 226 150 206 186 200" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/>
  <g fill="none" stroke-linecap="round">${Object.keys(COR).map(k=>`<path data-v="${k}" d="${COR[k]}" stroke="#ff5a5f" stroke-width="${/^(rca|lm|lad|lcx)$/.test(k)?8:/^(ladd|rcad)$/.test(k)?6.5:4.5}" ${/^(pl)$/.test(k)?'stroke-dasharray="9 6"':''}/>`).join('')}</g>
  <g class="gl"><text x="112" y="300" text-anchor="end">RCA</text><text x="296" y="396" text-anchor="end">LAD</text><text x="452" y="236" text-anchor="start">LCx</text><text x="420" y="372" text-anchor="start">D1</text><text x="286" y="322" text-anchor="end">S1</text></g>
  <g>${CASES.map(c=>`<g class="clot" data-case="${c.id}" tabindex="0" role="button" aria-label="${c.a}" transform="translate(${c.site[0]} ${c.site[1]})"><circle r="24" fill="transparent"/><circle class="d" r="8.5" fill="#fff" stroke="#c81d3a" stroke-width="3.5"/></g>`).join('')}</g></svg>`;
}
function stFlag(ld,v){const up=(ld==='V2'||ld==='V3')?.2:(/^V4R|V[789]$/.test(ld)?.05:.1);return v>=up-.005?1:v<=-.05?-1:0;}
/* 12-lead sheet. o:{case,extra,hl:[leads],g,plain} */
function draw12(cv,o){
  const w=cv.clientWidth;if(!w)return;const cols=w>=680?4:2,dur=cols===4?2.5:1.9;const cw=w/cols,mm=cw/(dur*25),rh=Math.round(mm*(cols===4?25:23));
  let list=LEADS12.slice();if(cols===2)list=['I','V1','II','V2','III','V3','aVR','V4','aVL','V5','aVF','V6'];if(o.extra)list=list.concat(XL);
  const rows=Math.ceil(list.length/cols);const {c}=fitCanvas(cv,rows*rh);c.fillStyle=tok('--paper');c.fillRect(0,0,w,rows*rh);mmPaper(c,0,0,w,rows*rh,mm);
  const st=o.case.st||{},rr=.8,ev={p:[],q:[],rr,st,tall:o.case.tall,g:o.g||1};for(let t=.22;t<dur+.3;t+=rr){ev.p.push(t-.16);ev.q.push({t,k:'norm'});}
  list.forEach((ld,i)=>{const x=(i%cols)*cw,y=Math.floor(i/cols)*rh,v=stOf(st,ld),f=o.plain?0:stFlag(ld,v);
    if((o.hl&&o.hl.includes(ld))||f){c.fillStyle=(o.hl||f>0)?tok('--accent'):tok('--k');c.globalAlpha=.13;c.fillRect(x+1,y+1,cw-2,rh-2);c.globalAlpha=1;}
    c.save();c.beginPath();c.rect(x,y,cw,rh);c.clip();traceLead(c,ev,ld,x,cw/dur,mm*10,y+rh*(ld==='V2'||ld==='V3'||ld==='V1'?.52:.64),0,dur,tok('--trace'),1.7);c.restore();
    const col=f>0?tok('--accent'):f<0?tok('--k'):tok('--ink');c.font='700 13px '+tok('--f-body');const lab=ld+(f>0?' ↑':f<0?' ↓':'');const tw=c.measureText(lab).width;
    c.fillStyle=tok('--paper');c.fillRect(x+4,y+3,tw+8,18);c.fillStyle=col;c.fillText(lab,x+8,y+17);
    if(i%cols){c.strokeStyle=tok('--grid-ma');c.lineWidth=1.5;c.beginPath();c.moveTo(x+.5,y);c.lineTo(x+.5,y+rh);c.stroke();}
    if(i>=cols){c.strokeStyle=tok('--grid-ma');c.beginPath();c.moveTo(x,y+.5);c.lineTo(x+cw,y+.5);c.stroke();}});
}

/* ===================== 6. Page markup ===================== */
const SUP=`<span class="supp">${L2('講義外補充','Beyond the handout')}</span>`;
const seg=(id,items,cur,lab)=>`<div class="seg" id="${id}" role="group" aria-label="${lab}">${items.map(([v,t])=>`<button data-v="${v}" aria-pressed="${v===cur}">${t}</button>`).join('')}</div>`;
const sec=(id,min,title,body)=>`<div class="sec" data-sec="${id}" data-min="${min}"><div class="sech"><h3>${title}</h3></div>${body}</div>`;
const rcard=(rid,seed)=>`<div class="rstrip" data-rid="${rid}" data-seed="${seed}"></div><div class="grid2e"><div class="prose"><p>${RH[rid].why}</p><div class="ems" data-ems="${rid}"></div></div><div class="jtable" data-rid="${rid}"></div></div>`;
const labH=glassHeart({}),heroH=glassHeart({labels:false});
const HTML_LAB=`<section class="view" id="v-lab" data-view="lab" hidden>
 <div class="head"><span class="eyebrow">${L2('心臟實驗室','Heart lab')}</span><h2>${L2('切斷一條線路，看心電圖怎麼變','Cut one wire and watch the ECG change')}</h2>
 <p class="lede">${L2('左邊的心臟和下方的心電圖同步。先看一次正常心跳，再把電路切在不同位置，自己推出每一種傳導阻斷的長相。','The heart and the ECG below it run on the same clock. Watch a normal beat, then cut the wiring at different points and work out what each conduction block looks like.')}</p></div>
 <div class="sec" data-sec="lab-cut" data-min="12" style="border-top:0;padding-top:0"><div class="sech"><h3>${L2('傳導系統實驗台','Conduction workbench')}</h3></div>
 <div class="stripbar">${seg('lbMode',[['cut',L2('切斷線路','Cut a wire')],['find',L2('找位置','Find it')]],'cut',L2('模式','Mode'))}
  <button class="btn" id="lbPlay" aria-pressed="true"></button>${seg('lbSpd',[['0.2',L2('慢','Slow')],['0.45',L2('中','Medium')],['1',L2('實際速度','Real time')]],'0.45',L2('播放速度','Speed'))}<button class="btn" id="lbLab" aria-pressed="true">${L2('標籤','Labels')}</button></div>
 <div class="labgrid"><div class="stage">${labH.svg}<div class="stagekey"><span><i style="background:#ffd36b"></i>${L2('電流前緣','Wave front')}</span><span><i style="background:#f0596f"></i>${L2('去極化、收縮中','Depolarized, contracting')}</span><span><i style="background:#3fc4a2"></i>${L2('再極化','Recovering')}</span></div></div>
  <div class="labside"><div id="lbCutBox"><h4>${L2('切在哪裡？','Where do you cut?')}</h4><div class="chips big" id="lbChips"></div><div class="card" id="lbInfo"></div></div>
   <div id="lbFindBox" hidden><div class="card"><p class="muted">${L2('在心臟上點出這個構造','Tap this structure on the heart')}</p><p class="findq" id="lbQ"></p><div id="lbFb" aria-live="polite"></div><p class="score" id="lbScore"></p><button class="btn" id="lbSkip">${L2('下一題','Next')}</button></div></div></div></div>
 <div class="paper"><canvas id="lbCv" aria-label="${L2('與心臟同步的三個導程','Three leads in sync with the heart')}"></canvas></div>
 <p class="readout">${L2('在心電圖上點一下或拖曳，就能停在那一瞬間，看電流走到哪裡。','Tap or drag on the ECG to stop at that instant and see where the current is.')}</p></div>
 ${sec('lab-bbb',5,L2('束支阻斷：只看 V1 和 V6','Bundle branch block: just V1 and V6'),`<p class="lede">${SUP}${L2('QRS ≥ 0.12 秒、前面有正常 P 波，就去看 V1 的<b>最後一段</b>往哪裡走：向上是右束支，向下是左束支。因為最後才啟動的那一側，決定了 QRS 的結尾方向。','If the QRS is ≥ 0.12 s with a normal P before it, look at which way the <b>last part</b> of V1 points: up means right bundle, down means left bundle. The side activated last decides how the QRS ends.')}</p><div class="paper"><canvas id="lbBbb" aria-label="${L2('正常、RBBB、LBBB 的 V1 與 V6 比較','V1 and V6 in normal conduction, RBBB and LBBB')}"></canvas></div>`)}
 ${sec('lab-avtree',4,L2('房室阻斷：三個問題就分得出來','AV block: three questions sort them out'),`<div class="card"><div class="tree"><div class="q">${L2('1. 每個 P 後面都有 QRS 嗎？','1. Does every P have a QRS?')}</div><div class="br"><div class="leaf"><b>${L2('有，但 PR > 0.20 秒','Yes, but PR > 0.20 s')}</b>${L2('第一度','First degree')}</div><div class="leaf"><b>${L2('有些沒有','Some do not')}</b>${L2('往下看','Go on')} ↓</div></div>
  <div class="q">${L2('2. P 和 QRS 之間還有固定關係嗎？','2. Are P and QRS still related?')}</div><div class="br"><div class="leaf"><b>${L2('完全沒有，各走各的','Not at all, each runs alone')}</b>${L2('第三度（完全阻斷）','Third degree (complete)')}</div><div class="leaf"><b>${L2('有','Yes')}</b>${L2('第二度，往下看','Second degree, go on')} ↓</div></div>
  <div class="q">${L2('3. 掉拍之前，PR 有變長嗎？','3. Does the PR lengthen before the dropped beat?')}</div><div class="br"><div class="leaf"><b>${L2('越來越長','Yes, longer each time')}</b>Mobitz I</div><div class="leaf"><b>${L2('完全固定','No, constant')}</b>${L2('Mobitz II（危險）','Mobitz II (dangerous)')}</div></div></div></div>
  <p class="fn">${L2('如果剛好是 2:1 傳導，只看得到一個 PR，分不出是第一型還是第二型；QRS 寬比較像第二型，處置上先當成危險的來準備。','With 2:1 conduction you only ever see one PR, so type I and type II cannot be told apart. A wide QRS favors type II; prepare for the dangerous one.')}</p>`)}
 ${sec('lab-avb1',3,RH.avb1.zh,rcard('avb1',201))}${sec('lab-avb2a',4,L2('第二度房室阻斷 第一型（Mobitz I）','Second-degree AV block, type I (Mobitz I)'),rcard('avb2a',212))}${sec('lab-avb2b',4,L2('第二度房室阻斷 第二型（Mobitz II）','Second-degree AV block, type II (Mobitz II)'),rcard('avb2b',223))}${sec('lab-avb3',4,RH.avb3.zh,rcard('avb3',236))}
 <nav class="unitnav"><a href="#u8">← ${L2('單元 8','Unit 8')}</a><a href="#stemi">${L2('12 導程與 STEMI','12-lead and STEMI')} →</a></nav></section>`;
const HTML_STEMI=`<section class="view" id="v-stemi" data-view="stemi" hidden>
 <div class="head"><span class="eyebrow">${L2('12 導程與 STEMI','12-lead and STEMI')}</span><h2>${L2('塞住一條血管，看哪些導程會說話','Block an artery and see which leads speak up')}</h2>
 <p class="lede">${SUP}${L2('每個導程都從固定方向看心臟的一面牆。知道血管供應哪面牆，就能從 ST 變化反推阻塞的位置。','Each lead looks at one wall of the heart from a fixed direction. Know which artery feeds which wall, and you can work back from the ST changes to the blockage.')}</p></div>
 <div class="sec" data-sec="st-map" data-min="12" style="border-top:0;padding-top:0"><div class="sech"><h3>${L2('放一個血栓','Place a clot')}</h3></div>
 <div class="labgrid"><div class="stage">${coronaryHeart('corH')}</div><div class="labside"><div class="chips big" id="stChips"></div><div class="card" id="stInfo"></div></div></div>
 <div class="stripbar"><button class="btn" id="stX" aria-pressed="false">${L2('加做 V4R、V7–V9','Add V4R, V7–V9')}</button><button class="btn" id="stFlag" aria-pressed="true">${L2('標出 ST 變化','Mark ST changes')}</button><span class="readout">${L2('↑ 紅＝ST 上升　↓ 藍＝ST 下降','↑ red = ST elevation, ↓ blue = ST depression')}</span></div>
 <div class="paper"><canvas id="stCv" aria-label="${L2('模擬 12 導程心電圖','Simulated 12-lead ECG')}"></canvas></div></div>
 ${sec('st-wall',5,L2('導程看哪一面牆','Which wall each lead sees'),`<div class="chips big" id="wlChips"></div><div class="grid2e"><div class="card" id="wlInfo"></div><div class="card"><div class="wallgrid" id="wlGrid"></div></div></div>`)}
 ${sec('st-crit',4,L2('STEMI 的門檻','STEMI thresholds'),`<div class="grid2e"><div class="card tscroll"><table class="jt"><thead><tr><th>${L2('導程（相鄰 2 個以上，量 J point）','Leads (2 or more contiguous, at the J point)')}</th><th>${L2('ST 上升','ST elevation')}</th></tr></thead><tbody><tr><td>${L2('V2–V3，男性 ≥ 40 歲','V2–V3, men ≥ 40 years')}</td><td class="mono">≥ 2 mm</td></tr><tr><td>${L2('V2–V3，男性 < 40 歲','V2–V3, men < 40 years')}</td><td class="mono">≥ 2.5 mm</td></tr><tr><td>${L2('V2–V3，女性','V2–V3, women')}</td><td class="mono">≥ 1.5 mm</td></tr><tr><td>${L2('其他標準導程','All other standard leads')}</td><td class="mono">≥ 1 mm</td></tr><tr><td>${L2('V7–V9、V3R–V4R','V7–V9, V3R–V4R')}</td><td class="mono">≥ 0.5 mm</td></tr></tbody></table></div>
  <div class="prose"><p><b>${L2('判讀時的四個習慣','Four habits when reading')}</b></p><ul><li>${L2('找到上升，就去找對側下降；有對側變化更支持 STEMI。','When you find elevation, look for reciprocal depression. It makes STEMI more likely.')}</li><li>${L2('下壁上升，加做 V4R。','Inferior elevation: add V4R.')}</li><li>${L2('V1–V3 下降，加做 V7–V9。','V1–V3 depression: add V7–V9.')}</li><li>${L2('第一張正常不能排除。症狀持續就重複做。','A normal first ECG does not rule it out. Repeat it while symptoms continue.')}</li></ul><p class="fn">${L2('其他也會讓 ST 上升的情況：LBBB、心室節律、左心室肥厚、心包膜炎、早期再極化、高血鉀。門檻依第四版心肌梗塞通用定義；實際通報標準依所屬單位協議。','Other causes of ST elevation: LBBB, ventricular rhythms, left ventricular hypertrophy, pericarditis, early repolarization, hyperkalemia. Thresholds follow the Fourth Universal Definition of MI; use your local activation criteria.')}</p></div></div>`)}
 ${sec('st-quiz',8,L2('猜血管','Name the artery'),`<div class="controls" style="justify-content:space-between"><p>${L2('看 12 導程，選出最可能的阻塞位置。','Read the 12-lead and pick the most likely site of blockage.')}</p><span class="score" id="sqScore">0 / 0</span></div><div class="paper"><canvas id="sqCv" aria-label="${L2('猜血管題目','Name the artery question')}"></canvas></div><div class="qopts" id="sqOpts"></div><div id="sqFb" aria-live="polite"></div><div class="controls"><button class="btn primary" id="sqNext" hidden>${L2('下一題','Next')}</button></div>`)}
 <p class="fn">${L2('定位規則參考：Bayés de Luna 等（ST 變化與阻塞部位）','Localization rules from: Bayés de Luna et al. (ST changes and site of occlusion)')} <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6931954">PMC6931954</a>${L2('；',"; ")}<a href="https://litfl.com/anterior-myocardial-infarction-ecg-library/">LITFL ECG Library</a>${L2('。冠狀動脈分布因人而異（這個 3D 模型是右優勢型，後側枝由 RCA 供應），這是推論，不是確診。','. Coronary anatomy varies between people (this 3D model is right-dominant, so the RCA feeds the posterolateral branches), so this is inference, not a diagnosis.')}</p>
 <nav class="unitnav"><a href="#lab">← ${L2('心臟實驗室','Heart lab')}</a><a href="#practice">${L2('判讀練習','Guided practice')} →</a></nav></section>`;

(function inject(){
  document.getElementById('v-practice').insertAdjacentHTML('beforebegin',HTML_LAB+HTML_STEMI);
  document.querySelector('.tabs a[href="#practice"]').insertAdjacentHTML('beforebegin',`<a href="#lab">${L2('實驗室','Heart lab')}</a><a href="#stemi">${L2('12 導程','12-lead')}</a><span class="sep"></span>`);
  document.querySelector('.units').insertAdjacentHTML('afterbegin',`<a class="unit new" href="#lab"><span class="un">${L2('新增 · 互動','New · Interactive')}</span><b>${L2('心臟實驗室','Heart lab')}</b><span class="d">${L2('切斷傳導線路，看心電圖怎麼變；房室阻斷、束支阻斷、找位置','Cut the wiring and watch the ECG change; AV block, bundle branch block, find-it drill')}</span></a><a class="unit new" href="#stemi"><span class="un">${L2('新增 · 互動','New · Interactive')}</span><b>${L2('12 導程與 STEMI','12-lead and STEMI')}</b><span class="d">${L2('在冠狀動脈放血栓，看 12 導程變化；9 種阻塞位置與猜血管','Place a clot in a coronary artery and read the 12-lead; 9 sites and an artery quiz')}</span></a>`);
  const hero=document.querySelector('#v-map .hero');hero.classList.add('withheart');
  hero.querySelector('.head').insertAdjacentHTML('afterend',`<a class="stage herostage" href="#lab" aria-label="${L2('進入心臟實驗室','Open the heart lab')}">${heroH.svg}<span class="stagecta">${L2('進入心臟實驗室','Open the heart lab')} →</span></a>`);
})();

/* ===================== 7. Behaviour ===================== */
function labPre(){ /* before the page binds its own widgets */
  OPTS.reg.push(['g_group',L2('成組出現：跳幾下就掉一下','Grouped: a few beats, then a dropped one')]);
  OPTS.pm.push(['p_extra',L2('形狀正常，但有些 P 後面沒有 QRS','Normal shape, but some P waves have no QRS after them')]);
  OPTS.pr.push(['pr_long',L2('> 0.20 秒，固定','> 0.20 s, constant')],['pr_inc',L2('逐漸變長，直到掉一個 QRS','Lengthens until a QRS drops')],['pr_var',L2('P 和 QRS 各走各的，PR 不固定','P and QRS unrelated, PR varies')]);
  OPTS.origin.push(['o_block',L2('SA node 正常，但房室之間傳導受阻','SA node is normal, but AV conduction is blocked')]);
  Object.assign(EXPL,{
   g_group:L2('心跳一組一組出現，組與組之間有空檔：有規律地掉拍，想到第二度房室阻斷。','Beats come in groups with gaps between them. Beats dropping in a pattern suggest second-degree AV block.'),
   p_extra:L2('P 波形狀正常、間距規則，代表 SA node 沒問題；但有些 P 後面沒有 QRS，表示電流在往心室的路上被擋住。','The P waves are normal and evenly spaced, so the SA node is fine. Some have no QRS, so the impulse is being stopped on its way to the ventricles.'),
   pr_long:L2('PR 固定超過 0.20 秒（5 小格）：電流在 AV node 延遲太久，但每次都過得去。','PR constant at more than 0.20 s (5 small squares): the impulse is held too long in the AV node but always gets through.'),
   pr_inc:L2('PR 一下比一下長，最後一個 P 傳不下去：典型的 AV node 疲乏現象（Wenckebach）。','The PR grows with each beat until one P is not conducted: the AV node tiring (Wenckebach).'),
   pr_var:L2('PR 忽長忽短、沒有規則，因為 P 和 QRS 根本沒有關係，只是剛好排在附近。','The PR is random because the P waves and QRS complexes are unrelated; they only happen to fall near each other.'),
   o_block:L2('起點仍是 SA node（P 正常且規則），問題出在往心室的傳導：可能在 AV node，也可能在 His 以下。','The origin is still the SA node (normal, regular P waves). The problem is conduction to the ventricles, in the AV node or below the His bundle.')});
  ORIGIN_HL.o_block={on:['av','his']};
  UNITN.lab=L2('心臟實驗室（補充）','Heart lab (extra)');UNITN.stemi=L2('12 導程與 STEMI（補充）','12-lead and STEMI (extra)');
}
const LB={i:0,t:0,play:true,spd:.45,mode:'cut',sc:null,ev:null,R:null,q:null,ok:0,n:0,lock:false};
const FIND=[['sa','SA node'],['av','AV node'],['his','Bundle of His'],['rbb',L2('右束支','Right bundle branch')],['lbb',L2('左束支','Left bundle branch')],['bach','Bachmann bundle'],['ra',L2('右心房','Right atrium')],['la',L2('左心房','Left atrium')],['rv',L2('右心室','Right ventricle')],['lv',L2('左心室','Left ventricle')]];
const FTXT={sa:L2('右心房上方、靠近上腔靜脈。','High in the right atrium, near the superior vena cava.'),av:L2('右心房下方、心房中隔旁，是心房通往心室的唯一通道。','Low in the right atrium beside the septum; the only route from atria to ventricles.'),his:L2('從 AV node 往下穿進心室中隔的一小段。','The short segment from the AV node into the ventricular septum.'),rbb:L2('沿心室中隔的右側往下，到右心室。','Runs down the right side of the septum to the right ventricle.'),lbb:L2('沿心室中隔的左側，很快分成前、後分支。','On the left side of the septum; soon splits into anterior and posterior fascicles.'),bach:L2('從右心房橫跨到左心房，讓兩個心房一起收縮。','Crosses from right to left atrium so both contract together.'),ra:L2('畫面左上：患者的右邊在你的左邊。','Upper left of the picture: the patient\'s right is on your left.'),la:L2('畫面右上，接肺靜脈。','Upper right of the picture, receiving the pulmonary veins.'),rv:L2('畫面左下，心肌較薄。','Lower left of the picture, with a thinner wall.'),lv:L2('畫面右下，心肌最厚，形成心尖。','Lower right of the picture; thickest wall, forming the apex.')};
function labStrip(){
  const cv=$('#lbCv'),w=cv.clientWidth;if(!w)return;const dur=w<560?4:6,mm=w/(dur*25),rh=Math.round(mm*23),lds=LB.sc.off==='laf'?['I','II','aVF']:['II','V1','V6'];LB.dur=dur;
  const key=[LB.i,w,document.documentElement.dataset.theme,tok('--paper')].join();
  const h=rh*3;if(LB.key!==key){LB.key=key;const mk=()=>{const b=document.createElement('canvas'),d=window.devicePixelRatio||1;b.width=Math.round(w*d);b.height=Math.round(h*d);const x=b.getContext('2d');x.scale(d,d);return [b,x];};
    const paint=(x,col,lw)=>lds.forEach((l,i)=>{x.save();x.beginPath();x.rect(0,i*rh,w,rh);x.clip();traceLead(x,LB.ev,l,0,w/dur,mm*10,i*rh+rh*(l==='V1'||(LB.sc.off==='laf'&&l!=='I')?.46:.66),0,dur,col,lw);x.restore();});
    const [b0,x0]=mk();x0.fillStyle=tok('--paper');x0.fillRect(0,0,w,h);mmPaper(x0,0,0,w,h,mm);paint(x0,tok('--trace-dim'),1.4);
    const [b1,x1]=mk();paint(x1,tok('--trace'),2);LB.b0=b0;LB.b1=b1;fitCanvas(cv,h);}
  const d=window.devicePixelRatio||1,c=cv.getContext('2d'),x=LB.t/dur*w;c.setTransform(1,0,0,1,0,0);c.drawImage(LB.b0,0,0);const px=Math.max(1,Math.round(x*d));c.drawImage(LB.b1,0,0,px,LB.b1.height,0,0,px,LB.b1.height);c.setTransform(d,0,0,d,0,0);
  c.fillStyle=tok('--accent');c.fillRect(x-1,0,2,h);c.font='700 13px '+tok('--f-body');lds.forEach((l,i)=>{c.fillStyle=tok('--paper');c.fillRect(4,i*rh+3,c.measureText(l).width+8,18);c.fillStyle=tok('--ink');c.fillText(l,8,i*rh+17);});
}
function labPick(i){
  const b=BLK[i];LB.i=i;LB.sc=b.sc();LB.ev=evOf(LB.sc);LB.t=0;LB.key='';heartCut(LB.R,LB.sc.cut);LB.mark(i);
  $('#lbInfo').innerHTML=`<h3>${b.h}</h3><ul class="see">${b.see.map(x=>`<li>${x}</li>`).join('')}</ul><p>${b.why}</p>${b.ems?`<div class="ems"><b>${L2('到院前重點：','Prehospital key points: ')}</b>${b.ems}</div>`:''}${b.rid?`<p style="margin-top:10px"><button class="btn sm" id="lbPr">${L2('用六步驟判讀這種心律','Practice this rhythm in 6 steps')} →</button></p>`:''}`;
  const p=$('#lbPr');if(p)p.onclick=()=>{location.hash='practice';setTimeout(()=>prLoad(b.rid,null,false),30);};labFrame();
}
function labFrame(){heartAt(LB.R,LB.sc,LB.t);labStrip();}
function labPlay(v){LB.play=v;const b=$('#lbPlay');b.textContent=v?L2('暫停','Pause'):L2('播放','Play');b.setAttribute('aria-pressed',String(v));}
function findNext(){let k;do{k=FIND[Math.random()*FIND.length|0];}while(LB.q&&k[0]===LB.q[0]);LB.q=k;LB.lock=false;$('#lbQ').textContent=k[1];$('#lbFb').innerHTML='';$('#lbScore').textContent=`${LB.ok} / ${LB.n}`;$$('.hits [data-hit]',LB.R.svg).forEach(e=>e.classList.remove('yes','no'));if(LB.R.v3){LB.R.v3.tint=null;LB.R.v3.ring(null);LB.R.v3.draw();}}
function labMode(m){LB.mode=m;setPressed($('#lbMode'),m);const f=m==='find';$('#lbFindBox').hidden=!f;$('#lbCutBox').hidden=f;$('.hits',LB.R.svg).style.display=f?'':'none';if(LB.R.v3){LB.R.v3.tint=null;LB.R.v3.ring(null);}
  const on=!f&&$('#lbLab').getAttribute('aria-pressed')==='true';$('.gl',LB.R.svg).style.display=on?'':'none';if(LB.R.v3){LB.R.v3.showLab=on;if(f)LB.R.v3.turn(0,0);}if(f){LB.keep=LB.i;labPick(0);findNext();}else if(LB.keep)labPick(LB.keep);}
function hitLayer(){
  const h=(k,el)=>el.replace('/>',` data-hit="${k}"/>`);
  $('.hits',LB.R.svg).innerHTML=['ra','la','rv','lv'].map(k=>`<g clip-path="url(#${labH.id}-sil)">${h(k,`<polygon points="${k==='rv'?'50,352 252,320 284,344 336,430 372,494 372,560 50,560':HV.reg[k].poly}"/>`)}</g>`).join('')
   +h('bach',`<path class="ln" d="${HV.seg.bach}"/>`)+h('rbb',`<path class="ln" d="${HV.seg.rbb}"/>`)+h('lbb',`<path class="ln" d="M294 354L304 374M304 374C336 388 380 392 426 332M304 374C324 412 356 456 394 486"/>`)+h('his',`<path class="ln" d="M260 317L284 343"/>`)+h('sa','<circle cx="160" cy="218" r="20"/>')+h('av','<circle cx="250" cy="305" r="15"/>');
  $$('[data-hit]',LB.R.svg).forEach(e=>e.addEventListener('click',()=>{const k=e.dataset.hit;if(!findTap(k))return;$$(`[data-hit="${LB.q[0]}"]`,LB.R.svg).forEach(x=>x.classList.add('yes'));if(k!==LB.q[0])e.classList.add('no');}));
}
function findTap(k,x,y){
  if(LB.lock||LB.mode!=='find'||!k)return false;LB.lock=true;LB.n++;const ok=k===LB.q[0];if(ok)LB.ok++;
    $('#lbFb').innerHTML=`<div class="fb ${ok?'ok':'no'}"><strong>${ok?L2('正確','Correct'):L2('你點到的是','You tapped: ')+FIND.find(f=>f[0]===k)[1]}</strong>${FTXT[LB.q[0]]}</div>`;$('#lbScore').textContent=`${LB.ok} / ${LB.n}`;
  const v=LB.R.v3;if(v){const a=LB.q[0],T={},rg=[];if(/^(ra|la|rv|lv)$/.test(a))T[a]=[.15,.95,.65];else rg.push([a,'yes']);if(!ok){if(/^(ra|la|rv|lv)$/.test(k))T[k]=[1.,.2,.35];else rg.push([k,'no']);}v.tint=T;v.ring(rg);v.draw();}
  return true;
}
function bbbDraw(){
  const cv=$('#lbBbb'),w=cv.clientWidth;if(!w)return;const cols=3,cw=w/cols,dur=w<560?.75:1.5,mm=cw/(dur*25),rh=Math.round(mm*24);const {c}=fitCanvas(cv,rh*2+26);c.fillStyle=tok('--paper');c.fillRect(0,0,w,rh*2+26);mmPaper(c,0,26,w,rh*2,mm);
  [['norm',L2('正常','Normal')],['rbbb','RBBB'],['lbbb','LBBB']].forEach(([k,n],i)=>{const ev={p:[],q:[],rr:.8};for(let t=.24;t<dur;t+=.8){ev.p.push(t-.16);ev.q.push({t,k});}
    c.fillStyle=tok('--ink');c.font='700 14px '+tok('--f-body');c.fillText(n,i*cw+8,18);
    ['V1','V6'].forEach((l,j)=>{const y=26+j*rh;c.save();c.beginPath();c.rect(i*cw,y,cw,rh);c.clip();traceLead(c,ev,l,i*cw,cw/dur,mm*10,y+rh*(j?.66:.46),0,dur,tok('--trace'),2);
      if(k!=='norm'){for(const q of ev.q){const xa=i*cw+(q.t+.068)*cw/dur,xb=i*cw+(q.t+.145)*cw/dur;c.fillStyle=tok('--accent');c.globalAlpha=.16;c.fillRect(xa,y,xb-xa,rh);c.globalAlpha=1;}}c.restore();
      c.font='700 12px '+tok('--f-body');c.fillStyle=tok('--muted');c.fillText(l,i*cw+8,y+15);});
    if(i){c.strokeStyle=tok('--grid-ma');c.lineWidth=2;c.beginPath();c.moveTo(i*cw,0);c.lineTo(i*cw,rh*2+26);c.stroke();}});
}
const ST={c:NORMCASE,x:false,f:true},SQ={ok:0,n:0,c:null,a:null,g:1,bag:[],opts:[]};
const STL=[NORMCASE,...CASES];
function stDraw(){draw12($('#stCv'),{case:ST.c,extra:ST.x,plain:!ST.f});}
function stPick(i){
  const c=STL[i];ST.c=c;ST.mark(i);const s=$('#corH');const off=new Set(c.off.flatMap(v=>DSTREAM[v]||[v]));
  $$('[data-v]',s).forEach(e=>{const o=off.has(e.dataset.v);e.setAttribute('stroke',o?'#6f6a78':'#ff5a5f');});
  $$('[data-wall]',s).forEach(e=>e.setAttribute('opacity',c.wall.includes(e.dataset.wall)?'.78':'0'));$$('.clot',s).forEach(e=>e.classList.toggle('on',e.dataset.case===c.id));st3(true);
  if(['rca1','rca2','lcx','post'].includes(c.id)&&!ST.x){ST.x=true;$('#stX').setAttribute('aria-pressed','true');}
  $('#stInfo').innerHTML=`<p class="muted">${c.a}</p><h3>${c.h}</h3><ul class="see">${c.clue.map(x=>`<li>${x}</li>`).join('')}</ul><div class="note">${c.note}</div>`;stDraw();
}
function wlPick(k){const [n,l]=WALLS[k];$('#wlInfo').innerHTML=`<h3>${n}</h3><dl class="facts"><dt>${L2('看這些導程','Leads')}</dt><dd><b>${l.join(L2('、',', '))}</b></dd><dt>${L2('常見血管','Usual artery')}</dt><dd>${WALLART[k]}</dd></dl>`;
  $('#wlGrid').innerHTML=[...LEADS12,...XL].map(x=>`<span class="${l.includes(x)?'on':''}">${x}</span>`).join('');}
function sqNew(){if(!SQ.bag.length)SQ.bag=CASES.slice().sort(()=>Math.random()-.5);SQ.c=SQ.bag.pop();SQ.a=null;SQ.g=.85+Math.random()*.3;SQ.opts=[SQ.c,...CASES.filter(x=>x!==SQ.c).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);sqRender();}
function sqDraw(){if(SQ.c)draw12($('#sqCv'),{case:SQ.c,extra:['rca1','rca2','lcx','post'].includes(SQ.c.id),plain:!SQ.a,g:SQ.g});}
function sqRender(){
  $('#sqOpts').innerHTML=SQ.opts.map(o=>`<button class="opt ${SQ.a?(o===SQ.c?'right':o.id===SQ.a?'wrong':''):''}" data-c="${o.id}" ${SQ.a?'disabled':''}>${o.a}</button>`).join('');
  $$('#sqOpts button').forEach(b=>b.onclick=()=>{SQ.a=b.dataset.c;SQ.n++;if(SQ.a===SQ.c.id)SQ.ok++;sqRender();});
  $('#sqFb').innerHTML=SQ.a?`<div class="fb ${SQ.a===SQ.c.id?'ok':'no'}"><strong>${SQ.a===SQ.c.id?L2('正確：','Correct: '):L2('答案：','Answer: ')}${SQ.c.a}${L2('，',', ')}${SQ.c.h}</strong><ul>${SQ.c.clue.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'';
  $('#sqScore').textContent=`${SQ.ok} / ${SQ.n}`;$('#sqNext').hidden=!SQ.a;sqDraw();
}
function labInit(){
  LB.R=heartRefs(labH.id);LB.mark=chipRow($('#lbChips'),BLK.map(b=>b.n),labPick);hitLayer();$('.hits',LB.R.svg).style.display='none';
  $$('#lbMode button').forEach(b=>b.onclick=()=>labMode(b.dataset.v));$$('#lbSpd button').forEach(b=>b.onclick=()=>{LB.spd=+b.dataset.v;setPressed($('#lbSpd'),b.dataset.v);});
  $('#lbPlay').onclick=()=>labPlay(!LB.play);$('#lbSkip').onclick=findNext;
  $('#lbLab').onclick=()=>{const b=$('#lbLab'),v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));$('.gl',LB.R.svg).style.display=v&&LB.mode!=='find'?'':'none';if(LB.R.v3){LB.R.v3.showLab=v&&LB.mode!=='find';LB.R.v3.draw();}};
  const cv=$('#lbCv');let drag=false;const scrub=e=>{const r=cv.getBoundingClientRect();LB.t=clamp((e.clientX-r.left)/r.width,0,.999)*(LB.dur||6);labFrame();};
  cv.addEventListener('pointerdown',e=>{drag=true;labPlay(false);scrub(e);});cv.addEventListener('pointermove',e=>{if(drag)scrub(e);});for(const x of ['pointerup','pointerleave','pointercancel'])cv.addEventListener(x,()=>drag=false);
  labPlay(!RM);labPick(0);if(RM)LB.t=.31;
  widget('lab',()=>{LB.key='';labFrame();});widget('lab',bbbDraw);
  ticker('lab',(ts,dt)=>{if(!LB.play)return;if(LB.R.v3)LB.R.v3.tick(dt);LB.t+=dt/1000*LB.spd;if(LB.t>=(LB.dur||6))LB.t=0;labFrame();});
  const HR=ST.HR=heartRefs(heroH.id),hs=mkSc(runSinus(1,.8,.16,'norm'));heartAt(HR,hs,.315);let ht=0;ticker('map',(ts,dt)=>{if(RM)return;if(HR.v3)HR.v3.tick(dt);ht=(ht+dt/1000*.4)%.95;heartAt(HR,hs,ht);});
  ST.mark=chipRow($('#stChips'),STL.map(c=>c.a),stPick);$$('#corH .clot').forEach(e=>{const go=()=>stPick(STL.findIndex(c=>c.id===e.dataset.case));e.addEventListener('click',go);e.addEventListener('keydown',x=>{if(x.key==='Enter'||x.key===' '){x.preventDefault();go();}});});
  $('#stX').onclick=()=>{ST.x=!ST.x;$('#stX').setAttribute('aria-pressed',String(ST.x));stDraw();};$('#stFlag').onclick=()=>{ST.f=!ST.f;$('#stFlag').setAttribute('aria-pressed',String(ST.f));stDraw();};
  stPick(1+CASES.findIndex(c=>c.id==='lad1'));widget('stemi',stDraw);
  const wk=Object.keys(WALLS),wm=chipRow($('#wlChips'),wk.map(k=>WALLS[k][0]),i=>wlPick(wk[i]));wm(3);wlPick('inf');
  $('#sqNext').onclick=sqNew;sqNew();widget('stemi',sqDraw);
  h3Init();
}

/* ===================== 8. 3D hearts (heart3d.js). The flat drawings stay underneath as the fallback. ===================== */
const H3E=[],H3S={fail:!window.H3||!window.WebGLRenderingContext||!window.fetch};
const H3V={lm:[-.35,.25],lad1:[-.5,.06],lad2:[-.5,.06],lad3:[-.5,.06],d1:[-.85,.05],rca1:[.35,.05],rca2:[.55,-.35],lcx:[-1.55,.1],post:[2.75,-.45],norm:[-.35,.05]};
function st3(glide){const v=ST.v3;if(!v)return;const c=ST.c;v.setCase(v.m.cases.indexOf(c.id));v.setWalls(c.wall);v.marks.forEach(k=>k.g.classList.toggle('on',k.id===c.id));const a=H3V[c.id]||[0,0];if(glide)v.turn(...a);else v.view(...a);}
function h3Fail(e){if(e)console.warn('3D heart unavailable, using the drawing:',e.message||e);H3S.fail=true;H3E.forEach(x=>{x.host.classList.remove('h3wait','h3on');if(x.v){x.v.dispose();x.v=null;}x.set(null);});}
/* one entry per heart; a WebGL view exists only while its page section is open */
function h3Add(view,host,make,set){if(!host)return;host.classList.add('h3host');H3E.push({view,host,make,set,v:null});if(!H3S.fail)host.classList.add('h3wait');}
function h3Sync(){
  if(H3S.fail)return;for(const x of H3E)if(x.v&&x.view!==VIEW){x.v.dispose();x.v=null;x.set(null);x.host.classList.remove('h3on');x.host.classList.add('h3wait');}
  if(!H3E.some(x=>x.view===VIEW&&!x.v))return;
  H3.load('heart3d.bin'+((document.querySelector('script[src*="heart3d.js"]')||{src:''}).src.match(/\?.*$/)||[''])[0]).then(m=>{if(H3S.fail)return;for(const x of H3E)if(x.view===VIEW&&!x.v){x.v=x.make(m);x.host.classList.remove('h3wait');x.host.classList.add('h3on');x.set(x.v);x.v.draw();}}).catch(h3Fail);
}
const DEP3=[.98,.72,.16],REP3=[.95,.34,.46],HL3=[.2,.75,1.];
function h3Init(){
  const N=L2('心臟','Heart'),dim='dim';
  const nodes=p=>[{id:'sa',t:'SA node',p:p.sa,d:[-12,-34]},{id:'av',t:'AV node',p:p.av,d:[-52,62]}];
  const rooms=()=>[{id:'ra',t:'RA',p:[-50,-3,14],d:[0,0],cls:dim},{id:'la',t:'LA',p:[34,18,-10],d:[34,-22],cls:dim},{id:'rv',t:'RV',p:[-8,-40,40],d:[0,0],cls:dim},{id:'lv',t:'LV',p:[52,-22,8],d:[0,0],cls:dim}];
  h3Add('lab',LB.R.svg.parentNode,m=>new H3.View(LB.R.svg.parentNode,m,{label:L2('3D 心臟與傳導系統動畫，可拖曳旋轉','Animated 3D heart with the conduction system; drag to rotate'),span:162,center:[-2,3,0],marks:[...nodes(m.pt),{id:'bach',t:'Bachmann',p:m.curves.find(c=>c.k==='bach').p.slice(48,51),d:[70,-76]},{id:'his',t:'His',p:m.pt.his,d:[-64,-46]},{id:'lbb',t:'LBB',p:m.pt.lbb,d:[92,-58]},{id:'rbb',t:'RBB',p:m.pt.rbb,d:[-60,92]},...rooms()]}),
    v=>{LB.R.v3=v;if(!v)return;v.showLab=LB.mode!=='find'&&$('#lbLab').getAttribute('aria-pressed')==='true';v.sway=v.sway&&LB.mode!=='find';v.onTap=(x,y)=>{if(LB.mode==='find')findTap(v.pick(x,y));};heartCut(LB.R,LB.sc.cut);heartAt(LB.R,LB.sc,LB.t);});
  h3Add('map',ST.HR.svg.parentNode,m=>new H3.View(ST.HR.svg.parentNode,m,{label:N,span:146,labels:false,still:true}),v=>{ST.HR.v3=v;if(v&&ST.HR.last)heartAt(ST.HR,...ST.HR.last);});
  const cor=$('#corH').parentNode;
  h3Add('stemi',cor,m=>new H3.View(cor,m,{mode:'cor',sway:false,span:158,center:[4,1,0],label:L2('3D 冠狀動脈圖，可拖曳旋轉、點選阻塞位置','3D coronary artery map; drag to rotate, tap a point to block it'),marks:[{t:'RCA',p:[-36,-12,37],d:[-30,-34],raw:1,hide:v=>!v.facing([-36,-12,37])},{t:'LAD',p:[32,-30,43],d:[-44,28],raw:1,hide:v=>!v.facing([32,-30,43])},{t:'LCx',p:[25,2,-28],d:[44,-34],raw:1,hide:v=>!v.facing([25,2,-28])},{t:'D1',p:[55,-24,17],d:[34,-16],raw:1,hide:v=>!v.facing([55,-24,17])}]}),
    v=>{ST.v3=v;if(!v)return;CASES.forEach(c=>v.addDot({id:c.id,t:c.a,p:v.m.clot[c.id],go:()=>stPick(STL.indexOf(c))}));st3(false);});
  /* unit 1, external anatomy */
  const ex=document.createElement('div');$('#extSvg').before(ex);ex.append($('#extSvg'));const EK=Object.keys(EXT),EA={svc:[[-37,46,-2],[44,-20],[0,0]],ivc:[[-36,-56,-14],[50,20],[0,-.1]],ao:[[-10,44,6],[56,-22],[0,0]],pa:[[14,30,14],[70,-26],[-.1,0]],pv:[[-22,8,-48],[-40,-50],[2.9,0]],ra:[[-50,-6,12],[0,-60],[.3,0]],la:[[0,4,-52],[0,-80],[2.9,0]],rv:[[-4,-26,46],[-30,60],[0,0]],lv:[[52,-22,6],[20,-66],[-.7,0]],cor:[[32,-22,42],[-60,-50],[-.45,.05]]};
  ST.ek=null;const exShow=()=>{const v=ST.ex;if(!v)return;const k=ST.ek;v.tint=k?{[k]:[1.,.70,.12],...(k==='rv'?{sep:[0,0,0]}:{})}:null;if(k)v.turn(...EA[k][2]);v.draw();};
  $$('#extChips button').forEach((b,i)=>{const f=b.onclick;b.onclick=()=>{f&&f();ST.ek=EK[i];exShow();};});
  h3Add('u1',ex,m=>new H3.View(ex,m,{mode:'cor',sway:false,span:160,label:L2('3D 心臟外觀，可拖曳旋轉、點選構造','3D heart from outside; drag to rotate, tap a structure'),marks:EK.map(k=>({t:EXT[k][0].replace(/（.*|\s*\(.*/,''),p:EA[k][0],d:EA[k][1],raw:1,hide:()=>ST.ek!==k}))}),
    v=>{ST.ex=v;if(!v)return;v.onTap=(x,y)=>{const k=v.pick(x,y,true)==='vent'?'lv':v.pick(x,y,true);const i=EK.indexOf(k);if(i>=0)$$('#extChips button')[i].click();};exShow();});
  h3Mech();
  /* the small teaching hearts: same calls, drawn in 3D */
  const flatSet=window.heartSet,TH={},SMALL=[['c1','#condHeart','u1'],['cd','#cdHeart','u3'],['mt','#mtHeart'],['po','#poHeart','u4'],['jx','#jxHeart','u7'],['pr','#prHeart','practice']];
  const paint=t=>{const v=t.v;if(!v)return;const s=t.st,T={},on=s.on||[];for(const k of ['ra','la','rv','sep','lv']){const q=(s.reg||{})[k];T[k]=q==='dep'?DEP3:q==='rep'?REP3:(s.hl||[]).includes(k)?HL3:[0,0,0];}
    v.tint=T;v.lit=on;v.st.sa=on.includes('sa')?1:0;v.st.av=on.includes('av')?1:0;v.ecto=s.ecto?H3.flat(v.m,s.ecto[0],s.ecto[1]):null;v.vec=s.vec?{a:H3.flat(v.m,s.vec[0],s.vec[1]),b:H3.flat(v.m,s.vec[2],s.vec[3]),rep:s.vecType==='rep'}:null;v.draw();};
  window.heartSet=(px,s)=>{flatSet(px,s);if(TH[px]){TH[px].st=s||{};paint(TH[px]);}};
  for(const [px,sel,vw] of SMALL){const host=$(sel);if(!host)continue;const view=vw||host.closest('section.view').dataset.view;const t=TH[px]={st:h3Read(px),v:null};
    h3Add(view,host,m=>new H3.View(host,m,{sway:false,span:168,center:[0,2,0],axis:true,label:L2('3D 心臟傳導系統，可拖曳旋轉','3D conduction system; drag to rotate'),marks:[{...nodes(m.pt)[0],t:'SA'},{...nodes(m.pt)[1],t:'AV'},...rooms()]}),v=>{t.v=v;paint(t);});}
  const cap=$('#cdHeart').parentNode.querySelector('.sidecap');if(cap&&!H3S.fail)cap.textContent=L2('黃＝去極化　粉紅＝再極化　白箭頭＝去極化向量　綠虛線＝再極化方向。可拖曳旋轉。','Yellow = depolarization, pink = repolarization, white arrow = depolarization vector, green dashes = repolarization direction. Drag to rotate.');
  $$('.foot').forEach(f=>f.insertAdjacentHTML('beforeend',L2('<br>3D 心臟模型：BodyParts3D, © The Database Center for Life Science licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC Attribution 4.0 International</a>（<a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">授權頁</a>），經 R. Kulasinghe（<a href="https://github.com/rasikakulasinghe/Interactive-Human-Heart-Anatomy-Physiology-and-Pathology">Interactive Human Heart</a>）分組整理，本站再簡化、改色並加上示意傳導路徑與電流時序。','<br>3D heart model: BodyParts3D, © The Database Center for Life Science licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC Attribution 4.0 International</a> (<a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">license page</a>), regrouped by R. Kulasinghe (<a href="https://github.com/rasikakulasinghe/Interactive-Human-Heart-Anatomy-Physiology-and-Pathology">Interactive Human Heart</a>), then simplified, recolored and given schematic conduction paths and timing for this site.')));
  for(const v of new Set(VIEWS))widget(v,h3Sync);
}
/* unit 1: chambers and valves, and the pumping cycle, as a cutaway heart (apex down, patient's right on the left, like the old block diagram) */
function h3Mech(){
  const open=L2('開','open'),shut=L2('關','shut'),Y=[1.,.66,.08],n=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const conf=(m,label,marks)=>{const p=m.pt,f=m.frame,r=n(f.sd.map(x=>-x)),b=n(cr(r,m.axis));return {mode:'mech',sway:false,yaw:.35,cut:5,base:[r,cr(b,r),b],center:[0,-6,-6],span:174,label,marks,flows:{
   vin:[{p:[[-37,66,-8],[-38,45,-6],[-38,18,-5],[-37,0,-4]]},{p:[[-36,-62,-14],[-36,-44,-10],[-35,-22,-6]]}],pvin:[{c:'r',p:[[39,31,-28],[26,16,-32],[8,6,-31]]},{c:'r',p:[[34,-32,-60],[20,-14,-48],[4,0,-34]]}],
   ra2rv:[{p:[p.ra,f.tvc,[-20,-24,16],[-4,-28,28]]}],la2lv:[{c:'r',p:[p.la,f.mvc,[12,-24,-10],[26,-30,8]]}],
   rv2pa:[{p:[[2,-28,28],[2,-6,27],f.pvc,[13,30,12],[12,42,2]]}],lv2ao:[{c:'r',p:[[22,-28,4],[8,-10,-2],f.avc,[-9,26,4],[-8,48,6]]}]}};};
  const rooms=(m,x)=>[['ra',[-46,-4,0],[-34,-52]],['la',[14,8,-46],[62,-34]],['rv',[-8,-44,24],[-56,44]],['lv',[42,-36,-2],[44,44]]].map(([k,p,d])=>({id:k,t:INT[k][0],p,d,raw:1,cls:'dim',...x}));
  const eas=(a,b,k)=>a+(b-a)*k;
  /* structures */
  const ih=$('#intHolder'),IK=Object.keys(INT);let ik=null,iv=null;
  const IA={ias:[[-20,6,-18],[-74,-70]],ivs:[[12,-26,10],[0,96]],tv:[[-32,-16,6],[-60,30]],mv:[[4,-20,-24],[84,-22]],slv:[[5,10,16],[-64,-84]],svc:[[-37,46,-6],[-20,-40]],pa:[[14,28,14],[66,-50]],pv:[[34,22,-30],[30,-50]],ao:[[-8,34,5],[-60,-60]]};
  const iShow=()=>{const v=iv;if(!v)return;const T={},k=ik;if(k==='ivs')Object.assign(T,{sep:Y,rv:[0,0,0],lv:[0,0,0]});else if(k==='rv')Object.assign(T,{rv:Y,sep:[0,0,0]});else if(k==='lv')Object.assign(T,{lv:Y,sep:[0,0,0]});else if(k==='slv')T.pvv=T.avv=Y;else if(k==='svc')T.svc=T.ivc=Y;else if(k)T[k]=Y;v.tint=T;v.draw();};
  $$('#intChips button').forEach((b,i)=>{const f=b.onclick;b.onclick=()=>{f&&f();ik=IK[i];iShow();};});
  h3Add('u1',ih,m=>new H3.View(ih,m,conf(m,L2('3D 心臟剖面：四個腔室與瓣膜，可拖曳旋轉','3D cutaway heart with four chambers and valves; drag to rotate'),[...rooms(m),...Object.keys(IA).map(k=>({t:INT[k][0],p:IA[k][0],d:IA[k][1],raw:1,cls:'pick',hide:()=>ik!==k}))])),
    v=>{iv=v;if(!v)return;v.mech={f:{ra:.6,la:.6,rv:.6,lv:.6},fl:[],ph:0};iShow();});
  /* pumping cycle */
  const mh=$('#mechHolder'),flat=window.mechSet;let mv=null;
  const target=()=>{const m=MECH[MC.i];return {f:m.f,av1:m.av?0:1,sl:m.sl?1:0,beat:Math.max(0,Math.min(1,(.8-m.f.rv)/.6))*(m.sq.includes('rv')||MC.i===5?1:.55)};};
  const text=()=>{const m=MECH[MC.i];for(const L of mv.lab){if(L.id in m.f){const s=m.sq.includes(L.id);L.x.textContent=s?L2(INT[L.id][0]+' 收縮',L.id.toUpperCase()+' contracting'):INT[L.id][0];L.g.setAttribute('class',s?'sq':'dim');}else{const o=/^[tm]v$/.test(L.id)?m.av:m.sl;L.x.textContent=L.nm+' '+(o?open:shut);L.g.setAttribute('class',o?'vo':'vs');}L.w=0;}
   const G=[.1,.85,.45],Z=[.75,.12,.16],a=m.av?G:Z,s=m.sl?G:Z;mv.tint={tv:a,mv:a,pvv:s,avv:s};mv.mech.fl=m.fl;};
  const step=k=>{const t=target(),q=mv.mech,s=mv.st;for(const c in t.f)q.f[c]=eas(q.f[c],t.f[c],k);for(const c of ['av1','sl','beat'])s[c]=eas(s[c]||0,t[c],k);};
  window.mechSet=i=>{flat(i);if(mv){text();if(RM){step(1);}mv.draw();}};
  h3Add('u1',mh,m=>new H3.View(mh,m,conf(m,L2('3D 心臟收縮與舒張：瓣膜開關與血流方向，可拖曳旋轉','3D pumping heart with valve movement and blood flow; drag to rotate'),[...rooms(m),...[['tv',L2('三尖瓣','Tricuspid'),[-32,-16,6],[-60,24]],['mv',L2('二尖瓣','Mitral'),[8,-22,-22],[90,0]],['pvv',L2('肺動脈瓣','Pulmonary'),[4,8,26],[-62,-82]],['avv',L2('主動脈瓣','Aortic'),[-1,5,-4],[34,-168]]].map(([id,t,p,d])=>({id,t,nm:t,p,d,raw:1}))])),
    v=>{mv=v;if(!v)return;v.mech={f:{...MECH[MC.i].f},fl:[],ph:.07};text();step(1);});
  ticker('u1',(ts,dt)=>{if(!mv||RM)return;const r=mv.box.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;step(1-Math.exp(-dt/170));mv.mech.ph=(mv.mech.ph+dt/2600)%1;mv.draw();});
  if(H3S.fail)return;
  const nt=[...ih.closest('.sec').querySelectorAll('p.muted')].pop();if(nt)nt.textContent=L2('這是剖開的 3D 心臟：藍＝缺氧血，紅＝含氧血。可以左右拖曳旋轉；畫面左邊是患者的右側。','This is a 3D heart cut open: blue = deoxygenated blood, red = oxygenated blood. Drag to rotate; the left of the picture is the patient\'s right.');
  INT.svc[1]=L2('把全身的缺氧血帶回右心房：上腔靜脈從上方、下腔靜脈從下方進入。','Return deoxygenated blood from the whole body to the right atrium: the superior vena cava from above, the inferior from below.');
}
/* state already shown in a flat heart, for hearts set up before the 3D layer existed */
function h3Read(px){const s={on:[],reg:{},hl:[]};for(const k of HPARTS){const e=document.getElementById(px+'-'+k);if(!e)continue;const c=e.classList;if(c.contains('on'))s.on.push(k);if(c.contains('hl'))s.hl.push(k);if(c.contains('dep'))s.reg[k]='dep';if(c.contains('rep'))s.reg[k]='rep';}
  const ec=document.getElementById(px+'-ecto');if(ec&&+ec.getAttribute('cx')>0)s.ecto=[+ec.getAttribute('cx'),+ec.getAttribute('cy')];const v=document.getElementById(px+'-vec');if(v&&v.getAttribute('visibility')==='visible'){s.vec=['x1','y1','x2','y2'].map(a=>+v.getAttribute(a));if(v.classList.contains('rep'))s.vecType='rep';}return s;}
