import * as THREE from 'three';import {folhaTex,casca,galho,arvore} from './arv.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function rng(seed){let s=seed*9301+49297;return()=>{s=(s*16807)%2147483647;return s/2147483647}}
export function arvoreNatal(){const R=rng(7),g=new THREE.Group(),camadas=7,H=7.4,luz=V(-.5,.8,.4).normalize();
 // neve na base
 const neveM=new THREE.MeshStandardMaterial({color:0xf3f8fc,roughness:.9});const nb=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.25,.12,48),neveM);nb.position.y=.06;g.add(nb);
 for(let i=0;i<16;i++){const a=R()*6.28,r=.8+R()*1.4;const m=new THREE.Mesh(new THREE.SphereGeometry(.18+R()*.18,14,10),neveM);m.scale.y=.45;m.position.set(Math.cos(a)*r,.12,Math.sin(a)*r);g.add(m)}
 // vaso vermelho com faixa dourada
 const vaso=new THREE.Mesh(new THREE.CylinderGeometry(.62,.5,.7,32),new THREE.MeshPhysicalMaterial({color:0xb3261e,roughness:.35,clearcoat:.6}));vaso.position.y=.47;g.add(vaso);
 const faixa=new THREE.Mesh(new THREE.CylinderGeometry(.635,.62,.12,32),new THREE.MeshStandardMaterial({color:0xffcf40,metalness:.8,roughness:.25}));faixa.position.y=.62;g.add(faixa);
 
 // folhagem: o pinheiro das árvores novas, bem maior
 const y0=.95,y1=H*.97;const pin=arvore({tipo:'pinho',cor:'pinho',estilo:'A',seed:11,alt:H/1.4});pin.position.y=.55;pin.scale.set(.9,1.12,.9);g.add(pin);
 const PH=H/1.4;const andar=i=>({y:.55+PH*1.12*(.25+i*.15),r:PH*.9*(.27-i*.03)});
 const raio0=(t)=>{const y=y0+(y1-y0)*t;const f=Math.max(0,Math.min(7,(y-.55)/(PH*1.12)/.15-1.6667));const i0=Math.floor(f),fr=f-i0;const a=andar(i0),b=andar(Math.min(7,i0+1));return (a.r+(b.r-a.r)*fr)*.98+.08};
 // festão dourado em espiral
 const pts=[];for(let i=0;i<=200;i++){const t=i/200,y=y0+.2+(y1-y0-.6)*t,a=t*Math.PI*2*4.2;const tt=(y-y0)/(y1-y0);const r=raio0(tt);pts.push(V(Math.cos(a)*r,y-Math.sin(a*2)*.05,Math.sin(a)*r))}
 const tub=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),400,.04,8),new THREE.MeshStandardMaterial({color:0xffd23f,metalness:.85,roughness:.25,emissive:0x3a2a00}));g.add(tub);
 // bolas
 const cb=[0xe53935,0xffd23f,0x1e88e5,0xff4fa3,0xe0e0e0,0x8e24aa];for(let i=0;i<46;i++){const t=.04+R()*.9,y=y0+(y1-y0)*t,a=R()*6.283,r=raio0(t)+.02;
  const m=new THREE.Mesh(new THREE.SphereGeometry(.085+R()*.04,20,14),new THREE.MeshPhysicalMaterial({color:cb[i%6],metalness:.55,roughness:.12,clearcoat:1}));m.position.set(Math.cos(a)*r,y-.08,Math.sin(a)*r);g.add(m)}
 // presentes
 const pres=[[-1.5,.9,0xe53935,0xffd23f,.55],[-.9,1.6,0x1e88e5,0xffffff,.42],[1.2,1.3,0x8e24aa,0x7dff6b,.5],[1.75,.1,0x2e7d32,0xe53935,.38],[.25,1.85,0xf39c12,0xffffff,.45],[-1.9,-.5,0xff4fa3,0xffd23f,.36]];
 for(const [px,pz,c1,c2,s] of pres){const b=new THREE.Mesh(new THREE.BoxGeometry(s,s*.85,s),new THREE.MeshPhysicalMaterial({color:c1,roughness:.4,clearcoat:.5}));b.position.set(px,.12+s*.425,pz);b.rotation.y=R()*1.5;g.add(b);
  const fm2=new THREE.MeshStandardMaterial({color:c2,roughness:.4,metalness:.2});const f1=new THREE.Mesh(new THREE.BoxGeometry(s*1.02,s*.87,s*.16),fm2),f2=new THREE.Mesh(new THREE.BoxGeometry(s*.16,s*.87,s*1.02),fm2);[f1,f2].forEach(f=>{f.position.copy(b.position);f.rotation.y=b.rotation.y;g.add(f)});
  const laco=new THREE.Mesh(new THREE.TorusGeometry(s*.16,s*.05,8,16),fm2);laco.position.set(px,.12+s*.85+.04,pz);laco.rotation.y=b.rotation.y;g.add(laco)}
 // posições das luzes (pisca-pisca) na superfície
 const luzes=[];for(let i=0;i<80;i++){const t=.03+(i/80)*.92,y=y0+(y1-y0)*t,a=i*2.4+R()*.4,r=raio0(t)+.05;luzes.push(V(Math.cos(a)*r,y-.06,Math.sin(a)*r))}
 return {g,luzes,topo:V(0,y1+.32,0)}}
