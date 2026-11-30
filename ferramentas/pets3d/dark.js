import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
function escamas(rep){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);
 const r=16;for(let j=-1;j<18;j++)for(let i=-1;i<18;i++){const cx=i*r+(j%2?r/2:0),cy=j*r*.75;const g=x.createRadialGradient(cx,cy-3,1,cx,cy,r*.62);g.addColorStop(0,'#d0d0d0');g.addColorStop(.75,'#8a8a8a');g.addColorStop(1,'#303030');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r*.6,0,7);x.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);return t}
export function mats(){const S=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.5,metalness:.15,clearcoat:.35,clearcoatRoughness:.4,flatShading:false},o||{}));
 const E=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||2.2,roughness:.3});
 const bm=escamas([10,5]);const fx=(()=>{const c=document.createElement('canvas');c.width=8;c.height=128;const x=c.getContext('2d');for(let i=0;i<10;i++){const g=x.createLinearGradient(0,i*12.8,0,(i+1)*12.8);g.addColorStop(0,'#fff');g.addColorStop(.7,'#bbb');g.addColorStop(1,'#333');x.fillStyle=g;x.fillRect(0,i*12.8,8,12.8)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();return {cabeca:S(0x1a2030),pele:S(0x1a2030,{bumpMap:bm,bumpScale:.5}),pele2:S(0x0e121d,{bumpMap:bm,bumpScale:.4}),barriga:S(0x2a6cff,{roughness:.35,emissive:0x0a3aa0,emissiveIntensity:.5,map:fx,bumpMap:fx,bumpScale:3}),chifre:S(0xf2f0e8,{vertexColors:true,roughness:.3,clearcoat:1,emissive:0x0a2a60,emissiveIntensity:.12}),garra:new THREE.MeshStandardMaterial({color:0x9fe4ff,emissive:0x2a9cff,emissiveIntensity:1.4,roughness:.2}),
 glow:E(0x3fb4ff,2.5),olho:E(0x30b8ff,1.3),pupila:new THREE.MeshBasicMaterial({color:0x000000}),
 cristal:new THREE.MeshPhysicalMaterial({color:0x5cc8ff,emissive:0x1a7cff,emissiveIntensity:1.6,roughness:.05,metalness:.1,clearcoat:1,flatShading:true}),
 membrana:new THREE.MeshPhysicalMaterial({vertexColors:true,color:0x0c2a6a,emissive:0x061650,emissiveIntensity:.4,roughness:.6,side:THREE.DoubleSide,transparent:true,opacity:.95}),
 pelo:S(0x1a1f2e,{roughness:.75,clearcoat:.1}),pelo2:S(0x2b3550,{roughness:.8,clearcoat:.1}),bico:S(0x0d0d10,{roughness:.2,clearcoat:1}),
 fogo:new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.9,depthWrite:false})}}
// ---- loft: tubo com seções superelípticas ao longo de pontos ----
// st: [{p:Vector3, w, h, n(expoente), dy (desloca o centro p/ cima, fração de h)}]
export function loft(st,mat,seg=28,caps=true){const pos=[],idx=[];const X=V(1,0,0);
 for(let i=0;i<st.length;i++){const a=st[Math.max(0,i-1)].p,b=st[Math.min(st.length-1,i+1)].p;const t=b.clone().sub(a).normalize();
  let s=st[i].side?st[i].side.clone():X.clone();s.sub(t.clone().multiplyScalar(s.dot(t))).normalize();const u=t.clone().cross(s).normalize();if(u.y<0&&!st[i].side){u.negate();}
  const {w,h}=st[i],n=st[i].n||2.2,bot=st[i].bot==null?1:st[i].bot;
  for(let k=0;k<seg;k++){const ang=k/seg*Math.PI*2,c=Math.cos(ang),sn=Math.sin(ang);const cx=Math.sign(c)*Math.pow(Math.abs(c),2/n),cy=Math.sign(sn)*Math.pow(Math.abs(sn),2/n);
   const hh=cy<0?h*bot:h;const q=st[i].p.clone().add(s.clone().multiplyScalar(cx*w)).add(u.clone().multiplyScalar(cy*hh));pos.push(q.x,q.y,q.z)}}
 for(let i=0;i<st.length-1;i++)for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg,c=a+seg,d=b+seg;idx.push(a,c,b,b,c,d)}
 if(caps){for(const [i,rev] of [[0,1],[st.length-1,0]]){const c=pos.length/3;const p=st[i].p;pos.push(p.x,p.y,p.z);for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg;rev?idx.push(c,a,b):idx.push(c,b,a)}}}
 const uv=[];for(let i=0;i<st.length;i++)for(let k=0;k<seg;k++)uv.push(k/seg,i/(st.length-1));if(caps){uv.push(.5,0);uv.push(.5,1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return new THREE.Mesh(g,mat)}
const S_=(x,y,z,w,h,o)=>Object.assign({p:V(x,y,z),w,h},o||{});
function chifre(M,len,r,curva,m){const st=[];const N=16;for(let i=0;i<=N;i++){const t=i/N;const rr=r*(1-t*.92)*(1+.12*Math.max(0,Math.sin(t*N*1.6))*(1-t));st.push(S_(0,len*curva*.55*t*t,-t*len*(1-.25*t*t*curva*.4),rr,rr))}
 const me=loft(st,m||M.chifre,14);const p=me.geometry.attributes.position,cols=[];const seg=14;for(let k=0;k<p.count;k++){const i=Math.min(N,Math.floor(k/seg));const t=i/N;cols.push(.45+.55*t,.5+.5*t,.6+.4*t)}me.geometry.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));return me}
