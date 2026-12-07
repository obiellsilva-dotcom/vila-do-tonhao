import subprocess,os
S=os.path.dirname(os.path.abspath(__file__))
V=f'{S}/vila-do-tonhao-play-store.mp4';VOZ=f'{S}/narr/voz.mp3';MUS='/home/user/vila-do-tonhao/musicas/festa-boa.mp3'
cortes=[0,4.78,9.34,13.10,17.10,21.58,24.22,30.06,33.82,38.46,44.36]
inicio=[0.35,5.0,11.1,16.2,24.4,30.1,35.2,42.4,57.8,64.5]
tot=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',V]).decode())
f=[]
for i in range(10):
  a,b=cortes[i],cortes[i+1];d=int(inicio[i]*1000)
  f.append(f'[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={b-a-0.06:.3f}:d=0.06,adelay={d}|{d}[s{i}]')
CAS=f'{S}/narr/casamento.mp3';extra=os.path.exists(CAS)
if extra:f.append(f'[3:a]adelay=48800|48800[s10]')
n=11 if extra else 10
f.append(''.join(f'[s{i}]' for i in range(n))+f'amix=inputs={n}:normalize=0,volume=1.6,apad,atrim=0:%.3f,asplit=2[voz][sc]'%tot)
f.append(f'[2:a]atrim=0:{tot:.3f},volume=0.55,afade=t=in:d=0.8,afade=t=out:st={tot-2.8:.3f}:d=2.8[mus]')
f.append('[mus][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=450:makeup=1[musd]')
f.append('[musd][voz]amix=inputs=2:normalize=0,alimiter=limit=0.95[ao]')
out=f'{S}/vila-do-tonhao-play-store-narrado.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',V,'-i',VOZ,'-i',MUS,*(['-i',CAS] if extra else []),'-filter_complex',';'.join(f),'-map','0:v','-map','[ao]','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
print(out)
