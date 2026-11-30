import * as THREE from 'three';import {Escultura,V} from './sdf.js';
function rotM(ax,ay,az){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ax,ay,az));m.invert();const e=m.elements;return [e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]]}
// ossos: [pivô, pai]
export const OSSOS={corpo:[[0,.6,0],-1],pesc:[[0,1.12,.12],0],cab:[[0,1.56,.42],1],mand:[[0,1.56,.46],2],c1:[[0,.5,-.22],0],c2:[[0,.42,-.6],4],c3:[[0,.5,-1.0],5],pe:[[.21,.62,0],0],pd:[[-.21,.62,0],0],be:[[.2,1.08,.15],0],bd:[[-.2,1.08,.15],0]};
const NB=Object.keys(OSSOS);const B=n=>NB.indexOf(n);
export function esculpe(){const E=new Escultura();
 const K=.07;
 // tronco
 E.ell([0,.55,-.08],[.23,.22,.24],{k:K,bone:B('corpo')}).ell([0,.76,.03],[.26,.27,.26],{k:K,bone:B('corpo')}).ell([0,.99,.08],[.24,.26,.23],{k:K,bone:B('corpo')});
 for(const s of [1,-1]){E.ell([.1*s,1.04,.2],[.11,.12,.08],{k:.06,bone:B('corpo')}).ell([.19*s,1.1,.07],[.1,.09,.11],{k:.06,bone:B('corpo')})}
 // pescoço
 E.cadeia([[0,1.08,.1,.17],[0,1.28,.19,.125],[0,1.44,.29,.1],[0,1.55,.42,.088]],{k:.06,bone:B('pesc')});
 // cabeça: crânio, focinho, sobrancelhas, maçãs, narinas
 const cb={bone:B('cab')};
 E.ell([0,1.62,.48],[.115,.095,.135],{k:.05,...cb});
 E.cone([0,1.61,.55],[0,1.575,.83],.083,.042,{k:.05,...cb});
 for(const s of [1,-1]){
  E.ell([.068*s,1.675,.56],[.045,.024,.075],{k:.025,rot:rotM(.15,-s*.25,s*.2),...cb});      // sobrancelha
  E.ell([.088*s,1.585,.53],[.038,.038,.075],{k:.03,...cb});                                 // maçã do rosto
  E.ell([.032*s,1.6,.8],[.022,.02,.03],{k:.02,...cb});                                      // narina (volume)
  E.ell([.095*s,1.632,.6],[.03,.02,.034],{k:.012,op:'-',...cb});                            // órbita do olho
  E.ell([.03*s,1.605,.825],[.009,.008,.012],{k:.006,op:'-',...cb});                         // buraco da narina
  // crista atrás da cabeça
  E.cone([.07*s,1.64,.4],[.12*s,1.66,.3],.03,.008,{k:.02,...cb});
  // chifres (material 1)
  E.cadeia([[.066*s,1.69,.43,.024],[.088*s,1.735,.37,.017],[.103*s,1.757,.31,.01],[.11*s,1.765,.27,.003]],{k:.01,mat:1,...cb});
  E.cadeia([[.1*s,1.63,.43,.013],[.13*s,1.632,.38,.006],[.142*s,1.63,.35,.002]],{k:.008,mat:1,...cb});
 }
 // mandíbula
 E.cone([0,1.535,.47],[0,1.525,.78],.068,.033,{k:.04,bone:B('mand')});
 E.ell([0,1.545,.44],[.085,.05,.07],{k:.04,bone:B('mand')});
 // cauda
 E.cadeia([[0,.52,-.22,.15],[0,.44,-.45,.105],[0,.42,-.7,.075]],{k:.06,bones:[B('c1'),B('c1')]});
 E.cadeia([[0,.42,-.7,.075],[0,.47,-.95,.052]],{k:.04,bone:B('c2')});
 E.cadeia([[0,.47,-.95,.052],[0,.6,-1.16,.032],[0,.76,-1.28,.016],[0,.86,-1.32,.006]],{k:.03,bone:B('c3')});
 // pernas
 for(const s of [1,-1]){const b={bone:B(s>0?'pe':'pd')};
  E.ell([.2*s,.56,.03],[.12,.17,.15],{k:.07,rot:rotM(-.35,0,0),...b});
  E.cone([.22*s,.47,.14],[.225*s,.24,.03],.08,.05,{k:.05,...b});
  E.cone([.225*s,.24,.03],[.225*s,.07,.07],.05,.04,{k:.04,...b});
  E.ell([.225*s,.055,.1],[.06,.032,.07],{k:.03,...b});
  for(let i=-1;i<=1;i++){E.cone([(.225+.025*i)*s,.05,.12],[(.225+.05*i)*s,.035,.22],.024,.012,{k:.015,...b});E.cone([(.225+.05*i)*s,.035,.22],[(.225+.055*i)*s,.0,.27],.011,.002,{k:.004,mat:2,...b})}
 }
 // braços
 for(const s of [1,-1]){const b={bone:B(s>0?'be':'bd')};
  E.cone([.19*s,1.08,.15],[.26*s,.95,.25],.055,.04,{k:.04,...b});E.cone([.26*s,.95,.25],[.22*s,.88,.36],.038,.03,{k:.03,...b});
  for(let i=-1;i<=1;i++)E.cone([.22*s,.875,.37],[(.22+.02*i)*s,.84,.43],.014,.002,{k:.004,mat:2,...b});
 }
 return E}
export {NB,B};
