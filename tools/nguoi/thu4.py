"""xem thử đầu và tóc"""
import sys, json; from khuon import *; import xem; from than import Than; from toc import Toc, bo_duoi, RA, CA
S0='/tmp/claude-0/s/494266137893/scratchpad/ng/'; TX=A+'textures/'; T=Than(); C=json.load(open(A+'catalog.json')); vat=[('da',T.v,T.f,T.uv,T.fu,dict(anh=TX+'skin_young_asian_male.jpg',nham=.5))]
g=lambda l,i:[c for c in C[l] if c['id']==i][0]; L=np.array([1/RA,1/CA])
def phu(l,i,o,w):
    p=Phu(g(l,i).get('file') or C['eyeMesh']); v=T.qd(p.dat(T.V)); f,fu=p.f,p.fu
    if l=='hair': m=~(bo_duoi(v,f)); f,fu=f[m],fu[m]
    uv=np.stack([(o[0]+p.uv[:,0]*w)*L[0],1-(o[1]+(1-p.uv[:,1])*w)*L[1]],1) if o else p.uv; vat.append((l,v,f,uv,fu,dict(anh=S0+'t_toc.png' if o else TX+g(l,i)['material']['diffuse'],trong=1,nham=.45 if o else .05)))
phu('eyes','brown',None,0); phu('hair','ponytail01',(0,0),1024); phu('eyebrows','eyebrow001',(0,1024),512); phu('eyelashes','eyelashes01',(512,1024),512)
for i,(v,n,uv,f,x,u) in enumerate(Toc(T).dung()): vat.append((f't{i}',v,f,uv*[1,-1]+[0,1],f,dict(anh=S0+'t_toc.png',trong=1,nham=.45)))
G=[(0,1.68,.05,1.15,0,2,22),(0,1.68,.03,1.25,40,4,22),(0,1.62,0,1.5,90,4,24),(0,1.55,-.05,1.7,160,8,24)]; i=int(sys.argv[1]); S=xem.dung(vat); xem.chup(S,S0+f'h{i}',G[i:i+2],(560,640),mau=16,nhan=2)
