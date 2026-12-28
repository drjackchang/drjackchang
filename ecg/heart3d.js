/* heart3d.js: a small WebGL viewer for heart3d.bin (glass heart, conduction system, coronary arteries).
   Heart geometry: BodyParts3D, (c) The Database Center for Life Science, licensed under CC Attribution 4.0 International.
   Regrouped and trimmed by R. Kulasinghe (Interactive Human Heart); simplified, re-packed and annotated for this site.
   Conduction paths, activation times and wall maps are schematic teaching aids, not measured data. */
(function(){'use strict';
let DATA=null;const RMQ=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function load(url){return DATA||(DATA=fetch(url).then(r=>{if(!r.ok)throw new Error('heart3d '+r.status);return r.arrayBuffer();}).then(b=>{
  const v=new DataView(b);if(v.getUint32(0)!==0x48334431)throw new Error('heart3d format');const n=v.getUint32(4,true);
  const m=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n)));m.buf=b;m.off=8+n;m.by={};m.parts.forEach(p=>m.by[p.k]=p);return m;}));}
/* ---------- matrices (column major) ---------- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
const persp=(f,as,n,fr)=>{const t=1/Math.tan(f/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]);};
const HEAD='precision highp float;uniform mat4 uP,uV;uniform vec3 uLo;uniform float uSc;uniform vec4 uAx;uniform vec3 uApex;uniform float uBeat;';
/* ventricles shorten and narrow around the long axis, fading out at the valve plane */
const POSE='vec3 pose(vec3 p){float h=dot(p-uApex,uAx.xyz)/uAx.w;float w=(1.-smoothstep(.55,1.08,h))*uBeat;vec3 c=uApex+uAx.xyz*uAx.w*max(h,.0);return mix(p,c,.13*w)+uAx.xyz*uAx.w*.05*w;}';
const VS=HEAD+`attribute vec3 aP;attribute vec3 aN;attribute vec4 aA,aB,aC,aD;attribute vec3 aMo;uniform float uMo;uniform vec4 uScl;varying vec3 vP;uniform vec4 uSel,uSelB;uniform vec4 uW1,uW2;
varying vec3 vN,vE;varying float vT,vS,vW,vQ,vY;`+POSE+`void main(){vec3 p=uLo+aP*uSc+aMo*uMo;p=pose(mix(uScl.xyz,p,uScl.w));vP=p;vec4 e=uV*vec4(p,1.);vE=e.xyz;vN=mat3(uV)*aN;
 vT=dot(aA,uSel)*255.+dot(aB,uSelB)*255.;vS=aB.y*1.02;vQ=aB.z*1.02;vY=uLo.y+aP.y*uSc;vec4 a=aC*uW1,b=aD*uW2;vW=max(max(max(a.x,a.y),max(a.z,a.w)),max(max(b.x,b.y),max(b.z,b.w)))*1.02;gl_Position=uP*e;}`;
const FS=`precision highp float;varying vec3 vN,vE;varying float vT,vS,vW,vQ,vY;uniform vec3 uBase,uRim;uniform vec4 uK;uniform float uAl,uAdd;
uniform vec2 uD;uniform vec3 uTR,uTS,uTL;uniform float uFade;uniform float uAct,uFront;uniform vec3 uWall;uniform float uGain;varying vec3 vP;uniform vec4 uCut;uniform vec4 uCap;
void main(){if(dot(vP,uCut.xyz)>uCut.w)discard;if(uCap.a>.0&&!gl_FrontFacing){vec3 q=mix(mix(uTR,uTL,smoothstep(.3,.7,vS)),uTS,vQ);vec3 k=mix(uCap.rgb,q,.75*min(1.,max(q.r,max(q.g,q.b))));gl_FragColor=vec4(k*uCap.a,uCap.a);return;}vec3 n=normalize(vN),v=normalize(-vE);if(!gl_FrontFacing)n=-n;float nv=abs(dot(n,v));float f=1.-nv;
 float lit=.5+.5*dot(n,normalize(vec3(-.45,.75,.6)));float sp=pow(max(dot(n,normalize(v+normalize(vec3(-.45,.75,.6)))),0.),38.);
 vec3 c=uBase*(uK.x+uK.y*lit*lit)+uRim*pow(f,uK.w)*uK.z+vec3(.85,.95,1.)*sp*uK.y*.55;
 if(uAct>.5){float d=mix(uD.x,uD.y,vS)-vT;
  float front=exp(-d*d/70.)*.62;float on=smoothstep(0.,14.,d)*(1.-smoothstep(215.,265.,d));float re=smoothstep(215.,265.,d)*(1.-smoothstep(330.,430.,d));
  float g=.22+.95*f;c=c*(1.-.35*max(on,re))+vec3(1.,.22,.33)*on*g*.62*uFront+vec3(.12,.85,.62)*re*g*.42*uFront+vec3(1.,.8,.32)*front*(.55+.8*f)*uFront;}
 vec3 tn=mix(mix(uTR,uTL,smoothstep(.3,.7,vS)),uTS,vQ);c=c*(1.-.45*min(1.,max(tn.r,max(tn.g,tn.b))))+tn*uGain*(.35+.75*f);
 c=mix(c,uWall*(.45+.75*lit)+vec3(1.,.5,.9)*pow(f,2.5)*.5,clamp(vW,0.,1.)*.9);
 float al=uAl*mix(1.,smoothstep(-57.,-46.,vY)*(1.-smoothstep(52.,68.,vY)),uFade);gl_FragColor=vec4(c*al,al*(1.-uAdd));}`;
