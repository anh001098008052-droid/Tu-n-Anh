import sys, json; from khuon import *; import xem
S0='/tmp/claude-0/s/494266137893/scratchpad/ng/'; TX=A+'textures/'
k=Khuon(); D={'macrodetails/asian-male-young':.8,'macrodetails/caucasian-male-young':.2,'macrodetails/universal-male-young-averagemuscle-averageweight':.35,'macrodetails/universal-male-young-maxmuscle-averageweight':.35,'macrodetails/universal-male-young-averagemuscle-minweight':.3,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.8}
V=k.dang(D); f=k.a['faceVerts'].reshape(-1,4).astype(int); fu=k.a['faceUVs'].reshape(-1,4).astype(int); uv=k.a['uvs'].reshape(-1,2); print('uv',uv.min(0),uv.max(0), np.unique(k.a['regions'],return_counts=True)); b=V[np.unique(f)]; print(b.min(0),b.max(0)); J=k.khop(V)
for n in ['root','spine05','spine03','spine01','neck01','head','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','finger3-1.L','upperleg01.L','lowerleg01.L','foot.L','toe1-1.L','eye.L']: print(n,J[n+'____head'].round(2))
C=json.load(open(A+'catalog.json')); vat=[('da',V,f,uv,fu,dict(anh=TX+'skin_young_asian_male.jpg',nham=.5,sss=1))]
def phu(loai,id,**d): 
    c=[x for x in C[loai] if x['id']==id][0]; p=Phu(c.get('file') or C['eyeMesh']); vat.append((loai,p.dat(V),p.f,p.uv,p.fu,dict(anh=TX+c['material']['diffuse'],trong=c['material']['alpha']!='opaque' or loai=='eyes',**d)))
phu('eyes','darkbrown',nham=.05); phu('eyebrows',sys.argv[2] if len(sys.argv)>2 else 'eyebrow006'); phu('eyelashes','eyelashes01'); phu('hair',sys.argv[1] if len(sys.argv)>1 else 'ponytail01')
S=xem.dung(vat); T=J['head____head']; xem.chup(S,S0+'a',[(0,0,0,42,0,3,26),(0,0,0,42,140,3,26),(0,T[1]+.9,.5,9,15,2,22),(0,T[1]+.9,.5,9,85,2,22)],mau=12); xem.ghep([S0+f'a{i}.png' for i in range(4)],S0+'A.jpg',4)
