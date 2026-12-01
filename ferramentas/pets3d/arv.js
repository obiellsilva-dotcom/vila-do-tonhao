import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function rng(seed){let s=seed*9301+49297;return()=>{s=(s*16807)%2147483647;return s/2147483647}}
// textura de folha (formato de folha com nervura)
function folhaTex(tipo){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);
 if(tipo==='agulha'){g.strokeStyle='#fff';g.lineWidth=3;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(0,28);g.lineTo(i*8,-28);g.stroke()}}
 else if(tipo==='flor'){for(let k=0;k<5;k++){g.save();g.rotate(k*Math.PI*2/5);g.fillStyle='#fff';g.beginPath();g.ellipse(0,-13,9,14,0,0,7);g.fill();g.restore()}g.fillStyle='#ddd';g.beginPath();g.arc(0,0,6,0,7);g.fill()}
 else{g.fillStyle='#fff';g.beginPath();g.moveTo(0,-30);g.quadraticCurveTo(22,-8,0,30);g.quadraticCurveTo(-22,-8,0,-30);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;g.beginPath();g.moveTo(0,-26);g.lineTo(0,28);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function casca(){const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');g.fillStyle='#6b4a32';g.fillRect(0,0,64,256);
 for(let i=0;i<60;i++){g.strokeStyle=Math.random()<.5?'rgba(30,18,10,.5)':'rgba(160,120,85,.35)';g.lineWidth=1+Math.random()*2;const x=Math.random()*64;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+Math.random()*8-4,80,x+Math.random()*8-4,170,x+Math.random()*6-3,256);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
// galho cônico entre a e b
function galho(a,b,r0,r1,mat){const d=b.clone().sub(a),L=d.length();const g=new THREE.CylinderGeometry(r1,r0,L,10,4,true);g.translate(0,L/2,0);const m=new THREE.Mesh(g,mat);m.position.copy(a);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
// cores
const PAL={verde:['#1f4d1f','#2f6e2a','#468c36','#63a845','#84c05a'],verde2:['#1c4a24','#2a6431','#3f8341','#5b9e52','#79b866'],praca:['#1e5028','#2c6c37','#43894a','#5fa45b','#80bf70'],
 rosa:['#b73a7a','#d6559a','#ec7fb6','#f6a6cd','#ffd0e6'],amarelo:['#c9900f','#e2b01c','#f4cc35','#ffe066','#fff2a6'],pinho:['#173f26','#1f5130','#2a6740','#3a7d4e','#4f9461'],manga:['#1f4a22','#2a5f2a','#3a7633','#4f8d40','#6aa651'],roxo:['#4a2e8a','#6340b0','#7d5bd0','#9b7fe6','#bfa8f5'],arauc:['#163a1c','#1f4f26','#2b6630','#3b7d3d','#56964f'],coco:['#2f5e1e','#3f7a28','#57962f','#77ae3f','#9cc65a'],moita:['#24521f','#336d2a','#4a8a37','#66a548','#86bf5e']};
export function arvore(o){const R=rng(o.seed||1),g=new THREE.Group();const est=o.estilo||'A',tipo=o.tipo||'redonda';
 const mCasca=new THREE.MeshStandardMaterial({map:casca(),color:tipo==='pinho'?0x7a5a42:0xffffff,roughness:.95});
 const H=o.alt||1.0,cores=PAL[o.cor||'verde'];
 if(tipo==='araucaria')return araucaria(o,R,cores,H);
 if(tipo==='coqueiro')return coqueiro(o,R,cores,H);
 // tronco e galhos
 const pontas=[];const topo=V((R()-.5)*.05,H*.55,(R()-.5)*.05);
 if(tipo==='pinho'){g.add(galho(V(0,0,0),V(0,H*1.4,0),.045,.01,mCasca))}
 else if(tipo==='moita'){for(let i=0;i<6;i++){const a=i/6*Math.PI*2+R();pontas.push(V(Math.cos(a)*H*.14,H*(.08+R()*.06),Math.sin(a)*H*.14))}pontas.push(V(0,H*.16,0))}
 else{const base=V(0,0,0);g.add(galho(base,topo,.06,.035,mCasca));
  const nb=5+Math.floor(R()*3);for(let i=0;i<nb;i++){const a=i/nb*Math.PI*2+R()*.6,el=.35+R()*.45,len=H*(.3+R()*.12),s=topo.clone().add(V(0,-R()*.08,0));const e=s.clone().add(V(Math.cos(a)*len*Math.cos(el*.9),len*Math.sin(el)*1.1,Math.sin(a)*len*Math.cos(el*.9)));
   g.add(galho(s,e,.03,.012,mCasca));pontas.push(e);const e2=e.clone().add(V(Math.cos(a+.8)*len*.4,len*.35,Math.sin(a+.8)*len*.4));g.add(galho(e,e2,.012,.006,mCasca));pontas.push(e2)}
  pontas.push(topo.clone().add(V(0,H*.3,0)));pontas.push(topo.clone().add(V(.12,H*.22,-.05)));pontas.push(topo.clone().add(V(-.1,H*.24,.06)))}
 // copa: grupos de folhas
 const grupos=[];
 if(tipo==='pinho'){for(let i=0;i<8;i++){const y=H*(.25+i*.15),r=H*(.27-i*.03);for(let k=0;k<7;k++){const a=k/7*Math.PI*2+i;grupos.push({c:V(Math.cos(a)*r*.55,y,Math.sin(a)*r*.55),r:r*.55,camada:i/6})}grupos.push({c:V(0,y+.03,0),r:r*.5,camada:i/6})}}
 else if(tipo==='moita'){for(const p of pontas)for(let k=0;k<2;k++)grupos.push({c:p.clone().add(V((R()-.5)*.1,(R()-.5)*.05,(R()-.5)*.1)),r:H*(.1+R()*.04)})}
 else for(const p of pontas){for(let k=0;k<4;k++)grupos.push({c:p.clone().add(V((R()-.5)*.16,(R()-.3)*.1,(R()-.5)*.16)),r:H*((o.miuda?.08:.12)+R()*.06)})}
 // centro e raio da copa (para sombra interna)
 const cc=V(0,0,0);grupos.forEach(q=>cc.add(q.c));cc.multiplyScalar(1/grupos.length);let rc=0;grupos.forEach(q=>rc=Math.max(rc,q.c.distanceTo(cc)+q.r));
 const luz=V(-.5,.8,.4).normalize();
 const corLuz=(w,j)=>{const nn=w.clone().sub(cc).normalize();let k=(nn.dot(luz)*.5+.5)*.78+(j||0);const fundo=Math.min(1,w.distanceTo(cc)/rc);k*=.55+.45*fundo;k=Math.max(0,Math.min(.999,k));const a=Math.floor(k*4);const C=new THREE.Color(cores[a]).lerp(new THREE.Color(cores[a+1]),(k*4)%1);return C};
 if(est==='B'){ // low-poly facetado
  const m=new THREE.MeshStandardMaterial({flatShading:true,roughness:.8,vertexColors:true});
  for(const q of grupos){const geo=new THREE.IcosahedronGeometry(q.r*1.05,1);const p=geo.attributes.position,col=[];for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));v.multiplyScalar(1+(R()-.5)*.25);p.setXYZ(i,v.x,v.y,v.z);const w=q.c.clone().add(v);const k=Math.max(0,Math.min(1,(w.clone().sub(cc).normalize().dot(luz)*.5+.5)*.75));const C=new THREE.Color(cores[Math.min(4,Math.floor(k*5))]);col.push(C.r,C.g,C.b)}
   geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();const me=new THREE.Mesh(geo,m);me.position.copy(q.c);g.add(me)}
  return g}
 const bolhas=(rugo)=>{const m=new THREE.MeshStandardMaterial({roughness:.9,vertexColors:true});
  for(const q of grupos){const geo=new THREE.SphereGeometry(q.r*(est==='C'?1:.92),28,20);const p=geo.attributes.position,col=[];for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));const n=Math.sin(v.x*41+q.c.x*9)*Math.sin(v.y*37)*Math.sin(v.z*43);v.multiplyScalar(1+n*rugo);p.setXYZ(i,v.x,v.y,v.z);const C=corLuz(q.c.clone().add(v),0);C.multiplyScalar(.62+.38*Math.max(0,v.y/q.r*.5+.5));col.push(C.r,C.g,C.b)}
   geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();const me=new THREE.Mesh(geo,m);me.position.copy(q.c);g.add(me)}};
 if(est==='C'){bolhas(.09);return g}
 bolhas(.05);
 // A e D: folhas individuais (cartões com textura de folha)
 const n=est==='D'?4000:6000,tam=(est==='D'?.085:.065)*H*(tipo==='pinho'?1.2:1);
 const tx=folhaTex(tipo==='pinho'?'agulha':(o.flor?'flor':'folha'));
 const fm=new THREE.MeshStandardMaterial({map:tx,alphaTest:.5,side:THREE.DoubleSide,roughness:.75,vertexColors:false});
 const geo=new THREE.PlaneGeometry(tam,tam*(tipo==='pinho'?1.5:1.2));const im=new THREE.InstancedMesh(geo,fm,n);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),C=new THREE.Color();

 for(let i=0;i<n;i++){const q=grupos[Math.floor(R()*grupos.length)];const d=V(R()*2-1,R()*2-1,R()*2-1).normalize();const rr=q.r*(.88+R()*.3);const p=q.c.clone().add(d.clone().multiplyScalar(rr));
  Q.setFromUnitVectors(V(0,0,1),d.clone().add(V((R()-.5),(R()-.5)+.3,(R()-.5))).normalize());const sc=.7+R()*.6;M.compose(p,Q,V(sc,sc,sc));im.setMatrixAt(i,M);
  C.copy(corLuz(p,(R()-.5)*.2));C.multiplyScalar(.7+.3*Math.max(0,d.y*.5+.5));im.setColorAt(i,C)}
 g.add(im);
 if(o.fruta){const fm2=new THREE.MeshStandardMaterial({color:0xf2a51a,roughness:.5});for(let i=0;i<14;i++){const q=grupos[Math.floor(R()*grupos.length)];const d=V(R()*2-1,-R()*.6,R()*2-1).normalize();const f=new THREE.Mesh(new THREE.SphereGeometry(.018*H,8,6),fm2);f.scale.set(1,1.3,1);f.position.copy(q.c).add(d.multiplyScalar(q.r*1.02));g.add(f)}}
 return g}