/* glowing tubes: aA = tangent-free normal, aT = (time, segment) */
const VT=HEAD+`attribute vec3 aP,aN;attribute vec2 aT;uniform float uR;varying vec3 vN,vE;varying float vT;varying float vG;uniform float uOff[12];uniform float uLit[12];varying float vL;`+POSE+`
void main(){vec3 p=pose(aP)+aN*uR;vec4 e=uV*vec4(p,1.);vE=e.xyz;vN=mat3(uV)*aN;vT=aT.x;vG=uOff[int(aT.y+.5)]+.2;vL=uLit[int(aT.y+.5)];gl_Position=uP*e;}`;
const FT=`precision highp float;varying vec3 vN,vE;varying float vT,vG,vL;uniform float uStat;uniform vec2 uD;uniform float uHalo;
void main(){float nv=abs(dot(normalize(vN),normalize(-vE)));float d=(vG>1.5?uD.x:uD.y)-vT;float off=step(.7,mod(vG,2.));
 float on=smoothstep(-2.,3.,d)*(1.-smoothstep(70.,190.,d))*(1.-off);float hot=exp(-d*d/160.)*(1.-off);if(uStat>.5){on=vL*(1.-off);hot=vL*.35;}
 vec3 idle=mix(vec3(.95,.66,.16),vec3(.36,.38,.45),off);
 if(uHalo>.5){float g=pow(nv,2.2);gl_FragColor=vec4((idle*.16*(1.-off)+vec3(1.,.72,.2)*on*.42+vec3(1.,.9,.6)*hot*.4)*g,0.);}
 else{vec3 c=idle*(.5+.4*nv)+vec3(1.,.78,.3)*on*.7+vec3(1.,1.,.9)*hot;gl_FragColor=vec4(c,1.);}}`;
const VC=HEAD+`attribute vec3 aP,aN;attribute float aM;uniform float uR;varying vec3 vN,vE;varying float vM;`+POSE+`void main(){vec3 p=pose(uLo+aP*uSc)+aN*uR;vec4 e=uV*vec4(p,1.);vE=e.xyz;vN=mat3(uV)*aN;vM=aM;gl_Position=uP*e;}`;
const FC=`precision highp float;varying vec3 vN,vE;varying float vM;uniform float uAl;uniform vec3 uCol;void main(){vec3 n=normalize(vN);float nv=abs(dot(n,normalize(-vE)));float l=.5+.5*dot(n,normalize(vec3(-.45,.75,.6)));
 vec3 c=mix(uCol,vec3(.34,.33,.40),vM)*(.35+.8*l)+mix(vec3(1.,.55,.5),vec3(.4),vM)*pow(1.-nv,3.)*.5+vec3(.5)*pow(l,14.)*(1.-vM);gl_FragColor=vec4(c*uAl,uAl);}`;
const VB='attribute vec2 aP;varying vec2 v;void main(){v=aP;gl_Position=vec4(aP,.9999,1.);}';
const FB='precision highp float;varying vec2 v;uniform float uA;void main(){vec2 q=v*vec2(uA,1.);float r=length(q-vec2(0.,.1));vec3 c=mix(vec3(.075,.17,.255),vec3(.03,.065,.105),smoothstep(0.,1.25,r));gl_FragColor=vec4(c,1.);}';
const SEGS=['int1','int2','int3','bach','his','rbb','lbb','laf','lpf','lsf','rp','lp'];
const segIx=k=>k==='rp1'||k==='rp2'?10:k==='lp1'||k==='lp2'||k==='lp3'?11:SEGS.indexOf(k);
const OFFS={rbb:['rbb','rp1','rp2'],lbb:['lbb','laf','lpf','lsf','lp1','lp2','lp3'],laf:['laf','lp1']};
function tubes(m){ /* conduction paths -> 7-sided tubes; the shader inflates them, so core and halo share one mesh */
  const P=[],N=[],T=[],I=[];const S=7,add=(p,n,t,s)=>{P.push(...p);N.push(...n);T.push(t,s);};
  const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  m.curves.forEach(c=>{const q=[];for(let i=0;i<c.p.length;i+=3)q.push(c.p.slice(i,i+3));let u=[.3,.8,.5];const b=P.length/3,s=segIx(c.k)+(c.k==='lp1'?100:0),L=[0];
    for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1],q[i][2]-q[i-1][2]));
    const thin=/^(rp2|lp)/.test(c.k)?.5:/^int|bach/.test(c.k)?.72:/^(rp1|laf|lpf|lsf)/.test(c.k)?.8:1;
    q.forEach((p,i)=>{const t=nrm([0,1,2].map(k=>q[Math.min(i+1,q.length-1)][k]-q[Math.max(i-1,0)][k]));const d=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=nrm(u.map((x,k)=>x-t[k]*d));const w=cr(t,u);
      for(let j=0;j<S;j++){const a=j/S*6.2832,n=u.map((x,k)=>(x*Math.cos(a)+w[k]*Math.sin(a))*thin);add(p,n,c.a+(c.b-c.a)*L[i]/L[L.length-1],s>=100?7:s);}
      if(i)for(let j=0;j<S;j++){const A=b+(i-1)*S+j,B=b+(i-1)*S+(j+1)%S;I.push(A,B,A+S,B,B+S,A+S);}});});
  return {P:new Float32Array(P),N:new Float32Array(N),T:new Float32Array(T),I:new Uint16Array(I)};}
function ball(){const P=[],I=[];for(let i=0;i<=12;i++)for(let j=0;j<=18;j++){const a=i/12*Math.PI,q=j/18*6.28319;P.push(Math.sin(a)*Math.cos(q),Math.cos(a),Math.sin(a)*Math.sin(q));}
  for(let i=0;i<12;i++)for(let j=0;j<18;j++){const A=i*19+j;I.push(A,A+1,A+19,A+1,A+20,A+19);}return {P:new Float32Array(P),I:new Uint16Array(I)};}
const FBALL=`precision highp float;varying vec3 vN,vE;varying float vT,vG;uniform vec3 uCol;uniform float uHalo;void main(){float nv=abs(dot(normalize(vN),normalize(-vE)));gl_FragColor=uHalo>.5?vec4(uCol*pow(nv,3.4)*(uHalo-1.)*.7,0.):vec4(uCol*(.55+.6*nv),1.);}`;
const VBALL=HEAD+`attribute vec3 aP;uniform vec3 uC;uniform float uR;varying vec3 vN,vE;varying float vT,vG;`+POSE+`void main(){vec4 e=uV*vec4(pose(uC)+aP*uR,1.);vE=e.xyz;vN=mat3(uV)*aP;vT=0.;vG=0.;gl_Position=uP*e;}`;
const NS='http://www.w3.org/2000/svg';

