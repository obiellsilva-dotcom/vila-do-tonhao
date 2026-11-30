import * as THREE from 'three';import {Escultura} from './sdf.js';import {pele,cores} from './pele.js';
export const OSSOS={corpo:[[0,.72,0],-1],pesc:[[0,.82,.32],0],cab:[[0,1.0,.5],1],mand:[[0,.975,.56],2],oe:[[.065,1.11,.52],2],od:[[-.065,1.11,.52],2],c1:[[0,.72,-.45],0],c2:[[0,.6,-.82],6],c3:[[0,.75,-1.12],7],fe1:[[.08,.72,.3],0],fe2:[[.085,.46,.33],9],fe3:[[.085,.2,.31],10],fd1:[[-.08,.72,.3],0],fd2:[[-.085,.46,.33],12],fd3:[[-.085,.2,.31],13],te1:[[.1,.68,-.28],0],te2:[[.1,.4,-.38],15],te3:[[.1,.2,-.32],16],td1:[[-.1,.68,-.28],0],td2:[[-.1,.4,-.38],18],td3:[[-.1,.2,-.32],19]};
const NB=Object.keys(OSSOS),B=n=>NB.indexOf(n);
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function esculpe(){const E=new Escultura();const c={bone:B('corpo')};
 E.ell([0,.72,.24],[.15,.19,.19],{k:.08,...c}).ell([0,.71,-.02],[.13,.15,.22],{k:.08,...c}).ell([0,.73,-.3],[.14,.15,.17],{k:.08,...c});
 E.ell([0,.8,.38],[.11,.13,.09],{k:.06,...c});// peito/juba
 E.cadeia([[0,.8,.3,.12],[0,.91,.42,.095],[0,.99,.5,.08]],{k:.06,bone:B('pesc')});
 const h={bone:B('cab')};
 E.ell([0,1.04,.54],[.098,.083,.1],{k:.05,...h});
 E.cone([0,1.02,.6],[0,.982,.79],.058,.019,{k:.045,...h});
 for(const s of [1,-1]){E.ell([.082*s,.995,.55],[.06,.052,.065],{k:.05,...h});            // bochecha
  E.ell([.05*s,1.075,.6],[.035,.018,.045],{k:.02,...h});                                  // sobrancelha
  E.ell([.058*s,1.052,.635],[.022,.015,.022],{k:.01,op:'-',...h});                         // órbita
  const o={bone:B(s>0?'oe':'od')};E.cone([.062*s,1.1,.52],[.115*s,1.31,.49],.056,.004,{k:.025,...o});
  E.ell([.085*s,1.19,.54],[.028,.08,.012],{k:.012,op:'-',...o})}
 E.ell([0,.988,.792],[.02,.016,.017],{k:.012,mat:3,...h});
 E.cone([0,.965,.56],[0,.952,.76],.045,.016,{k:.035,bone:B('mand')});
 for(const s of [1,-1]){const F=s>0?'fe':'fd',T=s>0?'te':'td';E.cadeia([[.08*s,.72,.3,.062],[.085*s,.46,.33,.04],[.085*s,.2,.31,.03],[.085*s,.05,.33,.03]],{k:.04,bones:[B(F+'1'),B(F+'2'),B(F+'3')]});E.ell([.085*s,.03,.36],[.034,.024,.046],{k:.03,bone:B(F+'3')});
  E.ell([.1*s,.68,-.3],[.075,.13,.12],{k:.06,bone:B(T+'1')});E.cadeia([[.1*s,.6,-.28,.06],[.1*s,.4,-.38,.042],[.1*s,.2,-.32,.03],[.1*s,.05,-.3,.03]],{k:.04,bones:[B(T+'1'),B(T+'2'),B(T+'3')]});E.ell([.1*s,.03,-.27],[.034,.024,.046],{k:.03,bone:B(T+'3')})}
 E.cadeia([[0,.72,-.42,.07],[0,.64,-.62,.13],[0,.6,-.82,.16]],{k:.06,bone:B('c1')});
 E.cadeia([[0,.6,-.82,.16],[0,.66,-1.02,.16]],{k:.06,bone:B('c2')});
 E.cadeia([[0,.66,-1.02,.16],[0,.82,-1.17,.12],[0,.97,-1.22,.06],[0,1.05,-1.22,.01]],{k:.05,bone:B('c3')});
 return E}