function garras(M,par,x,y,z,n,esc){for(let i=0;i<n;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.018*esc,.09*esc,8),M.garra);c.position.set(x+(i-(n-1)/2)*.035*esc,y,z+.04*esc);c.rotation.x=Math.PI/2+.5;par.add(c)}}
function cristal(M,r,alt){const g=new THREE.Mesh(new THREE.OctahedronGeometry(r,0),M.cristal);g.scale.set(.6,alt||1.6,.6);return g}
function olhoMau(M,par,x,y,z,r,rotY){for(const s of [-1,1]){const g=new THREE.Group();const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),M.olho);o.scale.set(1.4,.85,.55);g.add(o);const p=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),M.pupila);p.scale.set(.22,.7,.3);p.position.z=r*.42;g.add(p);
 const pal=new THREE.Mesh(new THREE.SphereGeometry(r*1.12,20,10,0,Math.PI*2,0,Math.PI*.3),M.pele2);pal.scale.set(1.45,.9,.75);pal.rotation.set(.35,0,.35*-1);pal.position.set(0,r*.2,0);g.add(pal);
 g.position.set(x*s,y,z);g.rotation.set(0,s*(rotY||.6),-s*.3);par.add(g)}}
// perna articulada: pts = quadril, joelho, tornozelo, pata
function perna(M,pts,rs,mat,esc){const st=pts.map((p,i)=>S_(p[0],p[1],p[2],rs[i],rs[i]*1.1));const g=new THREE.Group();g.add(loft(st,mat,16));const pe=pts[pts.length-1];
 const pata=loft([S_(pe[0],pe[1]-.01,pe[2]-.05,rs[3]*1.1,rs[3]*.6,{bot:.3}),S_(pe[0],pe[1]-.02,pe[2]+.04,rs[3]*1.25,rs[3]*.6,{bot:.3}),S_(pe[0],pe[1]-.03,pe[2]+.1,rs[3]*.9,rs[3]*.4,{bot:.3})],mat,16);g.add(pata);garras(M,g,pe[0],pe[1]-.03,pe[2]+.1,3,esc||1);return g}
