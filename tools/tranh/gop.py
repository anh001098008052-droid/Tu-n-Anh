# gop.py: gộp các gói nhân vật tranh vẽ dựng song song thành một tệp. python3 gop.py ra.glb vào1.glb vào2.glb ...
import json,struct,sys
N=[];BV=[];B=b''
for f in sys.argv[2:]:
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); d=b[28+n:]; k=len(BV)
    for v in J['bufferViews']: v['byteOffset']+=len(B); BV.append(v)
    for e in J['extras']['tranh']['nguoi']:
        e['mau']+=k
        for m in e['muc']:
            for c in 'PNUJWFBMX':
                if c in m: m[c]+=k
        N.append(e)
    B+=d+b'\0'*(-len(d)%4)
G=dict(asset=dict(version='2.0',generator='nguoi_tranh.py',copyright='VRoid Project sample models, CC0'),buffers=[dict(byteLength=len(B))],bufferViews=BV,extras=dict(tranh=dict(nguoi=N))); j=json.dumps(G,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
open(sys.argv[1],'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B); print(len(N),'người',(28+len(j)+len(B))>>10,'KB')
