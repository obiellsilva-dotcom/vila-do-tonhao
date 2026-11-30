import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function mats(){const P=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.42,metalness:0,clearcoat:.5,clearcoatRoughness:.3,sheen:.15,sheenColor:new THREE.Color(0xaee8ff)},o||{}));
 return {azul:P(0x1f6dff),azul2:P(0x1446c8),claro:P(0xcdeeff),branco:P(0xffffff),olho:new THREE.MeshPhysicalMaterial({color:0x0a1430,roughness:.05,clearcoat:1}),
 brilho:new THREE.MeshBasicMaterial({color:0xffffff}),rosa:P(0xff9ec8),ouro:P(0xffd54a,{metalness:.6,roughness:.25}),
 gema:new THREE.MeshPhysicalMaterial({color:0x8fe6ff,roughness:0,metalness:0,transmission:.6,thickness:.5,ior:2.2,emissive:0x2a8cff,emissiveIntensity:.7,clearcoat:1,flatShading:true}),
 asa:P(0x5fb8ff,{transparent:true,opacity:.9,side:THREE.DoubleSide,emissive:0x0a3a90,emissiveIntensity:.5}),bico:P(0x1b2a55),amarelo:P(0xffcf3a),fogo:new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.85,depthWrite:false})}}
const C1=new THREE.Color(0xffffff),C2=new THREE.Color(0x5fe0ff),C3=new THREE.Color(0x1a5cff);
function corFogo(m,k){if(k<.35)m.color.copy(C1).lerp(C2,k/.35);else m.color.copy(C2).lerp(C3,(k-.35)/.65)}
function chamaP(M){const m=M.fogo.clone();const g=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),m);return g}
function bola(m,r,sx,sy,sz){const g=new THREE.Mesh(new THREE.SphereGeometry(r,40,28),m);g.scale.set(sx||1,sy||1,sz||1);return g}
function at(o,x,y,z){o.position.set(x,y,z);return o}
function olhos(M,par,x,y,z,r){for(const s of [-1,1]){const g=new THREE.Group();const o=bola(M.olho,r,1,1.15,.7);g.add(o);const b=at(bola(M.brilho,r*.32),r*.25,r*.4,r*.62);g.add(b);g.add(at(bola(M.brilho,r*.14),-r*.3,-r*.35,r*.6));at(g,x*s,y,z);g.rotation.y=s*.35;par.add(g)}}
function gema(M,r){const g=new THREE.Mesh(new THREE.OctahedronGeometry(r,0),M.gema);g.scale.set(.8,1.15,.8);return g}
function orelha(M,mi,h,r){const g=new THREE.Group();const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,24),M.azul);o.position.y=h/2;g.add(o);if(mi){const i=new THREE.Mesh(new THREE.ConeGeometry(r*.6,h*.7,20),mi);i.position.set(0,h*.38,r*.35);g.add(i)}return g}
function perna(M,m,x,z,h,r){const g=new THREE.Group();g.add(at(new THREE.Mesh(new THREE.CapsuleGeometry(r,h,8,16),m),0,-h/2,0));g.add(at(bola(M.claro,r*1.15,1,.7,1.25),0,-h-r*.4,r*.2));at(g,x,0,z);return g}
function cauda(m,pts,r0,r1){const c=new THREE.CatmullRomCurve3(pts);const n=40,geo=new THREE.TubeGeometry(c,n,1,16,false);const p=geo.attributes.position,np=new THREE.Vector3();
 // afina o tubo
 for(let i=0;i<p.count;i++){const seg=Math.floor(i/17),t=seg/n,ce=c.getPointAt(Math.min(t,1));np.fromBufferAttribute(p,i).sub(ce).multiplyScalar(r0+(r1-r0)*t);p.setXYZ(i,ce.x+np.x,ce.y+np.y,ce.z+np.z)}geo.computeVertexNormals();return new THREE.Mesh(geo,m)}
// ---------- QUADRÚPEDE base (cachorro, raposa, dragão) ----------
function quad(M,o){const root=new THREE.Group(),corpo=new THREE.Group();root.add(corpo);
 const tronco=at(bola(o.mc||M.azul,.42,1,.9,1.25),0,.62,-.05);corpo.add(tronco);corpo.add(at(bola(M.claro,.3,1,.85,1),0,.58,.22));
 const cab=new THREE.Group();at(cab,0,1.12,.32);corpo.add(cab);cab.add(bola(o.mc||M.azul,.48,1.08,.98,1));
 const pernas=[];for(const [x,z] of [[-.22,.25],[.22,.25],[-.22,-.32],[.22,-.32]]){const p=perna(M,o.mc||M.azul,x,z,.28,.1);p.position.y=.5;corpo.add(p);pernas.push(p)}
 return {root,corpo,cab,pernas,tronco}}
