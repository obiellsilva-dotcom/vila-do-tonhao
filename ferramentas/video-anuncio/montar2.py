# junta as cenas do vídeo "NESTE JOGO VOCÊ PODE" com transições, música, whoosh nas trocas e pop nas legendas
# uso: python3 montar2.py [narracao.mp3]  (com narração: música fica mais baixa por baixo da voz)
import subprocess,os,sys,json
S=os.path.dirname(os.path.abspath(__file__))
C=['gancho','trabalhar','casa','namorar','casar','carro','moto','loja','amigos','fim']
TR=['smoothleft','slideleft','smoothup','slideleft','smoothleft','slideleft','smoothup','smoothleft','fade']
X=0.3;MUS='/home/user/vila-do-tonhao/musicas/festa-boa.mp3';INI=18
NAR=sys.argv[1] if len(sys.argv)>1 else None
dur=[float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{S}/fr/{c}.mp4']).decode()) for c in C]
ini=[];t=0
for i,d in enumerate(dur):ini.append(t);t+=d-X
tot=t+X
inp=[];[inp.extend(['-i',f'{S}/fr/{c}.mp4']) for c in C];inp+=['-ss',str(INI),'-i',MUS,'-i',f'{S}/whoosh.wav','-i',f'{S}/pop.wav']
nM,nW,nP=len(C),len(C)+1,len(C)+2
if NAR:inp+=['-i',NAR];nN=len(C)+3
f=[];prev='[0:v]'
for i in range(1,len(C)):
  o=f'[v{i}]';f.append(f'{prev}[{i}:v]xfade=transition={TR[i-1]}:duration={X}:offset={ini[i]:.4f}{o}');prev=o
f.append(f'{prev}format=yuv420p[vo]')
# efeitos: whoosh um pouco antes de cada troca; pop quando a legenda aparece
wh=[ini[i]-0.18 for i in range(1,len(C))]
po=[ini[i]+4/60 for i in range(len(C)-1)]+[ini[1]+85/60,ini[1]+170/60]
f.append(f'[{nW}:a]asplit={len(wh)}'+''.join(f'[w{i}]' for i in range(len(wh))))
f.append(f'[{nP}:a]asplit={len(po)}'+''.join(f'[p{i}]' for i in range(len(po))))
L=[]
for i,t0 in enumerate(wh):f.append(f'[w{i}]adelay={int(t0*1000)}|{int(t0*1000)},volume=0.55[W{i}]');L.append(f'[W{i}]')
for i,t0 in enumerate(po):f.append(f'[p{i}]adelay={int(t0*1000)}|{int(t0*1000)},volume=0.5[P{i}]');L.append(f'[P{i}]')
mv=0.32 if NAR else 0.9
f.append(f'[{nM}:a]atrim=0:{tot:.3f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.2,afade=t=out:st={tot-2:.3f}:d=2,volume={mv}[mu]')
if NAR:f.append(f'[{nN}:a]volume=1.6[na]');L.append('[na]')
f.append('[mu]'+''.join(L)+f'amix=inputs={len(L)+1}:normalize=0:duration=first,alimiter=limit=0.95[ao]')
out=f'{S}/'+('video-com-narracao.mp4' if NAR else 'video-neste-jogo-voce-pode.mp4')
subprocess.run(['ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',';'.join(f),'-map','[vo]','-map','[ao]','-r','60','-c:v','libx264','-preset','slow','-crf','18','-profile:v','high','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
json.dump({c:round(ini[i],2) for i,c in enumerate(C)},open(f'{S}/tempos.json','w'))
print(out,round(tot,2),'s',{c:round(ini[i],2) for i,c in enumerate(C)})
