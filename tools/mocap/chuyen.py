"""Chuyển động quay từ người thật (CMU) -> góc quay toàn cục theo khung xương trong game: đơn vị = xương chỉ thẳng xuống, người nhìn +Z, trái +X"""
import numpy as np, json, base64
KH=[('hong',None),('nguc','hong'),('co','nguc'),('dau','co')]
for k in 'TP': KH+=[('vai'+k,'nguc'),('tay'+k,'vai'+k),('ban'+k,'tay'+k),('dui'+k,'hong'),('cang'+k,'dui'+k),('chan'+k,'cang'+k)]
TEN=dict(hong='Hips',nguc='Spine2',co='Neck',dau='Head')
for k,s in (('T','Left'),('P','Right')): TEN.update({'vai'+k:s+'Arm','tay'+k:s+'ForeArm','ban'+k:s+'Hand','dui'+k:s+'UpLeg','cang'+k:s+'Leg','chan'+k:s+'Foot'})
def qm(a,b):
    x,y,z,w=np.moveaxis(a,-1,0);X,Y,Z,W=np.moveaxis(b,-1,0); return np.stack([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z],-1)
inv=lambda q:q*np.array([-1,-1,-1,1.]); nz=lambda q:q/np.linalg.norm(q,axis=-1,keepdims=True)
def qv(q,v): v=np.broadcast_to(np.asarray(v,float),q.shape[:-1]+(3,)); return qm(qm(q,np.concatenate([v,np.zeros(v.shape[:-1]+(1,))],-1)),inv(q))[...,:3]
def ngan(a,b): a=nz(np.array(a,float));b=nz(np.array(b,float));return nz(np.array([*np.cross(a,b),1+a@b]))
def tuM(M):
    M=np.asarray(M,float); w=np.sqrt(np.maximum(0,1+M[...,0,0]+M[...,1,1]+M[...,2,2]))/2; x=np.sqrt(np.maximum(0,1+M[...,0,0]-M[...,1,1]-M[...,2,2]))/2; y=np.sqrt(np.maximum(0,1-M[...,0,0]+M[...,1,1]-M[...,2,2]))/2; z=np.sqrt(np.maximum(0,1-M[...,0,0]-M[...,1,1]+M[...,2,2]))/2
    x=np.copysign(x,M[...,2,1]-M[...,1,2]);y=np.copysign(y,M[...,0,2]-M[...,2,0]);z=np.copysign(z,M[...,1,0]-M[...,0,1]); return nz(np.stack([x,y,z,w],-1))
def lien(q):
    for i in range(1,len(q)):
        if q[i]@q[i-1]<0:q[i]*=-1
    return q
D=[0,-1.,0]; Z=lambda a:np.array([0,0,np.sin(a/2),np.cos(a/2)])
def ara(tep,ten):
    o=json.load(open(tep))[ten]; g=lambda b:np.frombuffer(base64.b64decode(b),'<i2').astype(float); n=o['n']; R=nz(g(o['rot']).reshape(n,len(o['bones']),4)); h=g(o['hips']).reshape(n,3)/1e4; G={}
    for k,b in TEN.items():
        q=R[:,o['bones'].index(b)]
        if b in o['bias'] and not b.endswith('Foot'): q=qm(q,nz(np.array(o['bias'][b]))[None])
        elif b in o['bias']: q=qm(q,nz(np.array(o['bias'][b]))[None])
        if b in o['dir']: q=qm(q,ngan(D,o['dir'][b])[None])
        G[k]=lien(nz(q))
    return dict(G=G,h=h,d=o['d'],travel=o['travel'],fps=(n-1)/o['d'])
def fbx(tep,goc,a=0,b=None):
    f=np.load(tep);g=np.load(goc);B=list(f['B']);G={};L=.85
    for k,t in TEN.items():
        i=B.index('Neo_'+t); q=tuM(f['R'][a:b,i]@g['R'][i].T)
        if k[:3] in('vai','tay','ban'): q=qm(q,ngan(D,[1 if k[-1]=='T' else -1,0,0])[None])
        G[k]=lien(nz(q))
    h=f['H'][a:b,0]/.95; return dict(G=G,h=h,d=(len(h)-1)/float(f['fps']),travel=None,fps=float(f['fps']))
# khớp gần đúng của nhân vật để vẽ que và tính chân chạm đất
P0=dict(nguc=(0,.13,0),co=(0,.447,.012),dau=(0,.1,.026),vaiT=(.17,.36,0),vaiP=(-.17,.36,0),tayT=(0,-.27,0),tayP=(0,-.27,0),banT=(0,-.25,0),banP=(0,-.25,0),duiT=(.09,-.012,0),duiP=(-.09,-.012,0),cangT=(0,-.42,0),cangP=(0,-.42,0),chanT=(0,-.42,0),chanP=(0,-.42,0))
def khop(G):
    n=len(G['hong']);W={'hong':np.zeros((n,3))}
    for k,c in KH[1:]: W[k]=W[c]+qv(G[c],P0[k])
    W['dinh']=W['dau']+qv(G['dau'],(0,.2,0))
    for s in 'TP': W['tayc'+s]=W['ban'+s]+qv(G['ban'+s],(0,-.17,0)); W['got'+s]=W['chan'+s]+qv(G['chan'+s],(0,-.095,-.06)); W['mui'+s]=W['chan'+s]+qv(G['chan'+s],(0,-.095,.17))
    return W
def day(W): return np.min([W[a+s][:,1] for a in('got','mui') for s in'TP'],0)