function cartoes(g,n,tam,tex,pos,cores,R,asp){const fm=new THREE.MeshStandardMaterial({map:tex,alphaTest:.45,side:THREE.DoubleSide,roughness:.8});const geo=new THREE.PlaneGeometry(tam,tam*(asp||1.3));const im=new THREE.InstancedMesh(geo,fm,n);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),C=new THREE.Color();
 for(let i=0;i<n;i++){const [p,d,k]=pos(i);Q.setFromUnitVectors(V(0,1,0),d);const sc=.75+R()*.5;M.compose(p,Q,V(sc,sc,sc));im.setMatrixAt(i,M);C.set(cores[Math.max(0,Math.min(4,Math.floor(k*5)))]);im.setColorAt(i,C)}g.add(im)}
function araucaria(o,R,cores,H){const g=new THREE.Group();const mc=new THREE.MeshStandardMaterial({map:casca(),color:0xb08a6a,roughness:.95});
 const HT=H*1.85,topo=HT*.97;g.add(galho(V(0,0,0),V(0,HT*.93,0),.05,.02,mc));const tufos=[];
 const andares=5;for(let a=0;a<andares;a++){const y=HT*(.66+a*.065),n=6+(a%2);const len=H*(.62-a*.1);for(let i=0;i<n;i++){const ang=i/n*Math.PI*2+a*.6+R()*.25;const cx=Math.cos(ang),cz=Math.sin(ang);
   const s0=V(0,y,0),m=V(cx*len*.7,y+(topo-y)*.25,cz*len*.7),e=V(cx*len,topo-R()*.03*H,cz*len);g.add(galho(s0,m,.013,.008,mc));g.add(galho(m,e,.008,.004,mc));tufos.push({p:e,r:.09*H+len*.08})}}
 tufos.push({p:V(0,topo,0),r:.08*H});const tex=folhaTex('agulha');const luz=V(-.5,.8,.4).normalize();
 cartoes(g,5000,.045*H,tex,(i)=>{const t=tufos[i%tufos.length];const a=R()*6.283,rr=Math.sqrt(R())*t.r;const d=V(Math.cos(a)*rr/t.r*.9,.55+R()*.5,Math.sin(a)*rr/t.r*.9).normalize();const p=t.p.clone().add(V(Math.cos(a)*rr,(R()-.3)*.03*H,Math.sin(a)*rr));const k=(d.dot(luz)*.5+.5)*.7+R()*.25;return [p,d,k]},cores,R,1.7);
 return g}
