import * as THREE from 'three';import {esculpe,OSSOS,NB} from './dragao2.js';import {pele,cores} from './pele.js';import {loft} from './dark.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);const S_=(x,y,z,w,h,o)=>Object.assign({p:V(x,y,z),w,h},o||{});
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export function dragaoReal(res=190){
 const E=esculpe();const geo=E.malha(res,[-.45,-.02,-1.42,.45,1.9,.9]);const P=geo.attributes.position,N=geo.attributes.normal,n=P.count;
 const mat=pele({});
 const bases=[[.066,1.69,.43],[-.066,1.69,.43],[.1,1.63,.43],[-.1,1.63,.43]];
 // pesos dos ossos (até 4) por vértice
 const bi=new Float32Array(n*4),bw=new Float32Array(n*4);
 cores(geo,(x,y,z,i)=>{const d=E.dono(x,y,z);
   // pesos
   const acc={};for(const [v,b] of d.w){const w=Math.exp(-Math.max(0,v)/.025);acc[b]=(acc[b]||0)+w}
   const ar=Object.entries(acc).sort((a,b)=>b[1]-a[1]).slice(0,4);const sum=ar.reduce((a,b)=>a+b[1],0)||1;ar.forEach(([b,w],k)=>{bi[i*4+k]=+b;bw[i*4+k]=w/sum});
   const nz=N.getZ(i),ny=N.getY(i);let bar=0;if(y>.35&&y<1.5&&z>-.25)bar=ss(.3,.65,nz)*ss(.55,.25,Math.abs(x)/.3)*ss(1.5,1.35,y);
   if(z<-.2&&y<.7)bar=Math.max(bar,ss(-.3,-.75,ny)*ss(.12,.03,Math.abs(x)));
   let ch=0;if(d.mat===1){const dm=Math.min(...bases.map(b=>Math.hypot(x-b[0],y-b[1],z-b[2])));ch=.35+.65*ss(.0,.14,dm)}
   return [bar,ch,d.mat===2?1:0]},Object.assign({},mat.userData.o,{chifre:0xece6d4}));
 // chifre: base escura -> marfim (via cor já misturada com ch parcial)
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Array.from(bi),4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(bw,4));
 // esqueleto
 const bones=NB.map(()=>new THREE.Bone());NB.forEach((k,i)=>{const [pv,pai]=OSSOS[k];const pp=pai>=0?OSSOS[NB[pai]][0]:[0,0,0];bones[i].position.set(pv[0]-pp[0],pv[1]-pp[1],pv[2]-pp[2]);if(pai>=0)bones[pai].add(bones[i])});
 const skel=new THREE.Skeleton(bones);const corpo=new THREE.SkinnedMesh(geo,mat);corpo.add(bones[0]);corpo.bind(skel);
 const root=new THREE.Group();root.add(corpo);const bn=k=>bones[NB.indexOf(k)];
 // olhos (presos à cabeça)
 const olhoM=new THREE.MeshStandardMaterial({color:0x36c2ff,emissive:0x36c2ff,emissiveIntensity:1.5,roughness:.15});const pupM=new THREE.MeshBasicMaterial({color:0x000000});
 const cabB=bn('cab');for(const s of [1,-1]){const g=new THREE.Group();const o=new THREE.Mesh(new THREE.SphereGeometry(.024,20,14),olhoM);o.scale.set(1,.72,1.15);g.add(o);const pu=new THREE.Mesh(new THREE.SphereGeometry(.024,12,10),pupM);pu.scale.set(.18,.62,.5);pu.position.set(s*.012,0,.012);g.add(pu);
  g.position.set(.093*s-0,1.632-1.56,.6-.42);g.rotation.y=s*.9;cabB.add(g)}
 // espinhos de cristal ao longo das costas e cauda
 const crM=new THREE.MeshPhysicalMaterial({color:0x5cc8ff,emissive:0x1a7cff,emissiveIntensity:1.2,roughness:.05,clearcoat:1,flatShading:true});
 const esp=[[1.5,.3,.07,'pesc'],[1.38,.22,.08,'pesc'],[1.25,.15,.09,'pesc'],[1.12,.0,.1,'corpo'],[.98,-.12,.11,'corpo'],[.82,-.2,.11,'corpo'],[.66,-.3,.1,'corpo'],[.55,-.4,.09,'c1'],[.47,-.55,.08,'c1'],[.45,-.72,.07,'c2'],[.48,-.88,.06,'c2'],[.55,-1.05,.05,'c3'],[.66,-1.18,.04,'c3']];
 for(const [y,z,h,b] of esp){const k=new THREE.Mesh(new THREE.ConeGeometry(h*.35,h,6),crM);const B0=bn(b);const wp=OSSOS[b][0];
  // empurra para fora da superfície ao longo do lado de trás
  let py=y,pz=z;for(let it=0;it<30;it++){if(E.f(0,py,pz)>0)break;py+=.012;pz-=.012}
  k.position.set(0,py+h*.35-wp[1],pz-h*.2-wp[2]);k.rotation.x=-.55;
  // ajusta posição relativa à hierarquia (pivôs acumulados)
  let par=NB.indexOf(b),acc=[0,0,0];const wpv=OSSOS[b][0];k.position.set(0,py+h*.3-wpv[1],pz-h*.15-wpv[2]);B0.add(k)}
 // ponta da cauda em seta de cristal
 const seta=new THREE.Shape();seta.moveTo(0,0);seta.lineTo(.07,-.09);seta.lineTo(0,.17);seta.lineTo(-.07,-.09);seta.lineTo(0,0);
 const sg=new THREE.Mesh(new THREE.ExtrudeGeometry(seta,{depth:.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.006}),crM);const c3=OSSOS.c3[0];sg.position.set(0,.88-c3[1],-1.33-c3[2]);sg.rotation.set(-.5,Math.PI/2,0);bn('c3').add(sg);
 // asas
 const memM=new THREE.MeshPhysicalMaterial({vertexColors:true,color:0x0c2a6a,emissive:0x061650,emissiveIntensity:.4,roughness:.55,side:THREE.DoubleSide,transparent:true,opacity:.96});
 const osM=new THREE.MeshPhysicalMaterial({color:0x10141e,roughness:.4,clearcoat:.5});const glowM=new THREE.MeshStandardMaterial({color:0x3fb4ff,emissive:0x3fb4ff,emissiveIntensity:2});
 const garM=new THREE.MeshStandardMaterial({color:0xcfe8ff,roughness:.3});
 const WZ=(x,y)=>-.32*x-.12*x*x+.04*y,P3=p=>V(p[0],p[1],WZ(p[0],p[1]));const asas=[],faiscas=[];
 for(const s of [1,-1]){const g=new THREE.Group();const pv=OSSOS.corpo[0];g.position.set(.15*s-pv[0],1.2-pv[1],-.08-pv[2]);bn('corpo').add(g);const sdz=V(0,0,1);
  const omb=[0,0],cot=[.24,.16],pul=[.42,.5];const dedos=[[[.62,.66],[.98,.78]],[[.72,.42],[1.08,.3]],[[.62,.18],[.88,-.12]],[[.5,0],[.56,-.36]]];const corpoAt=[.06,-.42];
  const sh=new THREE.Shape();sh.moveTo(...omb);sh.lineTo(...cot);sh.lineTo(...pul);sh.lineTo(...dedos[0][1]);
  for(let i=0;i<dedos.length;i++){const a=dedos[i][1],b=i<dedos.length-1?dedos[i+1][1]:corpoAt;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];const c=[m[0]+(pul[0]-m[0])*.42,m[1]+(pul[1]-m[1])*.42];sh.quadraticCurveTo(c[0],c[1],b[0],b[1])}
  sh.lineTo(...omb);const geo2=new THREE.ShapeGeometry(sh,14);const p2=geo2.attributes.position;const cols=[];
  for(let k=0;k<p2.count;k++){const x=p2.getX(k),y=p2.getY(k);p2.setZ(k,WZ(x,y));const d=Math.hypot(x-pul[0],y-pul[1]);const e=Math.min(1,d/.75);const vein=Math.min(1,...dedos.map(D=>{const ax=D[1][0]-pul[0],ay=D[1][1]-pul[1],L=Math.hypot(ax,ay);const t=Math.max(0,Math.min(1,((x-pul[0])*ax+(y-pul[1])*ay)/(L*L)));return Math.hypot(x-pul[0]-ax*t,y-pul[1]-ay*t)/.05}));cols.push(.1+.55*e*e+.2*(1-vein),.13+.55*e*e+.2*(1-vein),.28+.7*e*e+.2*(1-vein))}
  geo2.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo2.computeVertexNormals();const mem=new THREE.Mesh(geo2,memM.clone());g.add(mem);
  const osso=(pts,r0,r1)=>g.add(loft(pts.map((q,i)=>Object.assign(S_(...P3(q).toArray(),r0+(r1-r0)*i/(pts.length-1),r0+(r1-r0)*i/(pts.length-1)),{side:sdz})),osM,12));
  osso([omb,cot,pul],.05,.032);for(const d of dedos)osso([pul,d[0],d[1]],.024,.005);
  const ga=new THREE.Mesh(new THREE.ConeGeometry(.02,.09,8),garM);ga.position.copy(P3([pul[0],pul[1]+.055]));ga.rotation.z=-.3;g.add(ga);
  const pts2=sh.getPoints(12);const bi2=pts2.findIndex(q=>Math.abs(q.x-dedos[0][1][0])<1e-6&&Math.abs(q.y-dedos[0][1][1])<1e-6);const glowPts=pts2.slice(Math.max(0,bi2),pts2.length-1).map(q=>P3([q.x,q.y]));
  for(let k=0;k<glowPts.length-1;k++){const a=glowPts[k],b=glowPts[k+1];g.add(loft([S_(a.x,a.y,a.z,.005,.005,{side:sdz}),S_(b.x,b.y,b.z,.005,.005,{side:sdz})],glowM,6,false))}
  const fa=[];for(let k=0;k<26;k++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x6fe2ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));g.add(m);fa.push({m,o:glowPts[Math.floor(k/26*glowPts.length)],ph:k*.137})}
  faiscas.push(fa);g.userData.mem=mem;g.scale.x=s;asas.push(g)}
 // fogo realista (shader de turbulência em cones cruzados)
 const fogoM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:{value:0},uF:{value:0}},
  vertexShader:`varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv;varying vec3 vP;uniform float uT;uniform float uF;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
  void main(){float along=vUv.y;float across=abs(vUv.x-.5)*2.;
   float tur=fbm(vec2(vUv.x*4.,along*3.-uT*5.))*1.1+fbm(vec2(vUv.x*9.+3.,along*7.-uT*9.))*.5;
   float largura=mix(.18,1.,pow(along,.55));float forma=1.-smoothstep(largura*.25,largura,across+tur*.45-.22);
   float fim=smoothstep(1.,.45,along+tur*.35);float ini=smoothstep(0.,.05,along);
   float a=forma*fim*ini*uF;float core=smoothstep(.55,1.,a*(1.2-along));
   vec3 c=mix(vec3(.02,.12,.9),vec3(.15,.65,1.),smoothstep(.1,.6,a));c=mix(c,vec3(.9,.98,1.),core);
   gl_FragColor=vec4(c*a*1.1,a*.8);}`});
 const fogo=new THREE.Group();for(let i=0;i<6;i++){const pl=new THREE.Mesh(new THREE.PlaneGeometry(.75,1.7,1,1),fogoM);pl.geometry.translate(0,.85,0);pl.rotation.x=Math.PI/2;const w=new THREE.Group();w.add(pl);w.rotation.z=i*Math.PI/6;fogo.add(w)}
 const cp=OSSOS.cab[0];fogo.position.set(0,1.555-cp[1],.84-cp[2]);fogo.rotation.x=.08;bn('cab').add(fogo);
 const q={root,corpo,bones,bn};
 const lerp=(a,b,k)=>a+(b-a)*k;let fase=0,tl=null;const XA=new THREE.Vector3(1,0,0),YA=new THREE.Vector3(0,1,0),ZA=new THREE.Vector3(0,0,1);
 // mv 0..1: 0 = pairando parado, 1 = voando para a frente
 q.anim=(t,mv=0,fire)=>{const w=Math.max(0,Math.min(1,mv||0));const cic=t%35;let f=fire==null?(cic<2.6?Math.sin(Math.PI*cic/2.6):0):fire;f*=1-w;
  // fase da batida (frequência muda suave entre pairar e voar)
  const dt=tl==null?1/30:Math.max(0,Math.min(.1,t-tl));tl=t;fase+=dt*lerp(4,5.2,w);
  const st=Math.sin(fase-.45*Math.sin(fase));          // descida rápida, subida lenta
  const up=Math.max(0,Math.cos(fase));                    // subindo
  const pitch=w*1.05;
  asas.forEach((a,i)=>{const s=i?-1:1;const amp=lerp(.36,.75,w),base=lerp(.4,.25,w);
   const eh=new THREE.Euler(0,s*(-.7-st*.16),s*(st*.36+.4));const qh=new THREE.Quaternion().setFromEuler(eh);
   const qf=new THREE.Quaternion().setFromAxisAngle(XA,-pitch).multiply(new THREE.Quaternion().setFromAxisAngle(ZA,s*(st*.72+.22))).multiply(new THREE.Quaternion().setFromAxisAngle(XA,-1.3+up*.15)).multiply(new THREE.Quaternion().setFromAxisAngle(YA,s*.15));
   a.quaternion.copy(qh).slerp(qf,w);
   a.scale.set(s*(1-up*.22*w),1,1);a.userData.mem.material.emissiveIntensity=.35+Math.max(0,-Math.cos(fase))*.9;
   faiscas[i].forEach(F=>{const k=((t*1.4+F.ph)%1);F.m.position.set(F.o.x-k*.05,F.o.y-k*.35,F.o.z-k*.25-k*.4*w);const sz=.035*(1-k*.7);F.m.scale.set(sz,sz*1.6,sz);F.m.material.opacity=Math.min(1,(1-k)*(.6+Math.max(0,-Math.cos(fase))*.8))})});
  // corpo: sobe na descida da asa
  bones[0].rotation.x=pitch+Math.sin(fase+1.2)*.04*w;bones[0].rotation.z=w*Math.sin(t*.9)*.06;
  bones[0].position.y=OSSOS.corpo[0][1]+.12-st*lerp(.04,.05,w)+w*.05;bones[0].position.z=w*-.1;
  // pescoço e cabeça olham para a frente
  bn('pesc').rotation.x=lerp(.05*Math.sin(t*1.3)-f*.06,-.62+Math.sin(fase+2)*.03,w);bn('pesc').rotation.y=lerp(Math.sin(t*.7)*.12,Math.sin(t*.5)*.06,w);
  bn('cab').rotation.x=lerp(Math.sin(t*1.1)*.05-f*.12,-.38+Math.sin(fase+2.4)*.04,w);bn('cab').rotation.y=lerp(Math.sin(t*.7+.5)*.15,Math.sin(t*.5+.4)*.08,w);
  bn('mand').rotation.x=f*.42+Math.max(0,Math.sin(t*.9))*.03;
  // cauda: fica atrás e ondula em onda
  const tf=lerp(1.6,2.6,w),ta=lerp(1,1.4,w);
  bn('c1').rotation.x=lerp(0,-.95,w)+w*Math.sin(fase-1)*.05;bn('c1').rotation.y=Math.sin(t*tf)*.12*ta;
  bn('c2').rotation.x=lerp(Math.sin(t*2)*.05,.12+Math.sin(t*tf-.9)*.1,w);bn('c2').rotation.y=Math.sin(t*tf-.8)*.2*ta;
  bn('c3').rotation.x=w*(.1+Math.sin(t*tf-1.8)*.14);bn('c3').rotation.y=Math.sin(t*tf-1.6)*.28*ta;
  // pernas recolhidas no voo
  bn('pe').rotation.x=lerp(.1+Math.sin(fase-1.5)*.08,.95+Math.sin(fase-1.5)*.05,w);bn('pd').rotation.x=lerp(.1+Math.sin(fase-1.3)*.08,.95+Math.sin(fase-1.3)*.05,w);
  bn('be').rotation.x=lerp(Math.sin(t*2)*.1,.7,w);bn('bd').rotation.x=lerp(Math.sin(t*2+.3)*.1,.7,w);
  fogoM.uniforms.uT.value=t;fogoM.uniforms.uF.value=Math.min(1,f*1.4);fogo.visible=f>.02};
 return q}
