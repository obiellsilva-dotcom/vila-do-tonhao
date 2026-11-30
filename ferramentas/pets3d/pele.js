import * as THREE from 'three';
// material com escamas/pelo procedural em relevo (usa posição de repouso aRest e máscara aMask: x=barriga, y=chifre, z=garra)
const NOISE=`
vec3 h33(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float vor(vec3 x){vec3 p=floor(x),f=fract(x);float d1=8.,d2=8.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 b=vec3(i,j,k);vec3 r=b-f+h33(p+b)*.85;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return sqrt(d2)-sqrt(d1);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h33(i).x,b=h33(i+vec3(1,0,0)).x,c=h33(i+vec3(0,1,0)).x,d=h33(i+vec3(1,1,0)).x,e=h33(i+vec3(0,0,1)).x,f2=h33(i+vec3(1,0,1)).x,g=h33(i+vec3(0,1,1)).x,h=h33(i+vec3(1,1,1)).x;return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,f2,f.x),mix(g,h,f.x),f.y),f.z);}
`;
export function pele(opts){const o=Object.assign({cor:0x1a2030,barriga:0x2a6cff,chifre:0xe9e4d6,garra:0xcfe8ff,escala:15,relevo:.7,tipo:'escama'},opts);
 const m=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.5,metalness:.08,clearcoat:.35,clearcoatRoughness:.35,vertexColors:true});
 m.onBeforeCompile=sh=>{sh.uniforms.uEsc={value:o.escala};sh.uniforms.uRel={value:o.relevo};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRest;attribute vec3 aMask;varying vec3 vRest;varying vec3 vMask;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=aRest;vMask=aMask;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;varying vec3 vMask;uniform float uEsc;uniform float uRel;'+NOISE)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float hg;
   ${o.tipo==='escama'?`float v=vor(vRest*uEsc);float sc=smoothstep(0.,.35,v);
   float pl=smoothstep(.0,.25,fract(vRest.y*16.))*smoothstep(1.,.75,fract(vRest.y*16.));
   hg=mix(sc*.6+n3(vRest*60.)*.08,pl*.8,vMask.x);hg=mix(hg,(sin(vRest.y*260.)*.5+.5)*.25,vMask.y);hg*=1.-vMask.z;`
   :`float fib=n3(vec3(vRest.x*70.,vRest.y*14.,vRest.z*70.))*.7+n3(vRest*220.)*.3;hg=fib;`}
   vec3 vSx=dFdx(-vViewPosition),vSy=dFdy(-vViewPosition);vec3 R1=cross(vSy,normal),R2=cross(normal,vSx);float fDet=dot(vSx,R1);
   vec2 dH=vec2(dFdx(hg),dFdy(hg))*uRel*.012;vec3 vG=sign(fDet)*(dH.x*R1+dH.y*R2);normal=normalize(abs(fDet)*normal-vG);
   `)
  .replace('#include <color_fragment>',`#include <color_fragment>
   ${o.tipo==='escama'?`float vv=vor(vRest*uEsc);diffuseColor.rgb*=mix(.7,1.05,smoothstep(0.,.3,vv));`:`diffuseColor.rgb*=.8+.4*n3(vec3(vRest.x*60.,vRest.y*12.,vRest.z*60.));`}`);
 };
 if(o.tipo!=='escama'){m.clearcoat=0;m.roughness=.85;m.metalness=0;m.sheen=.35;m.sheenColor=new THREE.Color(0x3a5a98);m.sheenRoughness=.6}m.userData.o=o;return m}
export function cores(geo,maskFn,o){const p=geo.attributes.position,n=p.count;const col=new Float32Array(n*3),msk=new Float32Array(n*3),rest=new Float32Array(p.array);
 const c0=new THREE.Color(o.cor),cb=new THREE.Color(o.barriga),ch=new THREE.Color(o.chifre),cg=new THREE.Color(o.garra),t=new THREE.Color();
 for(let i=0;i<n;i++){const m=maskFn(p.getX(i),p.getY(i),p.getZ(i),i);msk.set(m,i*3);t.copy(c0).lerp(cb,m[0]).lerp(ch,m[1]).lerp(cg,m[2]);col.set([t.r,t.g,t.b],i*3)}
 geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('aMask',new THREE.BufferAttribute(msk,3));geo.setAttribute('aRest',new THREE.BufferAttribute(rest,3))}
