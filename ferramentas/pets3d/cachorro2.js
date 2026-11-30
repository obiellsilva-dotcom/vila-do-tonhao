import * as THREE from 'three';import {Escultura} from './sdf.js';import {pele,cores} from './pele.js';
export const OSSOS={corpo:[[0,.84,0],-1],pesc:[[0,.92,.3],0],cab:[[0,1.15,.52],1],mand:[[0,1.13,.58],2],oe:[[.055,1.25,.53],2],od:[[-.055,1.25,.53],2],c1:[[0,.9,-.42],0],c2:[[0,.9,-.56],6],c3:[[0,.82,-.7],7],
 fe1:[[.09,.82,.28],0],fe2:[[.09,.5,.27],9],fe3:[[.09,.2,.27],10],fd1:[[-.09,.82,.28],0],fd2:[[-.09,.5,.27],12],fd3:[[-.09,.2,.27],13],te1:[[.1,.8,-.3],0],te2:[[.1,.48,-.4],15],te3:[[.1,.22,-.36],16],td1:[[-.1,.8,-.3],0],td2:[[-.1,.48,-.4],18],td3:[[-.1,.22,-.36],19]};
const NB=Object.keys(OSSOS),B=n=>NB.indexOf(n);
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function esculpe(){const E=new Escultura();const c={bone:B('corpo')};
 E.ell([0,.82,.24],[.145,.22,.2],{k:.08,...c}).ell([0,.86,-.04],[.115,.13,.2],{k:.09,...c}).ell([0,.87,-.3],[.135,.15,.15],{k:.08,...c});
 for(const s of [1,-1])E.ell([.1*s,.88,.26],[.06,.14,.1],{k:.06,...c});
 E.cadeia([[0,.9,.3,.12],[0,1.04,.42,.095],[0,1.15,.5,.08]],{k:.06,bone:B('pesc')});
 const h={bone:B('cab')};
 E.ell([0,1.2,.56],[.082,.08,.1],{k:.05,...h});
 E.cone([0,1.185,.62],[0,1.15,.83],.058,.036,{k:.05,...h});
 for(const s of [1,-1]){E.ell([.058*s,1.16,.58],[.048,.045,.06],{k:.05,...h});
  E.ell([.044*s,1.238,.625],[.03,.015,.035],{k:.02,...h});
  E.ell([.05*s,1.215,.648],[.019,.013,.02],{k:.01,op:'-',...h});
  const o={bone:B(s>0?'oe':'od')};E.cone([.052*s,1.24,.53],[.08*s,1.43,.51],.045,.004,{k:.025,...o});E.ell([.066*s,1.32,.545],[.022,.07,.01],{k:.01,op:'-',...o})}
 E.ell([0,1.158,.838],[.03,.022,.02],{k:.015,mat:3,...h});
 E.cone([0,1.125,.58],[0,1.11,.79],.044,.03,{k:.035,bone:B('mand')});
 for(const s of [1,-1]){const F=s>0?'fe':'fd',T=s>0?'te':'td';
  E.cadeia([[.09*s,.8,.28,.065],[.09*s,.5,.27,.045],[.09*s,.2,.27,.035],[.09*s,.05,.29,.033]],{k:.04,bones:[B(F+'1'),B(F+'2'),B(F+'3')]});E.ell([.09*s,.03,.32],[.038,.026,.05],{k:.03,bone:B(F+'3')});
  E.ell([.1*s,.8,-.3],[.08,.15,.13],{k:.06,bone:B(T+'1')});
  E.cadeia([[.1*s,.72,-.28,.065],[.1*s,.48,-.4,.045],[.1*s,.22,-.36,.035],[.1*s,.05,-.34,.033]],{k:.04,bones:[B(T+'1'),B(T+'2'),B(T+'3')]});E.ell([.1*s,.03,-.31],[.038,.026,.05],{k:.03,bone:B(T+'3')})}
 E.cadeia([[0,.9,-.4,.05],[0,.9,-.56,.038]],{k:.04,bone:B('c1')});E.cadeia([[0,.9,-.56,.038],[0,.82,-.7,.028]],{k:.03,bone:B('c2')});E.cadeia([[0,.82,-.7,.028],[0,.7,-.78,.012]],{k:.02,bone:B('c3')});
 const HP=[0,1.17,.56],HS=1.24,hb=[B('cab'),B('mand'),B('oe'),B('od')];const sc=v=>v.map((x,i)=>HP[i]+(x-HP[i])*HS);
 for(const q of E.p)if(hb.includes(q.bone)){if(q.t==='e'){q.c=sc(q.c);q.r=q.r.map(x=>x*HS)}else{q.a=sc(q.a);q.b=sc(q.b);q.r1*=HS;q.r2*=HS}}
 return E}
