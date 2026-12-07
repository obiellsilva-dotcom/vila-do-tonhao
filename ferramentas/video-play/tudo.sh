cd "$(dirname "$0")"
printf '%s\n' intro conversa bar sinuca1 sinuca2 policia ambulancia casa aptofora aptodentro celular fim | xargs -P 3 -I{} sh -c 'timeout 3000 node rec.js {} > log_{}.txt 2>&1; tail -1 log_{}.txt'
echo FIM
