#!/bin/bash
# uso: poll.sh <id>  — espera a tarefa terminar e imprime o json
for i in $(seq 1 120); do J=$(curl -s -m 30 https://api.meshy.ai/openapi/v2/tasks/$1); S=$(echo "$J"|python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('status'),d.get('progress'))"); case "$S" in SUCCEEDED*|FAILED*|CANCELED*) echo "$J";exit;; esac; sleep 15; done; echo "$J"
