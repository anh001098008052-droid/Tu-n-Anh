# đọc BVH của CMU và đổi sang khung xương 29 khớp
import numpy as np
X=['Pelvis','Spine','Spine1','Spine2','Neck','Head','MJaw']+[s+k for s in ('L ','R ') for k in ('Clavicle','UpperArm','Forearm','Hand','Finger0','Finger1','Finger11','Thigh','Calf','Foot','Toe0')]
I={x:i for i,x in enumerate(X)}
CHA={'Pelvis':None,'Spine':'Pelvis','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','MJaw':'Head'}
for s in ('L ','R '): CHA.update({s+'Clavicle':'Neck',s+'UpperArm':s+'Clavicle',s+'Forearm':s+'UpperArm',s+'Hand':s+'Forearm',s+'Finger0':s+'Hand',s+'Finger1':s+'Hand',s+'Finger11':s+'Finger1',s+'Thigh':'Pelvis',s+'Calf':s+'Thigh',s+'Foot':s+'Calf',s+'Toe0':s+'Foot'})
CH=[I[CHA[x]] if CHA[x] else -1 for x in X]
def rt(ax,d):
    c,s=np.cos(np.radians(d)),np.sin(np.radians(d)); R=np.zeros(d.shape+(3,3)); i=ax; j=(i+1)%3; k=(i+2)%3; R[...,i,i]=1; R[...,j,j]=c; R[...,k,k]=c; R[...,j,k]=-s; R[...,k,j]=s; return R
def bvh(f):
    T=open(f).read().split('MOTION'); ten=[];cha=[];off=[];kenh=[];st=[];cur=-1
    for l in T[0].split('\n'):
        w=l.split()
        if not w: continue
        if w[0] in('ROOT','JOINT','End'): ten.append(w[1] if w[0]!='End' else ten[cur]+'_E'); cha.append(cur); off.append(None); kenh.append([]); nx=len(ten)-1
        elif w[0]=='{': st.append(cur); cur=nx
        elif w[0]=='}': cur=st.pop()
        elif w[0]=='OFFSET': off[cur]=[float(v) for v in w[1:4]]
        elif w[0]=='CHANNELS': kenh[cur]=w[2:]
    D=np.array([[float(v) for v in l.split()] for l in T[1].strip().split('\n')[2:] if l.strip()]); n=len(D); W=np.zeros((n,len(ten),3,3)); P=np.zeros((n,len(ten),3)); k=0
    for j in range(len(ten)):
        R=np.broadcast_to(np.eye(3),(n,3,3)).copy(); p=np.broadcast_to(np.array(off[j]),(n,3)).copy()
        for c in kenh[j]:
            v=D[:,k]; k+=1; a='XYZ'.index(c[0])
            if 'position' in c: p[:,a]=v+(0 if cha[j]<0 else off[j][a])
            else: R=R@rt(a,v)
        if cha[j]<0: W[:,j]=R; P[:,j]=p
        else: W[:,j]=W[:,cha[j]]@R; P[:,j]=P[:,cha[j]]+np.einsum('nij,j->ni',W[:,cha[j]],np.array(off[j]))
    return ten,W,P
def quayNgan(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
NOI={'Pelvis':('Hips',None),'Spine':('LowerBack',None),'Spine1':('Spine',None),'Spine2':('Spine1',None),'Neck':('Neck1','Neck>Head'),'Head':('Head',None)}
for s,SS in (('L ','Left'),('R ','Right')): NOI.update({s+'Clavicle':(SS+'Shoulder',None),s+'UpperArm':(SS+'Arm',(s+'UpperArm',s+'Forearm',SS+'Arm',SS+'ForeArm')),s+'Forearm':(SS+'ForeArm',(s+'Forearm',s+'Hand',SS+'ForeArm',SS+'Hand')),s+'Hand':(SS+'Hand',(s+'Forearm',s+'Hand',SS+'ForeArm',SS+'Hand')),s+'Thigh':(SS+'UpLeg',(s+'Thigh',s+'Calf',SS+'UpLeg',SS+'Leg')),s+'Calf':(SS+'Leg',(s+'Calf',s+'Foot',SS+'Leg',SS+'Foot')),s+'Foot':(SS+'Foot',None),s+'Toe0':(SS+'ToeBase',None)})
def doi(f,B,ngon,buoc=4):
    """B: tư thế gốc 29 khớp (29,4,4); ngon: xoay cục bộ của các ngón khi thả lỏng"""
    ten,W,P=bvh(f); t={n:i for i,n in enumerate(ten)}; T0=W[0]; PT=P[0]; W=W[1::buoc]; P=P[1::buoc]; n=len(W); O=np.zeros((n,29,4,4)); O[...,3,3]=1; Bp=B[:,:3,3]; Br=B[:,:3,:3]
    kc=((Bp[I['L Thigh'],1]-Bp[I['L Foot'],1]))/np.linalg.norm(PT[t['LeftUpLeg']]-PT[t['LeftFoot']])
    G=np.zeros((n,29,3,3)); 
    for j,x in enumerate(X):
        if x in NOI:
            c,a=NOI[x]; A=np.eye(3)
            if isinstance(a,tuple): A=quayNgan(Bp[I[a[1]]]-Bp[I[a[0]]],PT[t[a[3]]]-PT[t[a[2]]])
            G[:,j]=W[:,t[c]]@T0[t[c]].T@A@Br[j]
        else: G[:,j]=G[:,CH[j]]@ngon[j]
    L0=[np.linalg.inv(B[CH[j]])@B[j] if CH[j]>=0 else B[j] for j in range(29)]
    O[:,:,:3,:3]=G; h=P[:,t['Hips']]*kc; h0=PT[t['LeftFoot'],1]*kc; O[:,0,:3,3]=h
    for j in range(1,29): O[:,j,:3,3]=O[:,CH[j],:3,3]+np.einsum('nij,j->ni',G[:,CH[j]],L0[j][:3,3])
    ch=np.minimum(O[:,I['L Foot'],1,3],O[:,I['R Foot'],1,3]); th=np.minimum(O[:,I['L Toe0'],1,3],O[:,I['R Toe0'],1,3]); O[:,:,1,3]-=np.percentile(np.minimum(ch-.102,th-.002),8); return O