function coqueiro(o,R,cores,H){const g=new THREE.Group();const c=document.createElement('canvas');c.width=32;c.height=128;const x=c.getContext('2d');x.fillStyle='#8a6a4a';x.fillRect(0,0,32,128);for(let i=0;i<128;i+=8){x.fillStyle='rgba(50,30,15,.55)';x.fillRect(0,i,32,2);x.fillStyle='rgba(200,170,130,.3)';x.fillRect(0,i+2,32,1)}const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(1,4);tx.colorSpace=THREE.SRGBColorSpace;
 const mc=new THREE.MeshStandardMaterial({map:tx,roughness:.9});const HT=H*1.7,cv=(R()-.5)*.5;const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(V(cv*Math.sin(t*1.6)*H*.5,t*HT,cv*.3*t*H))}
 for(let i=0;i<8;i++)g.add(galho(pts[i],pts[i+1],.04-.015*i/8,.04-.015*(i+1)/8,mc));const top=pts[8];
 // cocos
 const cm=new THREE.MeshStandardMaterial({color:0x6b5a2a,roughness:.6});for(let i=0;i<5;i++){const a=i/5*6.28;const k=new THREE.Mesh(new THREE.SphereGeometry(.035*H,10,8),cm);k.position.copy(top).add(V(Math.cos(a)*.04*H,-.05*H,Math.sin(a)*.04*H));g.add(k)}
 // folhas (frondes): eixo curvo + folíolos
 const fr=[];const nf=11;for(let f=0;f<nf;f++){const a=f/nf*Math.PI*2+R()*.3,up=f%3===0?1.1:.7,L=H*(.55+R()*.12);const ax=[];for(let i=0;i<=12;i++){const t=i/12;ax.push(top.clone().add(V(Math.cos(a)*L*t,(up*t-t*t*(.5+up))*L*.75,Math.sin(a)*L*t)))}fr.push({ax,a})}
 const rm=new THREE.MeshStandardMaterial({color:0x6f8a3a,roughness:.8});for(const F of fr)for(let i=0;i<12;i++)g.add(galho(F.ax[i],F.ax[i+1],.006,.003,rm));
 const tex=folhaTex('folha');const luz=V(-.5,.8,.4).normalize();const per=110;
 cartoes(g,nf*per*2,.032*H,tex,(i)=>{const F=fr[Math.floor(i/(per*2))%nf],j=i%(per*2),lado=j%2?1:-1,t=.08+((j>>1)/per)*.9;const k0=Math.floor(t*12),p0=F.ax[k0],p1=F.ax[Math.min(12,k0+1)];const p=p0.clone().lerp(p1,t*12-k0);const dir=p1.clone().sub(p0).normalize();const side=V(-Math.sin(F.a),0,Math.cos(F.a)).multiplyScalar(lado);
  const d=side.clone().multiplyScalar(.9).add(V(0,-.35,0)).add(dir.clone().multiplyScalar(.35)).normalize();const off=d.clone().multiplyScalar(.06*H*(1-t*.55));const k=(V(0,1,0).dot(d)*.3+.5)*.8+R()*.15;return [p.clone().add(off),d,k]},cores,R,3.2);
 return g}
