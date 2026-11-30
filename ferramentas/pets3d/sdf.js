// Escultura por SDF (campos de distância) + malha "surface nets" + esqueleto
import * as THREE from 'three';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
export function smin(a,b,k){if(k<=0)return Math.min(a,b);const h=cl(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)}
export function smax(a,b,k){return -smin(-a,-b,k)}
// primitivas (p em coords locais)
function sdEll(px,py,pz,rx,ry,rz){const k0=Math.hypot(px/rx,py/ry,pz/rz),k1=Math.hypot(px/(rx*rx),py/(ry*ry),pz/(rz*rz));return k0*(k0-1)/(k1||1e-9)}
function sdRoundCone(px,py,pz,ax,ay,az,bx,by,bz,r1,r2){ // cone arredondado entre a(r1) e b(r2)
 const bax=bx-ax,bay=by-ay,baz=bz-az,l2=bax*bax+bay*bay+baz*baz,rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
 const pax=px-ax,pay=py-ay,paz=pz-az,y=pax*bax+pay*bay+paz*baz,z=y-l2;
 const xx=(pax*l2-bax*y),xy=(pay*l2-bay*y),xz=(paz*l2-baz*y),x2=xx*xx+xy*xy+xz*xz,y2=y*y*l2,z2=z*z*l2;
 const k=Math.sign(rr)*rr*rr*x2;
 if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;
 if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;
 return (Math.sqrt(x2*a2*il2)+y*rr)*il2-r1}
// Modelo: lista de peças {t:'e'|'c', ...params, k (suavidade), op:'+'|'-', bone, mat}
export class Escultura{constructor(){this.p=[]}
 ell(c,r,o={}){this.p.push(Object.assign({t:'e',c,r,k:.04,op:'+',bone:0,mat:0},o));return this}
 cone(a,b,r1,r2,o={}){this.p.push(Object.assign({t:'c',a,b,r1,r2,k:.04,op:'+',bone:0,mat:0},o));return this}
 // cadeia suave por pontos [x,y,z,r]
 cadeia(pts,o={}){for(let i=0;i<pts.length-1;i++){const A=pts[i],B=pts[i+1];this.cone([A[0],A[1],A[2]],[B[0],B[1],B[2]],A[3],B[3],Object.assign({},o,{bone:o.bones?o.bones[i]:o.bone||0}))}return this}
 prim(q,x,y,z){if(q.t==='e'){let px=x-q.c[0],py=y-q.c[1],pz=z-q.c[2];if(q.rot){const r=q.rot;[px,py,pz]=[r[0]*px+r[3]*py+r[6]*pz,r[1]*px+r[4]*py+r[7]*pz,r[2]*px+r[5]*py+r[8]*pz]}return sdEll(px,py,pz,q.r[0],q.r[1],q.r[2])}
  return sdRoundCone(x,y,z,q.a[0],q.a[1],q.a[2],q.b[0],q.b[1],q.b[2],q.r1,q.r2)}
 f(x,y,z){let d=1e9;for(const q of this.p){const v=this.prim(q,x,y,z);if(q.op==='-')d=smax(d,-v,q.k);else d=smin(d,v,q.k)}return d}
 // peça mais próxima (para osso e material)
 dono(x,y,z){let best=-1,bd=1e9,w=[];for(let i=0;i<this.p.length;i++){const q=this.p[i];if(q.op==='-')continue;const v=this.prim(q,x,y,z);w.push([v,q.bone,q.mat]);if(v<bd){bd=v;best=i}}return {w,mat:this.p[best].mat}}
 malha(res,box){const [x0,y0,z0,x1,y1,z1]=box;const L=Math.max(x1-x0,y1-y0,z1-z0),h=L/res;
  const nx=Math.ceil((x1-x0)/h)+1,ny=Math.ceil((y1-y0)/h)+1,nz=Math.ceil((z1-z0)/h)+1;const F=new Float32Array(nx*ny*nz);
  const I=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[I(i,j,k)]=this.f(x0+i*h,y0+j*h,z0+k*h);
  // surface nets
  const vid=new Int32Array(nx*ny*nz).fill(-1),pos=[];
  const ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];const co=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=co.map(c=>F[I(i+c[0],j+c[1],k+c[2])]);let m=0;for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(m===0||m===255)continue;
   let sx=0,sy=0,sz=0,n=0;for(const [a,b] of ed){if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);sx+=co[a][0]+(co[b][0]-co[a][0])*t;sy+=co[a][1]+(co[b][1]-co[a][1])*t;sz+=co[a][2]+(co[b][2]-co[a][2])*t;n++}}
   vid[I(i,j,k)]=pos.length/3;pos.push(x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h)}
  const idx=[];const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s0=F[I(i,j,k)]<0;
   if(s0!==(F[I(i+1,j,k)]<0))quad(vid[I(i,j-1,k-1)],vid[I(i,j,k-1)],vid[I(i,j,k)],vid[I(i,j-1,k)],!s0);
   if(s0!==(F[I(i,j+1,k)]<0))quad(vid[I(i-1,j,k-1)],vid[I(i-1,j,k)],vid[I(i,j,k)],vid[I(i,j,k-1)],!s0);
   if(s0!==(F[I(i,j,k+1)]<0))quad(vid[I(i-1,j-1,k)],vid[I(i,j-1,k)],vid[I(i,j,k)],vid[I(i-1,j,k)],!s0)}
  // relaxa um pouco e calcula normais pelo gradiente do SDF
  const nrm=[],e=h*.5;for(let q=0;q<pos.length;q+=3){const x=pos[q],y=pos[q+1],z=pos[q+2];
   // projeta na superfície (1 passo de Newton)
   let gx=this.f(x+e,y,z)-this.f(x-e,y,z),gy=this.f(x,y+e,z)-this.f(x,y-e,z),gz=this.f(x,y,z+e)-this.f(x,y,z-e);let gl=Math.hypot(gx,gy,gz)||1;gx/=gl;gy/=gl;gz/=gl;const d=this.f(x,y,z);
   pos[q]=x-gx*d;pos[q+1]=y-gy*d;pos[q+2]=z-gz*d;nrm.push(gx,gy,gz)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));g.setIndex(idx);return g}
}
