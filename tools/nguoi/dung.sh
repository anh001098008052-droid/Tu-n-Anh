#!/bin/bash
# dựng lại toàn bộ từ đầu: dung.sh <thư mục làm việc>
cd "$(dirname "$0")"; W=$1; export NHO=$W; PY=${PY:-python3}; set -e; mkdir -p $W/d; $PY -c "from than import Than; Than()"; $PY do.py $W/d </dev/null | tail -1; $PY luoin.py $W/d $W/uv.npz $W/than_0.005.npy </dev/null | tail -1; $PY ve_do.py $W/d $W/uv.npz $W/than_0.005.npy $W/t </dev/null | tail -1 & $PY toc.py $W/t </dev/null & wait; ./xuat.sh $W
