window.__PV=0;
function petVip(c,x,y,d,mv,V){const t=now,flu=Math.sin(t*3)*1.5;c.save();
 // sombra
 c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y+1,6,2,0,0,7);c.fill();
 // aura
 c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y-10,0,x,y-10,12);g.addColorStop(0,`rgba(90,200,255,${.25+.15*Math.sin(t*4)})`);g.addColorStop(1,'rgba(40,140,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-10,12,0,7);c.fill();c.restore();
 c.translate(x,y);c.scale(d,1);
 const B=(cx,cy,rx,ry,c1,c2,a)=>{const gg=c.createLinearGradient(0,cy-ry,0,cy+ry);gg.addColorStop(0,c1);gg.addColorStop(1,c2);c.fillStyle=gg;c.beginPath();c.ellipse(cx,cy,rx,ry,a||0,0,7);c.fill()};
 const olho=(ox,oy,r)=>{c.fillStyle='#fff';c.beginPath();c.arc(ox,oy,r,0,7);c.fill();c.fillStyle='#0b1f4a';c.beginPath();c.arc(ox+r*.25,oy,r*.62,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ox+r*.45,oy-r*.3,r*.25,0,7);c.fill()};
 if(V===0){ // papagaio azul diamante voando
  const fy=-16+flu,ab=Math.sin(t*14)*5;c.translate(0,fy);
  c.fillStyle='#1d5fd0';c.beginPath();c.moveTo(-5,1);c.lineTo(-12,4);c.lineTo(-11,1);c.lineTo(-13,0);c.lineTo(-5,-1);c.fill();
  B(0,0,5.5,4.2,'#7fd8ff','#1f6fe0');B(4,-3.5,3.4,3.2,'#9fe8ff','#2f8bff');
  c.fillStyle='#ffe14d';c.beginPath();c.moveTo(6.8,-3.6);c.quadraticCurveTo(9.5,-3,8.2,-1.2);c.lineTo(6.6,-2.4);c.fill();olho(4.8,-4.4,1.3);
  c.fillStyle='#2f8bff';c.beginPath();c.moveTo(-1,-1);c.lineTo(-6,-6-ab);c.lineTo(2,-2.5);c.fill();c.fillStyle='#bff0ff';c.beginPath();c.moveTo(-1,-1.5);c.lineTo(-4,-4.5-ab*.6);c.lineTo(1,-2.4);c.fill();
  crGema(c,0,-8+Math.sin(t*5),1.2,'#ffffff',.9)}
 if(V===1){ // gatinho de cristal
  const pu=mv?Math.abs(Math.sin(t*12))*1.5:0;c.translate(0,-pu);const ra=Math.sin(t*3)*.4;
  c.strokeStyle='#5fb4ff';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(-5,-4);c.quadraticCurveTo(-10,-6+ra*4,-8,-12);c.stroke();
  B(0,-4,5.5,3.8,'#bff0ff','#3d82ee');B(4,-8,3.8,3.5,'#d9f6ff','#5aa8ff');
  c.fillStyle='#5aa8ff';for(const ex of [2,5.4]){c.beginPath();c.moveTo(ex-1.4,-10.5);c.lineTo(ex,-14);c.lineTo(ex+1.4,-10.5);c.fill()}
  olho(5,-8.4,1.1);c.fillStyle='#ff8fc8';c.beginPath();c.arc(7.4,-7.4,.5,0,7);c.fill();
  c.fillStyle='#2f6bd6';for(const lx of [-3,-1,2,4])c.fillRect(lx,-1.5,1.4,2.5);
  c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=.5;c.beginPath();c.moveTo(-2,-7);c.lineTo(0,-1);c.moveTo(1.5,-7.5);c.lineTo(3,-2);c.stroke()}
 if(V===2){ // raposinha com cauda de fogo azul
  const pu=mv?Math.abs(Math.sin(t*12))*1.5:0;c.translate(0,-pu);
  for(let i=0;i<5;i++){const k=i/5,a=Math.sin(t*6+i)*1.5;c.fillStyle=`rgba(${80+100*k},${190+50*k},255,${.8-.12*i})`;c.beginPath();c.ellipse(-6-i*1.6,-6-i*1.4+a,3-i*.35,2.4-i*.3,-.6,0,7);c.fill()}
  B(0,-4,5,3.6,'#7fd0ff','#2563c9');B(4.5,-7.6,3.4,3,'#a6e2ff','#3d82ee');
  c.fillStyle='#e8fbff';c.beginPath();c.moveTo(5,-6);c.lineTo(9,-6.8);c.lineTo(5.6,-4.6);c.fill();c.fillStyle='#0b1f4a';c.beginPath();c.arc(8.8,-6.7,.5,0,7);c.fill();
  c.fillStyle='#3d82ee';for(const ex of [2.8,5.6]){c.beginPath();c.moveTo(ex-1.3,-9.8);c.lineTo(ex,-13.5);c.lineTo(ex+1.3,-9.8);c.fill()}
  olho(5.2,-8.4,1);c.fillStyle='#1d4fb0';for(const lx of [-3,-1,2,4])c.fillRect(lx,-1.5,1.3,2.5)}
 if(V===3){ // dragãozinho de diamante voando
  const fy=-15+flu,ab=Math.sin(t*10)*6;c.translate(0,fy);
  c.fillStyle='#2f6bd6';c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-10,2,-12,-2);c.lineTo(-9,-1);c.quadraticCurveTo(-7,0,-4,-2);c.fill();crGema(c,-12,-2,1.1,'#5fe3ff',.8);
  c.fillStyle='#5fb4ff';c.beginPath();c.moveTo(-1,-2);c.lineTo(-7,-9-ab);c.lineTo(-3,-6-ab*.5);c.lineTo(1,-8-ab*.8);c.lineTo(2,-3);c.fill();
  B(0,0,5,3.8,'#9fe8ff','#1f5fd0');B(4.5,-3.6,3.6,3,'#c8f4ff','#3d82ee');
  c.fillStyle='#e8fbff';for(const hx of [3.4,5.6]){c.beginPath();c.moveTo(hx-.6,-6);c.lineTo(hx+.4,-9);c.lineTo(hx+.8,-6);c.fill()}
  olho(5,-4,1.2);c.fillStyle='#bff0ff';for(let i=0;i<3;i++){c.beginPath();c.moveTo(-3+i*2,-3.6);c.lineTo(-2+i*2,-5.4);c.lineTo(-1+i*2,-3.6);c.fill()}
  if(Math.sin(t*2)>.7){c.fillStyle='rgba(150,230,255,.7)';for(let i=0;i<3;i++){c.beginPath();c.arc(9+i*2,-3+Math.sin(t*20+i),1.2-i*.3,0,7);c.fill()}}}
 c.restore();
 // faíscas
 for(let i=0;i<2;i++){const tw=(Math.sin(t*5+i*2+x)+1)/2;if(tw>.7)crFaisca(c,x+(i?7:-6),y-18-i*3+flu,.6*tw,tw)}}
