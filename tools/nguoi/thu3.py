import sys, json; from PIL import Image; from khuon import *; import xem; from than import Than; from do import MAU
S0='/tmp/claude-0/s/494266137893/scratchpad/ng/'; TX=A+'textures/'; T=Than(luoi=False)
if sys.argv[1]=='0':
 for a in ('phap','vatP'): q=np.array(Image.open(S0+'t_'+a+'.png')); q[...,1]=255-q[...,1]; Image.fromarray(q).save(S0+'t_'+a+'G.png')
import time; time.sleep(0 if sys.argv[1]=='0' else 1.5); C=json.load(open(A+'catalog.json')); vat=[('da',T.v,T.f,T.uv,T.fu,dict(anh=TX+'skin_young_asian_male.jpg',nham=.5))]
def phu(loai,id,**d):
    c=[x for x in C[loai] if x['id']==id][0]; p=Phu(c.get('file') or C['eyeMesh']); vat.append((loai,T.qd(p.dat(T.V)),p.f,p.uv,p.fu,dict(anh=TX+c['material']['diffuse'],trong=1,**d)))
phu('eyes','brown',nham=.05); phu('eyebrows','eyebrow001',nhan=(.4,.4,.4)); phu('eyelashes','eyelashes01'); phu('hair','ponytail01',nhan=(.16,.14,.16))
Z=np.load(S0+'uv.npz')
for k in MAU: u=Z[k+'_uv']; vat.append((k,Z[k+'_v'],Z[k+'_f'],u*[1,-1]+[0,1],Z[k+'_f'],dict(anh=S0+'t_mau.png',phap=S0+'t_phapG.png',orm=S0+'t_orm.png')))
from manh import Vat
T2=Than(); W=Vat(T2).dung()
for k in W: w=W[k]; vat.append((k,w['v'],w['f'],w['uv']*[1,-1]+[0,1],w['f'],dict(anh=S0+'t_vat.png',phap=S0+'t_vatPG.png',orm=S0+'t_vatO.png')))
G=[(0,.9,0,4.4,0,4,25),(0,.9,0,4.4,180,4,25),(0,1.38,.05,1.75,25,6,24),(-.1,1.35,0,1.4,-60,10,24),(0,.75,0,2.4,20,4,24),(.18,.22,0,1.5,50,14,22)]; i=int(sys.argv[1]); S=xem.dung(vat); xem.chup(S,S0+f'e{i}',G[i:i+2],(560,760),mau=14,nhan=2)