function fogoShader(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:{value:0},uF:{value:1}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float uT;uniform float uF;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
 void main(){float y=vUv.y,ax=abs(vUv.x-.5)*2.;float tur=fbm(vec2(vUv.x*3.5,y*2.5-uT*3.2))*1.1+fbm(vec2(vUv.x*8.+3.,y*6.-uT*6.))*.5;
  float larg=mix(.75,.05,pow(y,.8));float forma=1.-smoothstep(larg*.2,larg,ax+tur*.4-.2);float fim=smoothstep(1.,.35,y+tur*.35);float ini=smoothstep(0.,.18,y);
  float a=forma*fim*ini*uF*.85;float core=smoothstep(.55,1.,a*(1.3-y));vec3 c=mix(vec3(.02,.12,.9),vec3(.15,.65,1.),smoothstep(.1,.6,a));c=mix(c,vec3(.9,.98,1.),core);gl_FragColor=vec4(c*a*1.1,a*.8);}`})}
export function raposaReal(res=190){
 const E=esculpe();const geo=E.malha(res,[-.3,-.02,-1.45,.3,1.32,.9]);const P=geo.attributes.position,N=geo.attributes.normal,n=P.count;
 const O={cor:0x15181f,barriga:0xaab8d2,chifre:0x07080c,garra:0x07080c,escala:15,relevo:1,tipo:'pelo'};const mat=pele(O);
 const bi=new Float32Array(n*4),bw=new Float32Array(n*4);
 cores(geo,(x,y,z,i)=>{const d=E.dono(x,y,z);const acc={};for(const [v,b] of d.w){const w=Math.exp(-Math.max(0,v)/.018);acc[b]=(acc[b]||0)+w}
  const ar=Object.entries(acc).sort((a,b)=>b[1]-a[1]).slice(0,4);const sm=ar.reduce((a,b)=>a+b[1],0)||1;ar.forEach(([b,w],k)=>{bi[i*4+k]=+b;bw[i*4+k]=w/sm});
  const nz=N.getZ(i),ny=N.getY(i);let cl=0;
  if(z>.15&&y<.98&&y>.45)cl=ss(.1,.6,nz)*ss(.13,.05,Math.abs(x));             // peito
  if(z>.45&&y<1.02&&y>.9)cl=Math.max(cl,ss(1.02,.99,y)*ss(-.2,.3,-ny+.2));     // bochechas e queixo
  if(z<-1.08&&y>.85)cl=Math.max(cl,ss(.85,.95,y));                            // ponta da cauda
  let dk=0;if(y<.3)dk=ss(.3,.18,y);if(y>1.15)dk=Math.max(dk,ss(1.15,1.24,y)*ss(-.2,.3,-nz+.1));if(d.mat===3)dk=1;
  return [cl,dk,0]},O);
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Array.from(bi),4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(bw,4));
 const bones=NB.map(()=>new THREE.Bone());NB.forEach((k,i)=>{const [pv,pai]=OSSOS[k];const pp=pai>=0?OSSOS[NB[pai]][0]:[0,0,0];bones[i].position.set(pv[0]-pp[0],pv[1]-pp[1],pv[2]-pp[2]);if(pai>=0)bones[pai].add(bones[i])});
 const skel=new THREE.Skeleton(bones);const root=new THREE.Group();const bn=k=>bones[NB.indexOf(k)];
 const corpo=new THREE.SkinnedMesh(geo,mat);corpo.add(bones[0]);corpo.bind(skel);root.add(corpo);
 // pelo em camadas (shells)
 const NS=10;for(let L=1;L<=NS;L++){const m=pele(O);const k=L/NS;const ob=m.onBeforeCompile;
  m.transparent=true;m.depthWrite=false;
  m.onBeforeCompile=sh=>{ob(sh);sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=objectNormal*'+(k*.022).toFixed(4)+'*(1.-aMask.y*.6);');
   sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>',`float fz=h33(floor(vRest*vec3(260.,220.,260.))).x;if(fz<${(k*.95).toFixed(3)})discard;diffuseColor.a=${(1-k*.7).toFixed(3)};diffuseColor.rgb*=${(.75+k*.45).toFixed(3)};`)};
  m.customProgramCacheKey=()=>'shell'+L;const sm=new THREE.SkinnedMesh(geo,m);sm.bind(skel);sm.renderOrder=L;root.add(sm)}
 // olhos
 const olhoM=new THREE.MeshStandardMaterial({color:0x36c2ff,emissive:0x36c2ff,emissiveIntensity:1.3,roughness:.1});const pupM=new THREE.MeshBasicMaterial({color:0});
 const cp=OSSOS.cab[0];for(const s of [1,-1]){const g=new THREE.Group();const o=new THREE.Mesh(new THREE.SphereGeometry(.021,18,12),olhoM);o.scale.set(1.15,.75,1);g.add(o);const pu=new THREE.Mesh(new THREE.SphereGeometry(.021,10,8),pupM);pu.scale.set(.2,.7,.45);pu.position.set(s*.007,0,.01);g.add(pu);
  g.position.set(.058*s-cp[0],1.05-cp[1],.64-cp[2]);g.rotation.y=s*.75;bn('cab').add(g)}
 // presas
 const dM=new THREE.MeshStandardMaterial({color:0xeef4ff,roughness:.3});for(const s of [1,-1]){const d=new THREE.Mesh(new THREE.ConeGeometry(.007,.028,6),dM);d.position.set(.02*s,.962-cp[1],.75-cp[2]);d.rotation.x=Math.PI;bn('cab').add(d)}
 // fogo da cauda
 const fM=fogoShader();const fogo=new THREE.Group();for(let i=0;i<6;i++){const pl=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.45),fM);pl.geometry.translate(0,.62,0);pl.rotation.y=i*Math.PI/6;fogo.add(pl)}
 const c3=OSSOS.c3[0];fogo.position.set(0,.97-c3[1],-1.22-c3[2]);bn('c3').add(fogo);
 const q={root,corpo,bones,bn};
 const lerp=(a,b,k)=>a+(b-a)*k;
 // passo: mv 0..1 (parada -> andando). Ordem de raposa: TE, FE, TD, FD
 q.anim=(t,mv=0)=>{const w=Math.max(0,Math.min(1,mv));const sp=5.2,ph=t*sp;
  const perna=(n,fase,fr)=>{const f=ph+fase*Math.PI*2,sw=Math.sin(f),c=Math.cos(f),lift=Math.max(0,c);
   const u=bn(n+'1'),l=bn(n+'2'),p=bn(n+'3');
   if(fr){u.rotation.x=w*(-.42*sw);l.rotation.x=w*(lift*.75*(1-.3*sw));p.rotation.x=w*(-lift*.55+Math.max(0,-c)*.15)}
   else{u.rotation.x=w*(-.38*sw+.05);l.rotation.x=w*(-lift*.55);p.rotation.x=w*(lift*.9-.1*Math.max(0,-c))}};
  perna('te',0,0);perna('fe',.25,1);perna('td',.5,0);perna('fd',.75,1);
  const bob=Math.abs(Math.sin(ph))*.018;bones[0].position.y=OSSOS.corpo[0][1]+lerp(Math.sin(t*2)*.006,-bob+.008,w);
  bones[0].rotation.z=w*Math.sin(ph)*.035;bones[0].rotation.y=w*Math.sin(ph)*.03;bones[0].rotation.x=w*Math.sin(ph*2)*.012;
  bn('pesc').rotation.y=lerp(Math.sin(t*.6)*.15,-Math.sin(ph)*.035,w);bn('pesc').rotation.x=lerp(0,.08+Math.sin(ph*2)*.02,w);
  bn('cab').rotation.y=lerp(Math.sin(t*.6+.4)*.25,Math.sin(t*.5)*.08,w);bn('cab').rotation.x=lerp(Math.sin(t*.9)*.06,-.08-Math.sin(ph*2)*.025,w);
  bn('mand').rotation.x=.06+Math.max(0,Math.sin(t*.45))*.08*(1-w);
  const tw=k=>Math.max(0,Math.sin(t*1.3+k)*4-3.3)*.35*(1-w);bn('oe').rotation.z=-tw(0)+w*.05;bn('od').rotation.z=tw(2.1)-w*.05;bn('oe').rotation.x=bn('od').rotation.x=-w*.12;
  const ta=lerp(1.3,sp*.5,w),tA=lerp(1,.6,w);bn('c1').rotation.y=Math.sin(t*ta)*.15*tA;bn('c2').rotation.y=Math.sin(t*ta-.7)*.22*tA;bn('c3').rotation.y=Math.sin(t*ta-1.4)*.3*tA;
  bn('c1').rotation.x=w*.12;bn('c3').rotation.x=Math.sin(t*1.1)*.06-w*.1;
  fM.uniforms.uT.value=t};
 return q}