/* ---------- one viewer ---------- */
class View{
 constructor(host,m,o){
  this.m=m;this.o=o;this.host=host;const cv=this.cv=document.createElement('canvas');cv.className='h3cv';cv.setAttribute('role','img');cv.setAttribute('aria-label',o.label||'');
  const gl=this.gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)throw new Error('no webgl');
  this.yaw=o.yaw||0;this.pitch=o.pitch||0;this.zoom=1;this.sway=!RMQ&&o.sway!==false;this.ph=0;this.tD=[-999,-999];this.st={rv:-999,lv:-999,ra:-999,set:0,off:null,beat:0,sa:0,av:0,esc:0};
  this.tint=null;this.lit=null;this.wall=null;this.ac=new AbortController();this.cut=null;this.showLab=o.labels!==false;this.setup();
  const w=this.box=document.createElement('div');w.className='h3box';w.append(cv);const s=this.ov=document.createElementNS(NS,'svg');s.setAttribute('class','h3ov');s.setAttribute('aria-hidden','true');w.append(s);host.prepend(w);
  this.marks=[];this.lab=[];(o.marks||[]).forEach(k=>this.addLabel(k));this.drag();
  this.lost=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;});cv.addEventListener('webglcontextrestored',()=>{if(this.dead)return;this.setup();this.lost=false;this.draw();});
  if(window.ResizeObserver){this.ro=new ResizeObserver(()=>this.draw());this.ro.observe(w);}
 }
 prog(v,f){const g=this.gl,p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())throw new Error(g.getShaderInfoLog(h));g.attachShader(p,h);}
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw new Error(g.getProgramInfoLog(p));const r={p,a:{},u:{}};
  for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_ATTRIBUTES);i<n;i++){const x=g.getActiveAttrib(p,i);r.a[x.name]=g.getAttribLocation(p,x.name);}
  for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const x=g.getActiveUniform(p,i);r.u[x.name.replace('[0]','')]=g.getUniformLocation(p,x.name);}return r;}
 buf(d,t){const g=this.gl,b=g.createBuffer();g.bindBuffer(t||g.ARRAY_BUFFER,b);g.bufferData(t||g.ARRAY_BUFFER,d,g.STATIC_DRAW);return b;}
 setup(){
  const g=this.gl,m=this.m;this.pg={m:this.prog(VS,FS),t:this.prog(VT,FT),c:this.prog(VC,FC),b:this.prog(VB,FB),s:this.prog(VBALL,FBALL)};this.g={};
  const u8=(o,n)=>new Uint8Array(m.buf,m.off+o,n);
  for(const p of m.parts){const r=this.g[p.k]={n:p.c,p:this.buf(u8(p.p,p.n*8)),q:this.buf(u8(p.q,p.n*4)),i:this.buf(u8(p.i,p.c*2),g.ELEMENT_ARRAY_BUFFER)};
   if(p.act!=null){r.act=this.buf(u8(p.act,p.n*(p.k==='vent'||p.mo!=null?8:4)));}if(p.mo!=null)r.mo=this.buf(u8(p.mo,p.n*4));if(p.wall!=null)r.wall=this.buf(u8(p.wall,p.n*8));
   if(p.mask!=null){this.mask=new Uint16Array(m.buf.slice(m.off+p.mask,m.off+p.mask+p.n*2));r.m=this.buf(new Uint8Array(p.n));}}
  const t=tubes(m);this.g.tube={n:t.I.length,p:this.buf(t.P),q:this.buf(t.N),t:this.buf(t.T),i:this.buf(t.I,g.ELEMENT_ARRAY_BUFFER)};const b=ball();this.g.ball={n:b.I.length,p:this.buf(b.P),i:this.buf(b.I,g.ELEMENT_ARRAY_BUFFER)};
  this.g.quad=this.buf(new Float32Array([-1,-1,3,-1,-1,3]));if(this.kase!=null)this.setCase(this.kase);
 }
 cam(){
  const w=this.box?this.box.clientWidth:0,h=this.box?this.box.clientHeight:0;if(!w||!h)return false;const d=Math.min(window.devicePixelRatio||1,2);
  if(this.cv.width!==Math.round(w*d)||this.cv.height!==Math.round(h*d)){this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d);}
  const as=w/h,yaw=this.yaw+(this.sway?Math.sin(this.ph)*.2:0),cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(this.pitch),sx=Math.sin(this.pitch);
  const need=(this.o.span||150)/this.zoom,fov=.42,D=need/2/Math.tan(fov/2)/Math.min(1,as/(this.o.aspect||.9));
  const c=this.o.center||[0,3,0];let R=[cy,sx*sy,-cx*sy,0,0,cx,sx,0,sy,-sx*cy,cx*cy,0];const bs=this.o.base;if(bs){const q=R;R=[0,1,2].flatMap(c=>[0,1,2].map(r=>q[r]*bs[0][c]+q[4+r]*bs[1][c]+q[8+r]*bs[2][c]).concat(0));}
  const tx=-(R[0]*c[0]+R[4]*c[1]+R[8]*c[2]),ty=-(R[1]*c[0]+R[5]*c[1]+R[9]*c[2]),tz=-(R[2]*c[0]+R[6]*c[1]+R[10]*c[2])-D;
  this.V=new Float32Array([...R,tx,ty,tz,1]);this.P=persp(fov,as,Math.max(10,D-140),D+160);this.PV=mul(this.P,this.V);this.W=w;this.H=h;return true;}
 pose(p){const m=this.m,a=m.axis,L=m.len,h=((p[0]-m.apex[0])*a[0]+(p[1]-m.apex[1])*a[1]+(p[2]-m.apex[2])*a[2])/L;let t=Math.min(1,Math.max(0,(h-.55)/.53));const w=(1-t*t*(3-2*t))*this.st.beat,H=Math.max(h,0);return p.map((x,i)=>x+(m.apex[i]+a[i]*L*H-x)*.13*w+a[i]*L*.05*w);}
 proj(p,raw){if(!raw)p=this.pose(p);const q=this.PV,w=q[3]*p[0]+q[7]*p[1]+q[11]*p[2]+q[15];return [((q[0]*p[0]+q[4]*p[1]+q[8]*p[2]+q[12])/w*.5+.5)*this.W,(.5-(q[1]*p[0]+q[5]*p[1]+q[9]*p[2]+q[13])/w*.5)*this.H,(q[2]*p[0]+q[6]*p[1]+q[10]*p[2]+q[14])/w];}
 base(pr){const g=this.gl,m=this.m,u=pr.u;g.useProgram(pr.p);g.uniformMatrix4fv(u.uP,false,this.P);g.uniformMatrix4fv(u.uV,false,this.V);if(u.uLo){g.uniform3fv(u.uLo,m.lo);g.uniform1f(u.uSc,m.sc);}g.uniform4f(u.uAx,m.axis[0],m.axis[1],m.axis[2],m.len);g.uniform3fv(u.uApex,m.apex);g.uniform1f(u.uBeat,this.st.beat);}
 at(l,b,n,t,nz,st,of){const g=this.gl;if(l==null||l<0)return;g.enableVertexAttribArray(l);g.bindBuffer(g.ARRAY_BUFFER,b);g.vertexAttribPointer(l,n,t,nz,st||0,of||0);}
 off(){const g=this.gl;for(let i=0;i<8;i++)g.disableVertexAttribArray(i);}
 mesh(k,s){ /* s:{base,rim,k:[ambient,diffuse,rim,power],al,add,act} */
  const g=this.gl,r=this.g[k],q=this.pg.m,u=q.u,a=q.a;if(this.cur!==q){this.base(q);this.cur=q;}this.off();
  this.at(a.aP,r.p,3,g.UNSIGNED_SHORT,true,8);this.at(a.aN,r.q,3,g.BYTE,true,4);
  const S=[0,0,0,0,0,0,0,0];if(r.mo){this.at(a.aMo,r.mo,3,g.BYTE,true,4);}else g.vertexAttrib3f(a.aMo,0,0,0);
  g.uniform1f(u.uMo,r.mo?this.m.mm*(k==='leaf'?this.st.av1||0:this.st.sl||0):0);const sc=s.scl||[0,0,0,1];g.uniform4f(u.uScl,...sc);g.uniform4f(u.uCut,...(s.cut||[0,0,0,1]));g.uniform4f(u.uCap,...(s.cap||[0,0,0,0]));
  if(r.act&&r.mo){g.vertexAttrib4f(a.aA,0,0,0,0);this.at(a.aB,r.act,4,g.UNSIGNED_BYTE,true,8,4);}else if(r.act){if(k==='vent'){this.at(a.aA,r.act,4,g.UNSIGNED_BYTE,true,8,0);this.at(a.aB,r.act,4,g.UNSIGNED_BYTE,true,8,4);S[this.st.set]=1;}else{this.at(a.aA,r.act,4,g.UNSIGNED_BYTE,true,4);if(a.aB>=0)g.vertexAttrib4f(a.aB,0,0,0,0);S[0]=1;}}
  else{g.vertexAttrib4f(a.aA,0,0,0,0);g.vertexAttrib4f(a.aB,0,0,0,0);}
  const wl=r.wall&&this.wall;if(wl){this.at(a.aC,r.wall,4,g.UNSIGNED_BYTE,true,8,0);this.at(a.aD,r.wall,4,g.UNSIGNED_BYTE,true,8,4);}else{g.vertexAttrib4f(a.aC,0,0,0,0);g.vertexAttrib4f(a.aD,0,0,0,0);}
  g.uniform4f(u.uW1,...(wl?this.wall.slice(0,4):[0,0,0,0]));g.uniform4f(u.uW2,...(wl?this.wall.slice(4):[0,0,0,0]));g.uniform3f(u.uWall,.46,.12,.46);
  g.uniform4f(u.uSel,S[0],S[1],S[2],S[3]);g.uniform4f(u.uSelB,S[4],0,0,0);g.uniform3fv(u.uBase,s.base);g.uniform3fv(u.uRim,s.rim);g.uniform4fv(u.uK,s.k);g.uniform1f(u.uAl,s.al);g.uniform1f(u.uAdd,s.add?1:0);
  g.uniform1f(u.uAct,s.act?1:0);g.uniform1f(u.uFront,s.fr==null?1:s.fr);g.uniform2f(u.uD,...(k==='vent'?[this.st.rv,this.st.lv]:[this.st.ra,this.st.ra]));
  const T=this.tint||{},Z=[0,0,0];if(k==='leaf'||k==='cusp'){const q=k==='leaf'?[T.tv,T.mv]:[T.pvv,T.avv];g.uniform3fv(u.uTR,q[0]||Z);g.uniform3fv(u.uTL,q[1]||Z);g.uniform3fv(u.uTS,Z);}else if(k==='vent'){g.uniform3fv(u.uTR,T.rv||Z);g.uniform3fv(u.uTL,T.lv||Z);g.uniform3fv(u.uTS,'sep' in T?T.sep||Z:(T.rv&&!T.lv?Z:T.lv||Z));}else{const q=T[k]||Z;g.uniform3fv(u.uTR,q);g.uniform3fv(u.uTL,q);g.uniform3fv(u.uTS,q);}g.uniform1f(u.uGain,s.add?(k==='vent'?.22:.34):.8);g.uniform1f(u.uFade,s.fade?1:0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,r.i);g.drawElements(g.TRIANGLES,r.n,g.UNSIGNED_SHORT,0);}
 balls(list,halo){const g=this.gl,q=this.pg.s,r=this.g.ball;this.base(q);this.cur=null;this.off();this.at(q.a.aP,r.p,3,g.FLOAT,false);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,r.i);
  for(const [c,R,col,h] of list){if(halo&&!h)continue;g.uniform3fv(q.u.uC,c);g.uniform1f(q.u.uR,R);g.uniform3fv(q.u.uCol,col);g.uniform1f(q.u.uHalo,halo?1+h:0);g.drawElements(g.TRIANGLES,r.n,g.UNSIGNED_SHORT,0);}}
 tube(R,halo){const g=this.gl,q=this.pg.t,r=this.g.tube;this.base(q);this.cur=null;this.off();this.at(q.a.aP,r.p,3,g.FLOAT,false);this.at(q.a.aN,r.q,3,g.FLOAT,false);this.at(q.a.aT,r.t,2,g.FLOAT,false);
  const off=OFFS[this.st.off]||[];g.uniform1fv(q.u.uOff,SEGS.map((s,i)=>(i<4?2:0)+((off.includes(s)||(s==='rp'&&this.st.off==='rbb')||(s==='lp'&&this.st.off==='lbb'))?1:0)));
  g.uniform1f(q.u.uStat,this.lit?1:0);const lt=this.lit||[];g.uniform1fv(q.u.uLit,SEGS.map((s,i)=>(i<3?lt.includes('inter'):i===3?lt.includes('bach'):i===4?lt.includes('his'):i===5?lt.includes('rbb'):i<10?lt.includes('lbb'):lt.includes('purk'))?1:0));g.uniform2f(q.u.uD,this.st.ra,this.st.hp==null?-999:this.st.hp);g.uniform1f(q.u.uR,R);g.uniform1f(q.u.uHalo,halo?1:0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,r.i);g.drawElements(g.TRIANGLES,r.n,g.UNSIGNED_SHORT,0);}
 cors(al,R,col){const g=this.gl,q=this.pg.c,r=this.g.cor;this.base(q);this.cur=null;this.off();this.at(q.a.aP,r.p,3,g.UNSIGNED_SHORT,true,8);this.at(q.a.aN,r.q,3,g.BYTE,true,4);this.at(q.a.aM,r.m,1,g.UNSIGNED_BYTE,true);
  g.uniform1f(q.u.uR,R);g.uniform1f(q.u.uAl,al);g.uniform3fv(q.u.uCol,col||[.95,.16,.2]);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,r.i);g.drawElements(g.TRIANGLES,r.n,g.UNSIGNED_SHORT,0);}
 draw(){
  if(this.lost||!this.cam())return;const g=this.gl;this.cur=null;g.viewport(0,0,this.cv.width,this.cv.height);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);
  const q=this.pg.b;g.useProgram(q.p);this.off();this.at(q.a.aP,this.g.quad,2,g.FLOAT,false);g.uniform1f(q.u.uA,this.W/this.H);g.drawArrays(g.TRIANGLES,0,3);
  g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  this.o.mode==='cor'?this.paintCor():this.o.mode==='mech'?this.paintMech():this.paintGlass();this.overlay();
 }
 paintGlass(){
  const g=this.gl,B=[.10,.30,.52],Rm=[.52,.80,1.];
  /* solid-ish vessels first */
  const red={base:[.86,.16,.20],rim:[1.,.62,.58],k:[.22,.62,.75,2.4],al:.86,fade:1},blu={base:[.16,.36,.80],rim:[.55,.78,1.],k:[.22,.6,.75,2.4],al:.8,fade:1};
  this.mesh('svc',blu);this.mesh('ivc',blu);this.mesh('pv',{...red,base:[.72,.16,.26],al:.6});this.mesh('ao',red);this.mesh('pa',blu);
  g.depthMask(false);g.blendFunc(g.ONE,g.ONE);
  const gl=(k,b,r,K,o)=>this.mesh(k,{base:b,rim:r,k:K,al:1,add:1,...o});
  gl('la',B,Rm,[.025,.05,.26,3.],{act:1,fr:.34});gl('ra',B,Rm,[.03,.06,.32,2.8],{act:1,fr:.4});
  gl('vent',B,Rm,[.02,.05,.36,2.9],{act:1,fr:.2});
  gl('pap',[.55,.30,.34],[1.,.75,.75],[.04,.10,.2,2.4]);gl('leaf',[.75,.85,.95],[.9,.96,1.],[.012,.045,.13,2.]);gl('cusp',[.75,.85,.95],[.9,.96,1.],[.01,.035,.11,2.]);
  this.conduct();g.depthMask(true);
 }
 /* cutaway with blood, valves and flow. mech:{f:{ra,la,rv,lv},av,sl,fl:[...],ph} */
 paintMech(){
  const g=this.gl,q=this.mech,fc=this.m.pt,b=this.o.base[2],c0=this.o.center,cut=[...b,b[0]*c0[0]+b[1]*c0[1]+b[2]*c0[2]+(this.o.cut||0)],RD=[.86,.14,.20],BL=[.16,.38,.88];
  const wall=(k,sq)=>this.mesh(k,{base:[.50,.25,.30],rim:[1.,.72,.74],k:[.30,.62,.42,2.8],al:1,cut,cap:[.74,.36,.42,1],scl:sq?[...sq]:null});
  g.disable(g.BLEND);const sq=(p,f)=>[...p,1-.10*Math.max(0,1-f/.6)];wall('ra',sq(fc.ra,q.f.ra));wall('la',sq(fc.la,q.f.la));wall('vent');
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  const blood=(k,p,f,c)=>this.mesh(k,{base:c,rim:c.map(x=>Math.min(1,x+.35)),k:[.42,.5,.35,2.6],al:.78,cut,cap:[...c.map(x=>x*.92),.78],scl:[...p,.97*Math.cbrt(Math.min(1,f/.95))]});
  blood('rac',fc.ra,q.f.ra,BL);blood('lac',fc.la,q.f.la,RD);blood('rvc',fc.rv,q.f.rv,BL);blood('lvc',fc.lv,q.f.lv,RD);
  this.mesh('pap',{base:[.72,.42,.44],rim:[1.,.8,.8],k:[.3,.6,.4,2.5],al:1,cut});
  const V={base:[.86,.88,.84],rim:[1.,1.,1.],k:[.42,.55,.4,2.2],al:.96};this.mesh('leaf',V);this.mesh('cusp',V);
  g.depthMask(false);const T=(k,c,a)=>this.mesh(k,{base:c,rim:c.map(x=>Math.min(1,x+.4)),k:[.3,.5,1.,2.],al:a});T('ivc',BL,.4);T('svc',BL,.4);T('pv',RD,.5);g.blendFunc(g.ONE,g.ONE);const Q=(k,c)=>this.mesh(k,{base:c,rim:c.map(x=>Math.min(1,x+.25)),k:[.03,.05,.2,2.2],al:1,add:1});Q('ao',RD);Q('pa',BL);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(true);
  const L=[];g.disable(g.DEPTH_TEST);for(const f of q.fl||[])for(const w of this.o.flows[f]||[]){const n=6;for(let i=0;i<n;i++){const u=(i/n+q.ph)%1,e=Math.min(1,u*6,(1-u)*6);L.push([this.along(w.p,u),2.1*e+.2,w.c==='r'?[1.,.45,.42]:[.5,.74,1.],1.1*e]);}}
  g.blendFunc(g.ONE,g.ONE);this.balls(L.map(x=>[x[0],x[1]*2,x[2],x[3]*.5]),true);g.blendFunc(g.ONE,g.ZERO);this.balls(L);g.enable(g.DEPTH_TEST);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 }
 along(p,u){const n=p.length-1,x=Math.min(n-1e-6,Math.max(0,u*n)),i=Math.floor(x),t=x-i,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(n,i+2)];return [0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));}
 conduct(){
  const g=this.gl,p=this.m.pt,s=this.st,Y=[1.,.74,.24],W=[1.,.95,.75],mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);g.disable(g.DEPTH_TEST);g.depthMask(false);g.blendFunc(g.ONE,g.ONE);
  this.tube(4.2,true);const deadSA=this.cut==='sa';
  const L=[[p.sa,9+6*s.sa,[1.,.72,.25],.35+.9*s.sa],[p.av,8+5*s.av,[1.,.72,.25],.35+.9*s.av]];if(deadSA)L.shift();if(s.esc>0)L.push([p.vesc,15,[1.,.45,.3],s.esc]);if(this.ecto)L.push([this.ecto,14,[1.,.3,.25],1.2]);
  this.balls(L,true);g.enable(g.DEPTH_TEST);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.blendFunc(g.ONE,g.ZERO);this.tube(.95,false);
  this.balls([[p.sa,3.4,deadSA?[.4,.42,.5]:mix(Y,W,s.sa)],[p.av,3.,mix(Y,W,s.av)]]);if(s.esc>0)this.balls([[p.vesc,2.6,[1.,.7,.55]]]);if(this.ecto)this.balls([[this.ecto,4.6,[1.,.36,.3]]]);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 }
 paintCor(){
  const g=this.gl,red={base:[.86,.16,.20],rim:[1.,.62,.58],k:[.22,.62,.6,2.6],al:.9,fade:1},blu={base:[.16,.36,.80],rim:[.55,.78,1.],k:[.22,.6,.6,2.6],al:.86,fade:1},M={base:[.20,.36,.56],rim:[.66,.86,1.],k:[.20,.62,.75,2.6],al:.93};
  this.mesh('svc',blu);this.mesh('ivc',blu);this.mesh('pv',{...red,base:[.72,.16,.26],al:.7});this.mesh('ao',red);this.mesh('pa',blu);this.mesh('la',M);this.mesh('ra',M);this.mesh('vent',M);
  g.depthFunc(g.GREATER);g.depthMask(false);this.cors(.16,0);g.depthFunc(g.LEQUAL);g.depthMask(true);
  g.depthMask(false);g.blendFunc(g.ONE,g.ONE);this.cors(.16,1.3,[1.,.12,.12]);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(true);this.cors(1,.45,this.tint&&this.tint.cor?[1.,.72,.2]:null);
 }
 /* ---------- overlay: leader labels, cut mark, clots (all HTML/SVG, so text stays sharp) ---------- */
 addLabel(k){const g=document.createElementNS(NS,'g');g.innerHTML='<line/><circle r="2.6"/><text></text>';if(k.cls)g.setAttribute('class',k.cls);this.ov.append(g);const t=g.querySelector('text');t.textContent=k.t;this.lab.push({...k,g,l:g.firstChild,c:g.children[1],x:t});}
 addDot(k){const g=document.createElementNS(NS,'g');g.setAttribute('class','clot');g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',k.t);g.dataset.case=k.id;g.innerHTML='<circle r="17" fill="transparent"/><circle class="d" r="7" fill="#fff" stroke="#c81d3a" stroke-width="3.5"/>';this.ov.append(g);this.ov.removeAttribute('aria-hidden');
  const go=()=>k.go();g.addEventListener('click',go);g.addEventListener('keydown',x=>{if(x.key==='Enter'||x.key===' '){x.preventDefault();go();}});this.marks.push({...k,g});}
 overlay(){
  const s=this.ov,W=this.W,H=this.H;if(this.vb!==W+','+H){this.vb=W+','+H;s.setAttribute('viewBox',`0 0 ${W} ${H}`);}
  const f=Math.min(1.12,Math.max(.78,W/460));
  for(const L of this.lab){const on=this.showLab&&!(L.hide&&L.hide(this))&&!(this.cut&&this.cutL&&L.id===this.cutL.at);L.g.style.display=on?'':'none';if(!on)continue;
   const p=this.proj(L.p,L.raw),x=p[0]+L.d[0]*f,y=p[1]+L.d[1]*f,a=L.d[0]===0?'middle':L.d[0]<0?'end':'start',tw=(L.w=L.w||L.x.getComputedTextLength()||0)+9,tx=a==='end'?Math.max(tw,x):a==='start'?Math.min(W-tw,x):x;
   L.x.setAttribute('x',(tx+(a==='end'?-4:a==='start'?4:0)).toFixed(1));L.x.setAttribute('y',(y+5).toFixed(1));L.x.setAttribute('text-anchor',a);
   const ln=L.d[0]||L.d[1];L.l.style.display=L.c.style.display=ln?'':'none';if(ln){L.l.setAttribute('x1',p[0].toFixed(1));L.l.setAttribute('y1',p[1].toFixed(1));L.l.setAttribute('x2',tx.toFixed(1));L.l.setAttribute('y2',y.toFixed(1));L.c.setAttribute('cx',p[0].toFixed(1));L.c.setAttribute('cy',p[1].toFixed(1));}}
  if(this.cutG){this.cutG.style.display=this.cut?'':'none';if(this.cut){const p=this.proj(this.cutL.p),d=this.cutL.d,x=p[0]+d[0]*f,y=p[1]+d[1]*f,[ln,mk,bx,tx]=this.cutE;ln.setAttribute('d',`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`);mk.setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
    const w=this.cutW;const bxX=Math.min(W-w-4,Math.max(4,d[0]<0?x-w:x));bx.setAttribute('x',bxX.toFixed(1));bx.setAttribute('y',(y-14).toFixed(1));bx.setAttribute('width',w);tx.setAttribute('x',(bxX+w/2).toFixed(1));tx.setAttribute('y',(y+5).toFixed(1));}}
  for(const k of this.marks){const p=this.proj(k.p,1);k.g.setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);k.g.classList.toggle('back',!this.facing(k.p));}
  for(const [k,e] of this.rg||[]){const p=this.where(k);e.setAttribute('cx',p[0].toFixed(1));e.setAttribute('cy',p[1].toFixed(1));}
  if(this.o.flows){if(!this.flG){this.flG=document.createElementNS(NS,'g');this.flG.setAttribute('class','h3flow');s.prepend(this.flG);}
   let h='';for(const f of this.mech.fl||[])for(const w of this.o.flows[f]||[]){const P=[];for(let i=0;i<=16;i++)P.push(this.proj(this.along(w.p,i/16),1));const e=P[16],b=P[14],l=Math.hypot(e[0]-b[0],e[1]-b[1])||1,x=(e[0]-b[0])/l,y=(e[1]-b[1])/l,F=v=>v.toFixed(1);h+=`<path d="M${P.slice(0,16).map(p=>F(p[0])+' '+F(p[1])).join('L')}"/><path class="h" d="M${F(e[0]+x*4)} ${F(e[1]+y*4)}L${F(e[0]-x*9-y*7)} ${F(e[1]-y*9+x*7)}L${F(e[0]-x*9+y*7)} ${F(e[1]-y*9-x*7)}Z"/>`;}this.flG.innerHTML=h;}
  this.arrow();
 }
 facing(p){const V=this.V,c=this.o.center||[0,3,0],z=q=>V[2]*q[0]+V[6]*q[1]+V[10]*q[2];return z(p)-z([4,-14,0])>-6;}
 /* vec: mean vector drawn in heart space; axis: the Lead II line, 60 degrees below horizontal */
 arrow(){
  if(!this.vecG){const g=this.vecG=document.createElementNS(NS,'g');g.setAttribute('class','h3vec');g.innerHTML='<path class="ax"/><text class="ax"></text><text class="ax"></text><text class="ax"></text><path class="v"/><path class="vh"/>';this.ov.append(g);}
  const [ax,t1,t2,t3,v,vh]=this.vecG.children,F=x=>x.toFixed(1);const A=this.o.axis;for(const e of [ax,t1,t2,t3])e.style.display=A?'':'none';
  if(A){const a=this.proj([-38,69,0],1),b=this.proj([42,-69,0],1),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;ax.setAttribute('d',`M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`);
   const P=(e,x,y,t)=>{e.setAttribute('x',F(x));e.setAttribute('y',F(y));e.textContent=t;};P(t1,a[0]-16,a[1]+10,'−');P(t2,b[0]+7,b[1]+2,'+');P(t3,b[0]+20,b[1]+1,'Lead II');}
  const s=this.vec;v.style.display=vh.style.display=s?'':'none';if(!s)return;const a=this.proj(s.a,1),b=this.proj(s.b,1),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,h=16;
  v.setAttribute('d',`M${F(a[0])} ${F(a[1])}L${F(b[0]-ux*h*.7)} ${F(b[1]-uy*h*.7)}`);vh.setAttribute('d',`M${F(b[0])} ${F(b[1])}L${F(b[0]-ux*h-uy*h*.55)} ${F(b[1]-uy*h+ux*h*.55)}L${F(b[0]-ux*h+uy*h*.55)} ${F(b[1]-uy*h-ux*h*.55)}Z`);this.vecG.classList.toggle('rep',!!s.rep);
 }
 turn(y,p){ /* glide to a view angle by the short way round */
  this.sway=false;p=p||0;const T=2*Math.PI;let d=(y-this.yaw)%T;if(d>Math.PI)d-=T;if(d<-Math.PI)d+=T;const y0=this.yaw,p0=this.pitch;if(RMQ||Math.abs(d)+Math.abs(p-p0)<.02){this.yaw=y0+d;this.pitch=p;this.draw();return;}
  const id=this.anim=(this.anim||0)+1,t0=performance.now();const f=t=>{if(this.anim!==id||this.dead)return;const k=Math.min(1,Math.max(0,(t-t0)/650)),e=k*k*(3-2*k);this.yaw=y0+d*e;this.pitch=p0+(p-p0)*e;this.draw();if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);}
 dispose(){this.dead=this.lost=true;this.ac.abort();if(this.ro)this.ro.disconnect();const x=this.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();this.box.remove();}
 /* rings mark answers in find mode: [[structure,'yes'|'no'],...] */
 ring(l){(this.rg||[]).forEach(x=>x[1].remove());this.rg=(l||[]).map(([k,c])=>{const e=document.createElementNS(NS,'circle');e.setAttribute('class','h3ring '+c);e.setAttribute('r',18);this.ov.append(e);return [k,e];});}
 setCut(site,L){this.cut=site;this.cutL=L;if(!site){if(this.cutG)this.cutG.style.display='none';return;}
  if(!this.cutG){const g=this.cutG=document.createElementNS(NS,'g');g.setAttribute('class','h3cut');g.innerHTML='<path/><g><circle r="13"/><path d="M-6.5 -6.5L6.5 6.5M6.5 -6.5L-6.5 6.5"/></g><rect height="28" rx="14"/><text text-anchor="middle"></text>';this.ov.append(g);this.cutE=[...g.children];}
  this.cutE[3].textContent=L.t;this.cutG.style.display='';this.cutW=null;try{this.cutW=Math.ceil(this.cutE[3].getComputedTextLength())+24;}catch(e){}if(!this.cutW||this.cutW<30)this.cutW=L.t.length*9+30;}
 setCase(i){this.kase=i;const n=this.mask.length,a=new Uint8Array(n);if(i>=0)for(let k=0;k<n;k++)a[k]=this.mask[k]>>i&1?255:0;const g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,this.g.cor.m);g.bufferData(g.ARRAY_BUFFER,a,g.STATIC_DRAW);}
 setWalls(l){this.wall=l&&l.length?this.m.walls.map(w=>l.includes(w)?1:0):null;}
 /* ---------- interaction ---------- */
 drag(){const c=this.box,S={signal:this.ac.signal};let d=null;const mv=e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.n+=Math.abs(dx)+Math.abs(dy);if(d.n<5)return;if(this.sway){this.yaw+=Math.sin(this.ph)*.2;this.sway=false;}this.yaw+=dx*.0095;if(e.pointerType!=='touch')this.pitch=Math.max(-1.3,Math.min(1.3,this.pitch+dy*.0095));d.x=e.clientX;d.y=e.clientY;this.anim=(this.anim||0)+1;this.draw();};
  c.addEventListener('pointerdown',e=>{if(this.o.still)return;d={x:e.clientX,y:e.clientY,n:0};});window.addEventListener('pointermove',mv,S);window.addEventListener('pointerup',e=>{const q=d;d=null;if(q&&q.n<6&&this.onTap&&c.contains(e.target)){const r=c.getBoundingClientRect();this.onTap(e.clientX-r.left,e.clientY-r.top);}},S);window.addEventListener('pointercancel',()=>d=null,S);}
 view(y,p){this.sway=false;this.yaw=y;this.pitch=p||0;this.draw();}
 tick(dt){if(this.sway){this.ph+=dt*.00055;}}
 pick(x,y,parts){ /* which structure is under the finger: nodes, then conduction lines, then the front-most chamber */
  const m=this.m,D=(p)=>{const q=this.proj(p);return Math.hypot(q[0]-x,q[1]-y);};let b=null,bd=13;if(!parts){if(D(m.pt.sa)<20)return 'sa';if(D(m.pt.av)<18)return 'av';}
  if(!parts)for(const c of m.curves){const k=c.k==='bach'?'bach':c.k==='his'?'his':/^(rbb|rp1)$/.test(c.k)?'rbb':/^(lbb|laf|lpf|lsf)$/.test(c.k)?'lbb':null;if(!k)continue;for(let i=0;i<c.p.length;i+=3){const q=D(c.p.slice(i,i+3))-(k==='his'?3:0);if(q<bd){bd=q;b=k;}}}
  if(b)return b;let best=null,bz=9;
  for(const k of parts?['vent','ra','la','ao','pa','svc','ivc','pv','cor']:['vent','ra','la']){const p=m.by[k],P=new Uint16Array(m.buf.slice(m.off+p.p,m.off+p.p+p.n*8)),I=new Uint16Array(m.buf.slice(m.off+p.i,m.off+p.i+p.c*2)),S=[];
   for(let i=0;i<p.n;i++)S.push(this.proj([0,1,2].map(j=>m.lo[j]+P[i*4+j]/65535*m.sc)));
   for(let i=0;i<I.length;i+=3){const a=S[I[i]],b2=S[I[i+1]],c=S[I[i+2]],e=(u,v)=>(v[0]-u[0])*(y-u[1])-(v[1]-u[1])*(x-u[0]),A=e(a,b2),B=e(b2,c),C=e(c,a);if(!((A>=0&&B>=0&&C>=0)||(A<=0&&B<=0&&C<=0)))continue;const t=A+B+C;if(!t)continue;const z=(c[2]*A+a[2]*B+b2[2]*C)/t;
    if(z<bz){bz=z;best=k;if(k==='vent'){const s=new Uint8Array(m.buf,m.off+p.act,p.n*8);best=(s[I[i]*8+5]+s[I[i+1]*8+5]+s[I[i+2]*8+5])/3>125?'lv':'rv';}}}}
  return best;}
 where(k){const p=this.m.pt;return this.proj({bach:this.m.curves.find(c=>c.k==='bach').p.slice(48,51)}[k]||p[k]);}
}
/* scenario time -> heart state. Same scenario objects as the flat drawing: sc.a atrial events, sc.q ventricular events (seconds). */
function stateAt(v,sc,t){
  const s=v.st;s.ra=s.rv=s.lv=s.hp=-999;s.sa=s.av=s.esc=s.beat=s.av1=s.sl=0;s.set=0;s.off=sc.off;const cl=x=>Math.max(0,Math.min(1,x));
  for(const a of sc.a){const d=t-a.t;if(d<-.03||d>.75)continue;s.ra=d*1000;if(d<.14)s.sa=Math.max(s.sa,1-Math.abs(d-.01)/.13);const e=a.q!=null?a.q-a.t-.04:.2;if(d>.075&&d<e+.06)s.av=Math.max(s.av,d<e?1:1-(d-e)/.06);}
  for(const q of sc.q){const d=t-q.t;if(d<-.06||d>.75)continue;const ms=d*1000;s.beat=cl((d-.03)/.13)*(1-cl((d-.27)/.2));s.beat=s.beat*s.beat*(3-2*s.beat);s.av1=s.sl=s.beat;
    if(q.src==='vent'){s.esc=d<0?0:1-cl(d/.3);s.set=4;s.rv=s.lv=ms;continue;}
    if(q.src==='junc')s.av=Math.max(s.av,d<-.05?0:1-cl((d+.05)/.2));
    s.hp=ms;s.rv=s.lv=ms;s.set={rbb:1,lbb:2,laf:3}[sc.off]||0;}
}
/* points of the flat 300x310 teaching heart -> heart space: affine fit plus a local correction */
let AF=null;function flat(m,x,y){
  const p=m.pt,A=[[96,48,p.sa],[150,116,p.av],[153,130,p.his],[108,82,p.ra],[204,78,[24,16,-6]],[112,185,[-14,-30,34]],[204,196,[42,-18,12]],[154,190,[12,-22,14]],[166,270,m.apex],[238,137,[46,4,-8]],[84,150,[-30,-28,26]]];
  if(!AF){const M=[0,1,2,3,4,5,6,7,8].map(()=>0),B=[[0,0,0],[0,0,0],[0,0,0]];for(const [u,v,q] of A){const r=[u,v,1];for(let i=0;i<3;i++){for(let j=0;j<3;j++){M[i*3+j]+=r[i]*r[j];B[j][i]+=r[i]*q[j];}}}
    const det=(a)=>a[0]*(a[4]*a[8]-a[5]*a[7])-a[1]*(a[3]*a[8]-a[5]*a[6])+a[2]*(a[3]*a[7]-a[4]*a[6]),d=det(M);AF=B.map(b=>[0,1,2].map(c=>{const n=M.slice();for(let r=0;r<3;r++)n[r*3+c]=b[r];return det(n)/d;}));}
  const f=(u,v)=>AF.map(c=>c[0]*u+c[1]*v+c[2]);const o=f(x,y);let W=.0004,R=[0,0,0];for(const [u,v,q] of A){const w=1/(Math.pow(Math.hypot(u-x,v-y),3)+20),g=f(u,v);W+=w;for(let i=0;i<3;i++)R[i]+=w*(q[i]-g[i]);}return o.map((c,i)=>c+R[i]/W);}
window.H3={load,View,stateAt,flat};
})();
