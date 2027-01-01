#!/bin/bash
# xuất ba bản: đủ nét, nhẹ cho điện thoại, và bản nhúng dự phòng. xuat.sh <thư mục làm việc> ; PY = python có numpy, scipy, bpy
cd "$(dirname "$0")"; W=$1; H=../../game3d/ho; PY=${PY:-python3}
$PY glb_nguoi.py $W/d $W/uv.npz $W/t $H/nhan.glb 2048 </dev/null 2>&1 | tail -1 & $PY glb_nguoi.py $W/d $W/uv.npz $W/t $H/nhan-nhe.glb 1024 </dev/null 2>&1 | tail -1 & wait
(printf 'window.NHAN_DP="'; base64 -w0 $H/nhan-nhe.glb; printf '";') > $H/duphong-nhan.js; ls -la $H
