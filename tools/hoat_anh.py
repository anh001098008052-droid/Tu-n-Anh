# chuyển hoạt ảnh KayKit (CC0) sang khung xương nhân vật: chỉ lấy góc quay, ghi int16 base64
import sys; sys.path.insert(0,sys.argv[1]); from doc import *; import base64
N=J['nodes']; cha={c:i for i,x in enumerate(N) for c in x.get('children',[])}; ten={x['name']:i for i,x in enumerate(N) if 'name' in x}
def qm(a,b): x,y,z,w=a;X,Y,Z,W=b; return np.array([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z])
inv=lambda q:np.array([-q[0],-q[1],-q[2],q[3]]); nz=lambda q:q/np.linalg.norm(q)
def qv(q,v): return qm(qm(q,np.array([*v,0.])),inv(q))[:3]
def ngan(a,b): a=nz(a);b=nz(b);c=np.cross(a,b);return nz(np.array([*c,1+a@b]))
def sl(a,b,t):
    if a@b<0:b=-b
    return nz(a+(b-a)*t)
def mau(s,t,R): 
    T=acc(s['input'])[:,0];V=acc(s['output'])
    if t<=T[0]:return V[0].astype(float)
    if t>=T[-1]:return V[-1].astype(float)
    i=int(np.searchsorted(T,t))-1;f=(t-T[i])/(T[i+1]-T[i]); return sl(V[i].astype(float),V[i+1].astype(float),f) if R else V[i]*(1-f)+V[i+1]*f
def the(loc):
    W={}
    def w(i):
        if i in W:return W[i]
        t,r=loc[i]
        if i in cha: a,b=w(cha[i]); W[i]=(a+qv(b,t),nz(qm(b,r)))
        else: W[i]=(t,r)
        return W[i]
    for i in range(len(N)):w(i)
    return W
rest=[(np.array(x.get('translation',[0,0,0]),float),np.array(x.get('rotation',[0,0,0,1]),float)) for x in N]; W0=the(rest)
KH=[('hong','hips',None,None),('nguc','chest',None,'hong'),('co','head',.5,'nguc'),('dau','head',None,'co')]
for s,k in(('l','T'),('r','P')): KH+=[('vai'+k,'upperarm.'+s,'lowerarm.'+s,'nguc'),('tay'+k,'lowerarm.'+s,'wrist.'+s,'vai'+k),('ban'+k,'hand.'+s,'handslot.'+s,'tay'+k),('dui'+k,'upperleg.'+s,'lowerleg.'+s,'hong'),('cang'+k,'lowerleg.'+s,'foot.'+s,'dui'+k),('chan'+k,'foot.'+s,None,'cang'+k)]
D=np.array([0,-1.,0]);F={}
for k,b,c,_ in KH: F[k]=np.array([0,0,0,1.]) if not isinstance(c,str) else ngan(D,W0[ten[c]][0]-W0[ten[b]][0])
for s in 'TP': F['ban'+s]=F['tay'+s]
CHON=dict(dung='Idle',thu='Unarmed_Idle',di='Walking_A',di2='Walking_C',chay='Running_A',chay2='Running_B',lui='Walking_Backwards',nhay='Jump_Start',tren='Jump_Idle',dap='Jump_Land',ne='Dodge_Forward',chem1='1H_Melee_Attack_Slice_Diagonal',chem2='1H_Melee_Attack_Slice_Horizontal',chem3='1H_Melee_Attack_Chop',dam='1H_Melee_Attack_Stab',xoay='2H_Melee_Attack_Spin',phep='Spellcast_Shoot',phep2='Spellcast_Raise',phep3='Spellcast_Long',dau='Hit_A',dau2='Hit_B',nga='Death_A',ngoi='Sit_Chair_Idle',ngoiDat='Sit_Floor_Idle',vui='Cheer',nhat='PickUp',lam='Interact',da='Unarmed_Melee_Attack_Kick',do='Blocking')
FPS=20; ra=[];dl=[]
A={a['name']:a for a in J['animations']}
for ma,t in CHON.items():
    a=A[t];ch=[(c['target']['node'],c['target']['path'],a['samplers'][c['sampler']]) for c in a['channels']]; L=max(float(acc(s['input'])[-1,0]) for *_,s in ch); n=max(2,round(L*FPS)+1); fr=[];pos=[];chanz=[]
    for f in range(n):
        tt=L*f/(n-1); loc=[list(r) for r in rest]
        for i,p,s in ch:
            if p=='rotation':loc[i][1]=mau(s,tt,1)
            elif p=='translation':loc[i][0]=mau(s,tt,0)
        W=the(loc); G={}
        for k,b,c,cc in KH:
            q=qm(qm(W[ten[b]][1],inv(W0[ten[b]][1])),F[k]); 
            if k=='co': q=sl(G['nguc'],q,.5)
            G[k]=nz(q); l=G[k] if cc is None else qm(inv(G[cc]),G[k]); l=nz(l); l=l if l[3]>=0 else -l; fr+=list(l)
        h=W[ten['hips']][0]-W0[ten['hips']][0]; pos+=list(h/.406); chanz.append([W[ten['foot.'+s]][0][2] for s in 'lr']+[W[ten['toes.'+s]][0][1] for s in 'lr'])
    c=np.array(chanz); v=0
    if ma[:2] in('di','ch','lu') and ma[:4]!='chem':
        dz=np.gradient(c[:,:2],L/(n-1),axis=0); m=c[:,2:]<c[:,2:].min(0)+.03; v=float(-np.median(dz[m]))/.52
    d=np.round(np.array(fr)*32767).astype('<i2').tobytes()+np.round(np.array(pos)*8192).astype('<i2').tobytes(); ra.append(f"{ma}:[{n},{L:.3f},{v:.3f}]"); dl.append(d); print(ma,t,n,round(L,2),'v',round(v,2),'arm',np.round(fr[4*4:4*5],2))
open(sys.argv[2],'w').write("/* HOẠT ẢNH: dữ liệu chuyển động từ KayKit Adventurers 1.0 của Kay Lousberg (CC0 1.0), đã chuyển sang khung xương của nhân vật này. Sinh bằng tools/hoat_anh.py */\nconst DONG_XUONG = '%s'.split(' '), DONG_BANG = { %s }, DONG_B64 = '%s';\n"%(' '.join(k[0] for k in KH),', '.join(ra),base64.b64encode(b''.join(dl)).decode()))