const HP=[0,1.17,.56],HS=1.24,hsc=(x,y,z)=>[HP[0]+(x-HP[0])*HS,HP[1]+(y-HP[1])*HS,HP[2]+(z-HP[2])*HS];
export function cachorroReal(res=190){
 const E=esculpe();const geo=E.malha(res,[-.3,-.02,-1.0,.3,1.5,.95]);const P=geo.attributes.position,N=geo.attributes.normal,n=P.count;
 const O={cor:0x111318,barriga:0x1a3576,chifre:0x050608,garra:0x050608,escala:15,relevo:.6,tipo:'pelo'};const mat=pele(O);mat.sheen=.5;mat.roughness=.6;
 const bi=new Float32Array(n*4),bw=new Float32Array(n*4);
 cores(geo,(x,y,z,i)=>{const d=E.dono(x,y,z);const acc={};for(const [v,b] of d.w){const w=Math.exp(-Math.max(0,v)/.018);acc[b]=(acc[b]||0)+w}
  const ar=Object.entries(acc).sort((a,b)=>b[1]-a[1]).slice(0,4);const sm=ar.reduce((a,b)=>a+b[1],0)||1;ar.forEach(([b,w],k)=>{bi[i*4+k]=+b;bw[i*4+k]=w/sm});
  let cl=0;
  {const [hx,hy,hz]=[x,y,z];if(z>.64&&y<1.2&&y>1.04)cl=ss(.64,.72,z)*ss(.35,-.1,N.getY(i))}                                   // focinho
  for(const s of [1,-1]){{const e=hsc(.05*s,1.257,.636);cl=Math.max(cl,ss(.022,.01,Math.hypot(x-e[0],y-e[1],z-e[2])))}     // pintas da sobrancelha
   cl=Math.max(cl,ss(.055,.025,Math.hypot((x-.06*s)*1.2,y-.92,(z-.42)*1.4))*ss(.2,.5,N.getZ(i)))}                   // manchas do peito
  if(y<.28&&y>.07)cl=Math.max(cl,ss(.28,.18,y)*ss(-.3,.4,N.getZ(i))*.7);                                                   // patas
  if(z>-.3&&z<.2&&y<.72&&N.getY(i)<-.5)cl=Math.max(cl,.0);
  let dk=d.mat===3?1:0;return [cl,dk,0]},O);
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Array.from(bi),4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(bw,4));
 const bones=NB.map(()=>new THREE.Bone());NB.forEach((k,i)=>{const [pv,pai]=OSSOS[k];const pp=pai>=0?OSSOS[NB[pai]][0]:[0,0,0];bones[i].position.set(pv[0]-pp[0],pv[1]-pp[1],pv[2]-pp[2]);if(pai>=0)bones[pai].add(bones[i])});
 const skel=new THREE.Skeleton(bones);const root=new THREE.Group();const bn=k=>bones[NB.indexOf(k)];
 const corpo=new THREE.SkinnedMesh(geo,mat);corpo.add(bones[0]);corpo.bind(skel);root.add(corpo);
 // pelo curto em camadas
 const NS=6;for(let L=1;L<=NS;L++){const m=pele(O);m.sheen=.5;m.roughness=.6;const k=L/NS;const ob=m.onBeforeCompile;m.transparent=true;m.depthWrite=false;
  m.onBeforeCompile=sh=>{ob(sh);sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=objectNormal*'+(k*.007).toFixed(4)+';');
   sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>',`float fz=h33(floor(vRest*vec3(380.,300.,380.))).x;if(fz<${(k*.9).toFixed(3)})discard;diffuseColor.a=${(1-k*.6).toFixed(3)};diffuseColor.rgb*=${(.85+k*.3).toFixed(3)};`)};
  m.customProgramCacheKey=()=>'dshell'+L;const sm=new THREE.SkinnedMesh(geo,m);sm.bind(skel);sm.renderOrder=L;root.add(sm)}
 // olhos
 const olhoM=new THREE.MeshPhysicalMaterial({color:0x1468d8,emissive:0x1a80ff,emissiveIntensity:.9,roughness:.05,clearcoat:1});const pupM=new THREE.MeshBasicMaterial({color:0});
 const cp=OSSOS.cab[0];for(const s of [1,-1]){const g=new THREE.Group();const o=new THREE.Mesh(new THREE.SphereGeometry(.018,18,12),olhoM);o.scale.set(1.1,.8,1);g.add(o);const pu=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),pupM);pu.scale.set(.55,.62,.5);pu.position.set(s*.003,0,.01);g.add(pu);
  {const e=hsc(.05*s,1.214,.652);g.position.set(e[0]-cp[0],e[1]-cp[1],e[2]-cp[2])}g.scale.setScalar(HS);g.rotation.y=s*.6;bn('cab').add(g)}
 // coleira dourada com diamantes e pingente de cristal
 const ouro=new THREE.MeshPhysicalMaterial({color:0xd8b04a,metalness:1,roughness:.22,clearcoat:.6});
 const cris=new THREE.MeshPhysicalMaterial({color:0x8fe6ff,emissive:0x1a8cff,emissiveIntensity:1.4,roughness:.02,metalness:.1,clearcoat:1,flatShading:true});
 const col=new THREE.Group();const pp=OSSOS.pesc[0];col.position.set(0,1.0-pp[1],.375-pp[2]);col.rotation.x=-.86;bn('pesc').add(col);
 const tor=new THREE.Mesh(new THREE.TorusGeometry(.103,.02,14,56),ouro);col.add(tor);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const d=new THREE.Mesh(new THREE.OctahedronGeometry(.016,0),cris);d.position.set(Math.cos(a)*.103,Math.sin(a)*.103,.019);col.add(d)}
 const pend=new THREE.Mesh(new THREE.OctahedronGeometry(.03,0),cris);pend.scale.set(.75,1.3,.75);pend.position.set(0,-.15,.03);col.add(pend);const arg=new THREE.Mesh(new THREE.TorusGeometry(.014,.004,8,16),ouro);arg.position.set(0,-.125,.025);col.add(arg);
 // brasas azuis subindo em volta
 const brM=new THREE.MeshBasicMaterial({color:0x6fe2ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false});const brasas=[];
 for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),brM.clone());root.add(m);brasas.push({m,x:(Math.random()-.5)*.45,z:(Math.random()-.5)*1.1,ph:Math.random()})}
 const q={root,corpo,bones,bn};const lerp=(a,b,k)=>a+(b-a)*k;
 q.anim=(t,mv=0)=>{const w=Math.max(0,Math.min(1,mv));const sp=5.6,ph=t*sp;
  const perna=(n,fase,fr)=>{const f=ph+fase*Math.PI*2,sw=Math.sin(f),c=Math.cos(f),lift=Math.max(0,c);const u=bn(n+'1'),l=bn(n+'2'),p=bn(n+'3');
   if(fr){u.rotation.x=w*(-.4*sw);l.rotation.x=w*(lift*.7*(1-.3*sw));p.rotation.x=w*(-lift*.5+Math.max(0,-c)*.12)}
   else{u.rotation.x=w*(-.36*sw+.05);l.rotation.x=w*(-lift*.5);p.rotation.x=w*(lift*.85-.1*Math.max(0,-c))}};
  perna('te',0,0);perna('fe',.25,1);perna('td',.5,0);perna('fd',.75,1);
  const bob=Math.abs(Math.sin(ph))*.016;bones[0].position.y=OSSOS.corpo[0][1]+lerp(Math.sin(t*1.8)*.005,-bob+.007,w);
  bones[0].scale.set(1,1,1);bones[0].rotation.z=w*Math.sin(ph)*.03;bones[0].rotation.y=w*Math.sin(ph)*.025;
  bn('pesc').rotation.y=lerp(Math.sin(t*.55)*.18,-Math.sin(ph)*.03,w);bn('pesc').rotation.x=lerp(-.12+Math.sin(t*1.8)*.01,-.16,w);
  bn('cab').rotation.y=lerp(Math.sin(t*.55+.5)*.22,Math.sin(t*.5)*.06,w);bn('cab').rotation.x=lerp(.08+Math.sin(t*.8)*.05,.1-Math.sin(ph*2)*.02,w);
  bn('mand').rotation.x=lerp(.04+Math.max(0,Math.sin(t*.4))*.12,.05,w);
  const tw=k=>Math.max(0,Math.sin(t*1.1+k)*4-3.3)*.3*(1-w);bn('oe').rotation.z=-tw(0);bn('od').rotation.z=tw(2.3);
  const ta=lerp(2.2,7,w);bn('c1').rotation.y=Math.sin(t*ta)*.3;bn('c2').rotation.y=Math.sin(t*ta-.6)*.35;bn('c3').rotation.y=Math.sin(t*ta-1.2)*.4;bn('c1').rotation.x=-.1;
  cris.emissiveIntensity=1.1+Math.sin(t*2.5)*.5;
  brasas.forEach(B2=>{const k=(t*.35+B2.ph)%1;B2.m.position.set(B2.x+Math.sin(t*2+B2.ph*9)*.03,.02+k*1.0,B2.z);const sz=.012*(1-k*.6);B2.m.scale.set(sz,sz*1.6,sz);B2.m.material.opacity=Math.sin(k*Math.PI)*.8})};
 return q}
