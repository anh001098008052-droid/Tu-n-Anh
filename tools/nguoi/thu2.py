import sys, json; from khuon import *; import xem; from dang import *
S0='/tmp/claude-0/s/494266137893/scratchpad/ng/'; TX=A+'textures/'; k=Khuon(); C=json.load(open(A+'catalog.json')); V=k.dang(KHA); f=k.a['faceVerts'].reshape(-1,4).astype(int); fu=k.a['faceUVs'].reshape(-1,4).astype(int); uv=k.a['uvs'].reshape(-1,2)
i=int(sys.argv[1]); mu=dict(KHA)
if i==1: mu|=hai({'macrodetails/asian-male-young':.35,'macrodetails/caucasian-male-young':.65,'2:eyes/eye-scale-incr':.5,'chin/chin-width-decr':.5})
if i==2: mu|=hai({'macrodetails/asian-male-young':.75,'macrodetails/caucasian-male-young':.25,'2:eyes/eye-height2-incr':.5,'2:eyes/eye-scale-incr':.6,'head/head-oval':.6,'chin/chin-width-decr':.6,'chin/chin-height-incr':.25,'2:eyes/eye-corner2-up':.6})
V=k.dang(mu); vat=[('da',V,f,uv,fu,dict(anh=TX+'skin_young_asian_male.jpg',nham=.5,sss=1))]
def phu(loai,id,**d):
    c=[x for x in C[loai] if x['id']==id][0]; p=Phu(c.get('file') or C['eyeMesh']); vat.append((loai,p.dat(V),p.f,p.uv,p.fu,dict(anh=TX+c['material']['diffuse'],trong=1,**d)))
phu('eyes','brown',nham=.05); phu('eyebrows',['eyebrow001','eyebrow004','eyebrow001'][i],nhan=(.5,.5,.5)); phu('eyelashes','eyelashes04'); phu('hair',['ponytail01','ponytail01','long01'][i],nhan=(.16,.14,.16))
S=xem.dung(vat); y=k.khop(V)['eye.L____head'][1]; xem.chup(S,S0+f'c{i}',[(0,y-.3,.6,8.4,0,0,20),(0,y-.3,.6,8.4,38,2,20)],(600,640),mau=16,nhan=1)