export function cachorro(M){const q=quad(M,{});const {cab}=q;
 cab.add(at(bola(M.claro,.25,1.1,.78,1.15),0,-.16,.42));cab.add(at(bola(M.olho,.08,1.3,.9,1),0,-.05,.72));cab.add(at(bola(M.rosa,.07,1,.5,1),0,-.33,.55));
 olhos(M,cab,.19,.06,.38,.11);
 const orel=[];for(const s of [-1,1]){const e=new THREE.Group();const f=bola(M.azul2,.2,.5,1.05,.32);f.position.y=-.2;e.add(f);at(e,.47*s,.25,.02);e.rotation.z=s*.45;e.rotation.y=s*.3;cab.add(e);orel.push(e)}
 // coleira com diamante
 const col=new THREE.Mesh(new THREE.TorusGeometry(.27,.045,12,32),M.ouro);col.rotation.x=Math.PI/2;at(col,0,.86,.3);col.rotation.x=1.25;col.scale.set(1.15,1.15,1);q.corpo.add(col);const g=at(gema(M,.1),0,.72,.6);q.corpo.add(g);
 const rabo=new THREE.Group();at(rabo,0,.8,-.5);q.corpo.add(rabo);rabo.add(cauda(M.azul,[V(0,0,0),V(0,.15,-.12),V(0,.35,-.1)],.09,.06));rabo.add(at(bola(M.claro,.08),0,.37,-.1));
 q.anim=(t,mv)=>{rabo.rotation.z=Math.sin(t*18)*.5;orel.forEach((e,i)=>e.rotation.x=Math.sin(t*6+i)*.15);cab.rotation.z=Math.sin(t*2)*.06;cab.rotation.x=mv?0:Math.sin(t*1.5)*.05;g.rotation.y=t*2};
 q.boca=V(0,1.0,.95);return q}
export function raposa(M){const q=quad(M,{});const {cab}=q;cab.scale.set(1,.95,1);
 const foc=bola(M.claro,.2,.95,.7,1.35);at(foc,0,-.15,.42);cab.add(foc);cab.add(at(bola(M.olho,.065,1.2,.9,1),0,-.1,.7));
 cab.add(at(bola(M.claro,.3,1.3,.6,.8),0,-.2,.2));olhos(M,cab,.2,.06,.38,.105);
 const orel=[];for(const s of [-1,1]){const e=orelha(M,M.claro,.42,.17);at(e,.27*s,.3,-.02);e.rotation.z=-s*.28;cab.add(e);orel.push(e)}
 cab.add(at(gema(M,.07),0,.38,.33));
 const rabo=new THREE.Group();at(rabo,0,.75,-.52);q.corpo.add(rabo);const ra=cauda(M.azul,[V(0,0,0),V(0,.08,-.25),V(0,.3,-.45),V(0,.58,-.42)],.1,.2);rabo.add(ra);const pf=at(bola(M.claro,.17,1,1.2,1),0,.64,-.4);rabo.add(pf);const chama=new THREE.Group();at(chama,0,.72,-.4);rabo.add(chama);const lab=[];for(let i=0;i<14;i++){const b=chamaP(M);chama.add(b);lab.push(b)}q.chama=lab;
 q.ponta=rabo;q.anim=(t,mv)=>{lab.forEach((b,i)=>{const k=(t*1.6+i/14)%1;b.position.set(Math.sin(i*2.3+t*5)*.09*(1-k),-.05+k*.42,Math.cos(i*1.7+t*4)*.07*(1-k));const sz=.13*(1-k*.8);b.scale.set(sz,sz*1.7,sz);corFogo(b.material,k*.9);b.material.opacity=.92*(1-k)});rabo.rotation.y=Math.sin(t*3)*.35;rabo.rotation.x=Math.sin(t*2.2)*.08;orel.forEach((e,i)=>e.rotation.x=Math.max(0,Math.sin(t*1.3+i*2))*-.3);cab.rotation.y=Math.sin(t*.9)*.18};
 return q}
