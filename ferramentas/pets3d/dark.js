import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
function escamas(rep){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);
 const r=16;for(let j=-1;j<18;j++)for(let i=-1;i<18;i++){const cx=i*r+(j%2?r/2:0),cy=j*r*.75;const g=x.createRadialGradient(cx,cy-3,1,cx,cy,r*.62);g.addColorStop(0,'#d0d0d0');g.addColorStop(.75,'#8a8a8a');g.addColorStop(1,'#303030');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r*.6,0,7);x.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);return t}
export function mats(){const S=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.5,metalness:.15,clearcoat:.35,clearcoatRoughness:.4,flatShading:false},o||{}));
 const E=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||2.2,roughness:.3});
 const bm=escamas([10,5]);const fx=(()=>{const c=document.createElement('canvas');c.width=8;c.height=128;const x=c.getContext('2d');for(let i=0;i<10;i++){const g=x.createLinearGradient(0,i*12.8,0,(i+1)*12.8);g.addColorStop(0,'#fff');g.addColorStop(.7,'#bbb');g.addColorStop(1,'#333');x.fillStyle=g;x.fillRect(0,i*12.8,8,12.8)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();return {cabeca:S(0x1a2030),pele:S(0x1a2030,{bumpMap:bm,bumpScale:.5}),pele2:S(0x0e121d,{bumpMap:bm,bumpScale:.4}),barriga:S(0x2a6cff,{roughness:.35,emissive:0x0a3aa0,emissiveIntensity:.5,map:fx,bumpMap:fx,bumpScale:3}),chifre:S(0x2a3448,{roughness:.25,clearcoat:1,emissive:0x0a3a8a,emissiveIntensity:.5}),garra:new THREE.MeshStandardMaterial({color:0x9fe4ff,emissive:0x2a9cff,emissiveIntensity:1.4,roughness:.2}),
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
function chifre(M,len,r,curva,m){const st=[];for(let i=0;i<=10;i++){const t=i/10;st.push(S_(0,Math.sin(t*1.2)*len*.5*curva,-t*len,r*(1-t*.93),r*(1-t*.93)))}return loft(st,m||M.chifre,14)}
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
 
 olhoMau(M,cab,.097,.065,.105,.029,.75);
 for(const s of [-1,1]){const n=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),M.pupila);n.position.set(.035*s,-.02,.37);cab.add(n)}
 // chifres: 2 grandes curvados pra trás e pra cima + 2 menores + babados
 for(const s of [-1,1]){const c=chifre(M,.45,.05,1.0);c.position.set(.09*s,.12,-.08);c.rotation.set(-.15,s*.25,s*.05);cab.add(c);
  const c2=chifre(M,.2,.03,.6);c2.position.set(.15*s,.05,-.08);c2.rotation.set(-.3,s*.6,0);cab.add(c2);
  const ba=new THREE.Shape();ba.moveTo(0,0);ba.lineTo(.12,.05);ba.lineTo(.07,-.02);ba.lineTo(.13,-.06);ba.lineTo(0,-.08);const bm=new THREE.Mesh(new THREE.ShapeGeometry(ba),M.membrana);bm.position.set(.15*s,0,-.08);bm.rotation.set(0,s>0?-.9:Math.PI+.9,0);cab.add(bm)}
 // asas grandes levantadas
 const asas=[];for(const s of [-1,1]){const g=new THREE.Group();g.position.set(.14*s,1.22,-.12);corpo.add(g);const sdz=V(0,0,1);
  const pul=[.36,.62,-.14];g.add(loft([S_(0,0,0,.05,.05,{side:sdz}),S_(.18,.3,-.06,.035,.035,{side:sdz}),S_(...pul,.025,.025,{side:sdz})],M.pele2,10));
  for(let i=0;i<2;i++){const ga=new THREE.Mesh(new THREE.ConeGeometry(.022,.09,8),M.garra);ga.position.set(pul[0]+.02,pul[1]+.04+i*.02,pul[2]+.02-i*.04);ga.rotation.set(-.3,0,-.4);g.add(ga)}
  const dedos=[[.85,1.05,-.42],[1.12,.66,-.5],[1.05,.25,-.5],[.72,-.05,-.4]];
  for(const d of dedos)g.add(loft([S_(...pul,.018,.018,{side:sdz}),S_((pul[0]+d[0])/2,(pul[1]+d[1])/2+.03,(pul[2]+d[2])/2,.013,.013,{side:sdz}),S_(...d,.005,.005,{side:sdz})],M.pele2,8));
  const pts=[];dedos.forEach((d,i)=>{pts.push(d);if(i<dedos.length-1){const a=V(...d),b=V(...dedos[i+1]);pts.push(a.clone().add(b).multiplyScalar(.5).lerp(V(...pul),.36).toArray())}});pts.push([.08,-.12,-.05]);
  const vs=[0,0,0,...pul];pts.forEach(p=>vs.push(...p));const ix=[];const n=vs.length/3;for(let i=1;i<n-1;i++)ix.push(0,i,i+1);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));geo.setIndex(ix);const cols=[];for(let i=0;i<n;i++){const d=Math.hypot(vs[i*3],vs[i*3+1]);const k=Math.min(1,d/1.1);cols.push(.08+.92*k*k,.1+.9*k*k,.2+.8*k*k)}geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();g.add(new THREE.Mesh(geo,M.membrana));
  for(let i=0;i<pts.length-2;i++){const a=V(...pts[i]),b=V(...pts[i+1]);g.add(loft([S_(a.x,a.y,a.z,.007,.007,{side:sdz}),S_(b.x,b.y,b.z,.007,.007,{side:sdz})],M.glow,6,false))}
  g.traverse(m=>{if(m.isMesh){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)-.22*x*x-.05*Math.abs(y))}p.needsUpdate=true;m.geometry.computeVertexNormals()}});
  g.scale.x=s;asas.push(g)}
 // fogo
 const fogo=new THREE.Group();fogo.position.set(0,-.09,.36);cab.add(fogo);const chamas=[];for(let i=0;i<90;i++){const m=M.fogo.clone();const b=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),m);fogo.add(b);chamas.push(b)}
 const nucleo=new THREE.Mesh(new THREE.ConeGeometry(.07,.7,16,1,true),new THREE.MeshBasicMaterial({color:0xcff6ff,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));nucleo.rotation.x=-Math.PI/2;nucleo.position.z=.35;fogo.add(nucleo);
 const C1=new THREE.Color(0xe8fbff),C2=new THREE.Color(0x2ec4ff),C3=new THREE.Color(0x0b2bd0);
 const q={root,corpo,cab};
 q.anim=(t,mv,fire)=>{const f=fire==null?Math.max(0,Math.sin(t*1.1)*1.6-.6):fire;
  asas.forEach((a,i)=>{const s=i?-1:1;const b=Math.sin(t*4);a.rotation.z=s*(b*.35-.05);a.rotation.y=s*(-.75-b*.2)});
  corpo.position.y=.15+Math.sin(t*4-1)*.05;cab.rotation.x=.1-f*.2+Math.sin(t*1.3)*.04;cab.rotation.y=Math.sin(t*.7)*.2;mand.rotation.x=f*.5;cauda.rotation.y=Math.sin(t*1.8)*.25;cauda.rotation.x=Math.sin(t*2.2)*.06;
  fogo.visible=f>.05;nucleo.scale.set(1,Math.min(1,f*1.3),1);nucleo.material.opacity=.6*Math.min(1,f*1.5);chamas.forEach((b,i)=>{const k=((t*2.0+i/90)%1);const sp=k*k;b.position.set(Math.sin(i*7.1+t*13)*(.02+sp*.2),Math.cos(i*3.3+t*11)*(.02+sp*.14)-sp*.2,k*1.15);const sz=(.05+k*.15)*Math.min(1,f*1.4);b.scale.set(sz,sz*.85,sz*1.6);
   if(k<.2)b.material.color.copy(C1).lerp(C2,k/.2);else b.material.color.copy(C2).lerp(C3,(k-.2)/.8);b.material.opacity=.85*(1-k*k)})};
 return q}