// =================== DRAGÃO VIP (em pé, asas levantadas) ===================
export function dragao(M){const root=new THREE.Group(),corpo=new THREE.Group();root.add(corpo);const sd=V(1,0,0);
 // tronco vertical: quadril -> barriga -> peito -> pescoço
 const tr=[S_(0,.42,-.12,.12,.12),S_(0,.52,-.06,.25,.25,{bot:1.1}),S_(0,.72,.02,.28,.27,{bot:1.2}),S_(0,.95,.08,.26,.25,{bot:1.2}),S_(0,1.14,.12,.21,.2,{bot:1.15}),S_(0,1.3,.19,.15,.15),S_(0,1.44,.27,.12,.12),S_(0,1.55,.36,.11,.11)];
 corpo.add(loft(tr,M.pele,28));
 // placas da barriga (frente)
 const cur=new THREE.CatmullRomCurve3(tr.map(e=>e.p));
 {const bs=[];for(let i=0;i<=12;i++){const t=.06+i/12*.84,p=cur.getPointAt(t),fi=t*(tr.length-1),a=tr[Math.floor(fi)],b=tr[Math.min(tr.length-1,Math.ceil(fi))],f=fi-Math.floor(fi);const w=(a.w+(b.w-a.w)*f),h=(a.h*(a.bot||1)+(b.h*(b.bot||1)-a.h*(a.bot||1))*f);bs.push(S_(0,p.y,p.z+h*.62,w*.6,h*.42,{n:2}))}const pn=loft(bs,M.barriga,24);corpo.add(pn)}
 // cauda longa para trás com ponta em seta
 const cauda=new THREE.Group();cauda.position.set(0,.45,-.15);corpo.add(cauda);
 const ct=[S_(0,0,0,.13,.12),S_(0,-.08,-.25,.1,.09),S_(0,-.1,-.5,.075,.07),S_(0,-.04,-.75,.055,.05),S_(0,.08,-.98,.04,.035),S_(0,.25,-1.15,.028,.025),S_(0,.42,-1.25,.018,.016)];
 cauda.add(loft(ct,M.pele,18));const cc=new THREE.CatmullRomCurve3(ct.map(e=>e.p));
 for(let i=0;i<9;i++){const t=.05+i/8*.85,p=cc.getPointAt(t);const k=new THREE.Mesh(new THREE.ConeGeometry(.03*(1-t*.6),.13*(1-t*.5),8),M.cristal);k.position.set(0,p.y+ct[Math.round(t*6)].h*.9,p.z);k.rotation.x=-.7;cauda.add(k)}
 const seta=new THREE.Shape();seta.moveTo(0,0);seta.lineTo(.09,-.1);seta.lineTo(0,.2);seta.lineTo(-.09,-.1);seta.lineTo(0,0);const sg=new THREE.Mesh(new THREE.ExtrudeGeometry(seta,{depth:.015,bevelEnabled:true,bevelSize:.008,bevelThickness:.008}),M.cristal);sg.position.set(0,.44,-1.27);sg.rotation.set(-.6,Math.PI/2,0);cauda.add(sg);
 // espinhos nas costas (pescoço até quadril)
 for(let i=0;i<8;i++){const t=.12+i/7*.8,p=cur.getPointAt(t),e=tr[Math.min(tr.length-1,Math.round(t*(tr.length-1)))];const k=new THREE.Mesh(new THREE.ConeGeometry(.035,.15,8),M.cristal);k.position.set(0,p.y,p.z-e.h*.95);k.rotation.x=-1.9;corpo.add(k)}
 // pernas traseiras fortes (penduradas, joelho pra frente)
 for(const s of [-1,1]){corpo.add(loft([S_(.15*s,.66,-.08,.08,.08),S_(.21*s,.56,0,.13,.15),S_(.23*s,.45,.08,.11,.12),S_(.23*s,.4,.14,.07,.07)],M.pele,18));
  corpo.add(loft([S_(.22*s,.48,.05,.13,.14),S_(.24*s,.32,.15,.11,.11),S_(.24*s,.2,.04,.08,.085),S_(.24*s,.09,-.03,.065,.065)],M.pele,16));
  corpo.add(loft([S_(.24*s,.09,-.06,.075,.045,{bot:.4}),S_(.24*s,.06,.06,.1,.045,{bot:.4}),S_(.24*s,.05,.16,.09,.03,{bot:.4})],M.pele,14));
  for(let i=0;i<3;i++){const g=new THREE.Mesh(new THREE.ConeGeometry(.026,.13,8),M.garra);g.position.set(.24*s+(i-1)*.05,.03,.22);g.rotation.x=Math.PI/2+.7;corpo.add(g)}}
 // bracinhos com garras
 for(const s of [-1,1]){corpo.add(loft([S_(.17*s,1.12,.18,.06,.06),S_(.25*s,1.0,.26,.045,.045),S_(.22*s,.92,.36,.035,.035)],M.pele,12));for(let i=0;i<3;i++){const g=new THREE.Mesh(new THREE.ConeGeometry(.012,.06,6),M.garra);g.position.set(.22*s+(i-1)*.02,.89,.4);g.rotation.x=Math.PI/2+.9;corpo.add(g)}}
 // cabeça
 const cab=new THREE.Group();cab.position.set(0,1.64,.44);cab.scale.setScalar(1.35);corpo.add(cab);
 cab.add(loft([S_(0,0,-.17,.1,.1),S_(0,.03,-.08,.16,.15),S_(0,.03,.04,.165,.14,{n:2.3}),S_(0,0,.14,.13,.1,{n:2.6}),S_(0,-.03,.24,.1,.075,{n:2.8}),S_(0,-.05,.32,.08,.06,{n:2.8}),S_(0,-.06,.37,.05,.04)],M.cabeca,26));
 const mand=new THREE.Group();mand.position.set(0,-.1,.0);cab.add(mand);mand.add(loft([S_(0,.0,-.1,.11,.06),S_(0,-.01,.08,.11,.05,{n:2.5}),S_(0,0,.22,.08,.035,{n:2.5}),S_(0,.01,.31,.05,.025)],M.pele2,18));
 for(const s of [-1,1]){const d=new THREE.Mesh(new THREE.ConeGeometry(.014,.06,6),M.garra);d.position.set(.06*s,-.1,.26);d.rotation.x=Math.PI;cab.add(d)}
 
 olhoMau(M,cab,.088,.055,.115,.028,.75);
 for(const s of [-1,1]){const n=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),M.pupila);n.position.set(.035*s,-.02,.37);cab.add(n)}
 // chifres: 2 grandes curvados pra trás e pra cima + 2 menores + babados
 for(const s of [-1,1]){const c=chifre(M,.36,.042,.85);c.position.set(.085*s,.12,-.06);c.rotation.set(.12,s*.3,s*.08);cab.add(c);
  const c2=chifre(M,.16,.024,1.1);c2.position.set(.14*s,.05,-.07);c2.rotation.set(-.15,s*.65,0);cab.add(c2);
  const ba=new THREE.Shape();ba.moveTo(0,0);ba.lineTo(.12,.05);ba.lineTo(.07,-.02);ba.lineTo(.13,-.06);ba.lineTo(0,-.08);const bm=new THREE.Mesh(new THREE.ShapeGeometry(ba),M.membrana);bm.position.set(.15*s,0,-.08);bm.rotation.set(0,s>0?-.9:Math.PI+.9,0);cab.add(bm)}
 // asas de dragão (osso na borda, dedos, pele com recortes curvos)
 const asas=[],faiscas=[];
 const WZ=(x,y)=>-.32*x-.12*x*x+.04*y;   // curvatura/varredura p/ trás
 const P3=(p)=>V(p[0],p[1],WZ(p[0],p[1]));
 for(const s of [-1,1]){const g=new THREE.Group();g.position.set(.14*s,1.22,-.12);corpo.add(g);const sdz=V(0,0,1);
  const omb=[0,0],cot=[.24,.16],pul=[.42,.5];
  const dedos=[[[.62,.66],[.98,.78]],[[.72,.42],[1.08,.3]],[[.62,.18],[.88,-.12]],[[.5,0],[.56,-.36]]];
  const corpoAt=[.06,-.42];
  // contorno da pele
  const sh=new THREE.Shape();sh.moveTo(...omb);sh.lineTo(...cot);sh.lineTo(...pul);sh.lineTo(...dedos[0][1]);
  for(let i=0;i<dedos.length;i++){const a=dedos[i][1],b=i<dedos.length-1?dedos[i+1][1]:corpoAt;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];const c=[m[0]+(pul[0]-m[0])*.42,m[1]+(pul[1]-m[1])*.42];sh.quadraticCurveTo(c[0],c[1],b[0],b[1])}
  sh.lineTo(...omb);
  const geo=new THREE.ShapeGeometry(sh,14);const p=geo.attributes.position;const cols=[];
  for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k);p.setZ(k,WZ(x,y));const d=Math.hypot(x-pul[0],y-pul[1]);const e=Math.min(1,d/.75);cols.push(.12+.6*e,.16+.6*e,.32+.68*e)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();const mem=new THREE.Mesh(geo,M.membrana.clone());g.add(mem);
  // ossos: braço grosso e dedos curvos
  const osso=(pts,r0,r1)=>g.add(loft(pts.map((q,i)=>Object.assign(S_(...P3(q).toArray(),r0+(r1-r0)*i/(pts.length-1),r0+(r1-r0)*i/(pts.length-1)),{side:sdz})),M.pele2,10));
  osso([omb,cot,pul],.055,.035);
  for(const d of dedos)osso([pul,d[0],d[1]],.026,.006);
  const ga=new THREE.Mesh(new THREE.ConeGeometry(.024,.11,8),M.garra);ga.position.copy(P3([pul[0],pul[1]+.06]));ga.rotation.z=-.3;g.add(ga);
  // borda brilhante (recortes)
  const borda=[];const N=60;for(let k=0;k<=N;k++){}
  const pts2=sh.getPoints(12);const bi=pts2.findIndex(q=>Math.abs(q.x-dedos[0][1][0])<1e-6&&Math.abs(q.y-dedos[0][1][1])<1e-6);
  const edge=pts2.slice(Math.max(0,bi));const glowPts=edge.slice(0,edge.length-1).map(q=>P3([q.x,q.y]));
  for(let k=0;k<glowPts.length-1;k++){const a=glowPts[k],b=glowPts[k+1];g.add(loft([S_(a.x,a.y,a.z,.006,.006,{side:sdz}),S_(b.x,b.y,b.z,.006,.006,{side:sdz})],M.glow,6,false))}
  // faíscas que saem da borda quando bate a asa
  const fa=[];for(let k=0;k<26;k++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x6fe2ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));g.add(m);fa.push({m,o:glowPts[Math.floor(k/26*glowPts.length)],ph:k*.137})}
  faiscas.push(fa);g.userData.mem=mem;
  g.scale.x=s;asas.push(g)}
 // fogo
 const fogo=new THREE.Group();fogo.position.set(0,-.09,.36);cab.add(fogo);const chamas=[];for(let i=0;i<90;i++){const m=M.fogo.clone();const b=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),m);fogo.add(b);chamas.push(b)}
 const nucleo=new THREE.Mesh(new THREE.ConeGeometry(.07,.7,16,1,true),new THREE.MeshBasicMaterial({color:0xcff6ff,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));nucleo.rotation.x=-Math.PI/2;nucleo.position.z=.35;fogo.add(nucleo);
 const C1=new THREE.Color(0xe8fbff),C2=new THREE.Color(0x2ec4ff),C3=new THREE.Color(0x0b2bd0);
 const q={root,corpo,cab};
 q.anim=(t,mv,fire)=>{const f=fire==null?Math.max(0,Math.sin(t*1.1)*1.6-.6):fire;
  asas.forEach((a,i)=>{const s=i?-1:1;const b=Math.sin(t*4),vb=Math.cos(t*4);a.rotation.z=s*(b*.42-.02);a.rotation.y=s*(-.22-b*.16);a.rotation.x=b*.08;
   a.userData.mem.material.emissiveIntensity=.35+Math.max(0,-vb)*.9;
   faiscas[i].forEach(F=>{const k=((t*1.4+F.ph)%1);F.m.position.set(F.o.x-k*.05,F.o.y-k*.35,F.o.z-k*.25);const sz=.04*(1-k*.7);F.m.scale.set(sz,sz*1.6,sz);F.m.material.opacity=Math.min(1,(1-k)*(.7+Math.max(0,-vb)*.8))})});
  corpo.position.y=.15+Math.sin(t*4-1)*.05;cab.rotation.x=.1-f*.2+Math.sin(t*1.3)*.04;cab.rotation.y=Math.sin(t*.7)*.2;mand.rotation.x=f*.5;cauda.rotation.y=Math.sin(t*1.8)*.25;cauda.rotation.x=Math.sin(t*2.2)*.06;
  fogo.visible=f>.05;nucleo.scale.set(1,Math.min(1,f*1.3),1);nucleo.material.opacity=.6*Math.min(1,f*1.5);chamas.forEach((b,i)=>{const k=((t*2.0+i/90)%1);const sp=k*k;b.position.set(Math.sin(i*7.1+t*13)*(.02+sp*.2),Math.cos(i*3.3+t*11)*(.02+sp*.14)-sp*.2,k*1.15);const sz=(.05+k*.15)*Math.min(1,f*1.4);b.scale.set(sz,sz*.85,sz*1.6);
   if(k<.2)b.material.color.copy(C1).lerp(C2,k/.2);else b.material.color.copy(C2).lerp(C3,(k-.2)/.8);b.material.opacity=.85*(1-k*k)})};
 return q}
