# junta as cenas do anúncio com transições rápidas + música (trecho animado) -> anuncio-vila-do-tonhao.mp4 (1080x1920, 60 fps)
import subprocess,os
S=os.path.dirname(os.path.abspath(__file__))
C=['gancho','visual','namoro','casamento','casa','horta','pets','carro','negocio','trabalhos','bar','fim']
TR=['zoomin','slideleft','smoothup','slideleft','zoomin','slideleft','smoothup','slideleft','zoomin','slideleft','fade']
X=0.3;MUS='/home/user/vila-do-tonhao/musicas/festa-boa.mp3';INI=18
dur=[float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{S}/fr/{c}.mp4']).decode()) for c in C]
inp=[];[inp.extend(['-i',f'{S}/fr/{c}.mp4']) for c in C];inp+=['-ss',str(INI),'-i',MUS]
f=[];prev='[0:v]';t=dur[0]
for i in range(1,len(C)):
  off=t-X;o=f'[v{i}]';f.append(f'{prev}[{i}:v]xfade=transition={TR[i-1]}:duration={X}:offset={off:.4f}{o}');prev=o;t=t+dur[i]-X
tot=t
f.append(f'{prev}fade=t=in:st=0:d=0.25,format=yuv420p[vo]')
f.append(f'[{len(C)}:a]atrim=0:{tot:.3f},afade=t=in:st=0:d=0.3,afade=t=out:st={tot-2.2:.3f}:d=2.2,volume=0.95[ao]')
out=f'{S}/anuncio-vila-do-tonhao.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',';'.join(f),'-map','[vo]','-map','[ao]','-r','60','-c:v','libx264','-preset','slow','-crf','18','-profile:v','high','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
print(out,round(tot,2),'s')
