import subprocess,json,sys,os
S=os.path.dirname(os.path.abspath(__file__))
C=['intro','conversa','bar','sinuca1','sinuca2','policia','ambulancia','casa','aptofora','aptodentro','casamento','celular','fim']
X=0.35
dur=[float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{S}/fr/{c}.mp4']).decode()) for c in C]
inp=[];[inp.extend(['-i',f'{S}/fr/{c}.mp4']) for c in C]
inp+=['-i','/home/user/vila-do-tonhao/musicas/festa-boa.mp3']
f=[];prev='[0:v]';t=dur[0]
for i in range(1,len(C)):
  off=t-X;o=f'[v{i}]';f.append(f'{prev}[{i}:v]xfade=transition=fade:duration={X}:offset={off:.4f}{o}');prev=o;t=t+dur[i]-X
tot=t
f.append(f'{prev}fade=t=in:st=0:d=0.5,format=yuv420p[vo]')
f.append(f'[{len(C)}:a]atrim=0:{tot:.3f},afade=t=in:st=0:d=0.8,afade=t=out:st={tot-2.8:.3f}:d=2.8,volume=0.9[ao]')
out=f'{S}/vila-do-tonhao-play-store.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',';'.join(f),'-map','[vo]','-map','[ao]','-r','60','-c:v','libx264','-preset','slow','-crf','17','-profile:v','high','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
print(out,round(tot,2),'s')