export function dragao(M){const q=quad(M,{});const {cab}=q;
 cab.add(at(bola(M.azul,.3,1.05,.75,1),0,-.12,.36));for(const s of [-1,1])cab.add(at(bola(M.olho,.035),.09*s,-.06,.66));
 olhos(M,cab,.2,.1,.36,.115);
 for(const s of [-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(.08,.34,20),M.ouro);at(c,.2*s,.42,-.1);c.rotation.set(-.6,0,-s*.3);cab.add(c)}
 for(let i=0;i<4;i++){const e=gema(M,.06-i*.008);at(e,0,.5-i*.02,-.15-i*.17);q.corpo.add(e);e.position.y=1.5-i*.22;e.position.z=.05-i*.18}
 q.tronco.material=M.azul;q.corpo.children[1].material=M.claro;
 const asas=[];for(const s of [-1,1]){const g=new THREE.Group();const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.35,.55,.85,.45);sh.quadraticCurveTo(.7,.25,.78,.1);sh.quadraticCurveTo(.55,.05,.6,-.1);sh.quadraticCurveTo(.35,-.05,0,-.1);
  const m=new THREE.Mesh(new THREE.ShapeGeometry(sh,16),M.asa);m.rotation.x=-Math.PI/2;g.add(m);g.scale.set(s*1.35,1.35,1.35);at(g,.2*s,.98,-.05);q.corpo.add(g);asas.push(g)}
 const rabo=new THREE.Group();at(rabo,0,.6,-.5);q.corpo.add(rabo);rabo.add(cauda(M.azul,[V(0,0,0),V(0,-.1,-.3),V(.1,-.05,-.6),V(.25,.1,-.75)],.18,.05));const pg=at(gema(M,.09),.27,.12,-.8);pg.rotation.z=-.8;rabo.add(pg);
 const fogo=new THREE.Group();cab.add(fogo);at(fogo,0,-.15,.7);const bolas=[];for(let i=0;i<22;i++){const b=chamaP(M);fogo.add(b);bolas.push(b)}
 q.anim=(t,mv,fire)=>{asas.forEach((a,i)=>{a.rotation.z=(i?-1:1)*(.25+Math.sin(t*10)*.55);a.rotation.y=(i?1:-1)*.25});q.corpo.position.y=.25+Math.sin(t*5)*.06;q.pernas.forEach((p,i)=>p.rotation.x=.5+Math.sin(t*5+i)*.1);rabo.rotation.y=Math.sin(t*2.5)*.4;
  const f=fire==null?Math.max(0,Math.sin(t*1.2)):fire;fogo.visible=f>.15;cab.rotation.x=-f*.15;bolas.forEach((b,i)=>{const k=((t*2.2+i/22)%1);b.position.set(Math.sin(i*7.1+t*9)*k*.16,Math.cos(i*3.3+t*7)*k*.1-k*.12,.05+k*1.0);const sz=(.05+k*.2)*Math.min(1,f*1.5);b.scale.set(sz,sz,sz*1.8);corFogo(b.material,k);b.material.opacity=.95*(1-k*k)})};
 return q}
export function papagaio(M){const root=new THREE.Group(),corpo=new THREE.Group();root.add(corpo);corpo.position.y=1.0;
 corpo.add(at(bola(M.azul,.34,1,1.2,1),0,0,0));
 const cab=new THREE.Group();at(cab,0,.5,.06);corpo.add(cab);cab.add(bola(M.azul,.37));
 for(const s of [-1,1])cab.add(at(bola(M.amarelo,.12,1,1,.35),.19*s,.07,.21));
 olhos(M,cab,.17,.07,.27,.095);
 const bico=new THREE.Group();at(bico,0,-.04,.31);cab.add(bico);
 const sup=new THREE.Mesh(new THREE.TorusGeometry(.11,.075,14,24,Math.PI*1.1),M.bico);sup.rotation.set(0,Math.PI/2,0);at(sup,0,-.02,0);bico.add(sup);bico.add(at(bola(M.bico,.1,1,.9,1),0,.0,.0));
 bico.add(at(bola(M.amarelo,.1,1.3,.6,.8),0,-.14,-.02));
 const top=new THREE.Group();at(top,0,.3,0);cab.add(top);for(let i=0;i<3;i++){const p=bola(M.azul2,.07,.7,2.4,.5);at(p,(i-1)*.06,.12,-.04-i*.03);p.rotation.set(-.6-i*.15,0,(i-1)*-.25);top.add(p)}
 cab.add(at(gema(M,.06),0,.31,.25));
 const asas=[];for(const s of [-1,1]){const g=new THREE.Group();for(let i=0;i<5;i++){const p=bola(i<2?M.azul2:M.azul,.09,.5,2.6-i*.25,.35);at(p,0,-.18-i*.02,-.12+i*.07);p.rotation.x=.25-i*.12;g.add(p)}const tp=bola(M.amarelo,.05,.6,1.6,.4);at(tp,0,-.42,.12);g.add(tp);at(g,.33*s,.15,-.02);asas.push(g);corpo.add(g)}
 const rabo=new THREE.Group();at(rabo,0,-.28,-.22);corpo.add(rabo);for(let i=0;i<4;i++){const p=bola(i%2?M.azul2:M.azul,.07,.7,3.2-i*.3,.35);at(p,(i-1.5)*.06,-.25,-.06);p.rotation.set(-.55,0,(i-1.5)*.12);rabo.add(p)}
 for(const s of [-1,1])corpo.add(at(bola(M.bico,.05,1,.6,1.5),.11*s,-.4,.06));
 const q={root,corpo,cab};q.anim=(t,mv)=>{corpo.position.y=1.0+Math.sin(t*4)*.08;asas.forEach((a,i)=>{const s=i?1:-1;a.rotation.z=s*(1.1+Math.sin(t*15)*.7);a.rotation.y=s*.2});cab.rotation.z=Math.sin(t*1.7)*.15;cab.rotation.y=Math.sin(t*.8)*.25;rabo.rotation.x=Math.sin(t*4)*.12;top.rotation.x=Math.sin(t*3)*.1};
 return q}
