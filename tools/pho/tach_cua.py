# tach_cua.py <xe.glb> <ra.json>: tìm các mặt thuộc cửa trước bên người lái (mức chi tiết cao nhất), bản lề, tay nắm và vô lăng của xe con
# Nguồn hình xe: xem anh/NGUON.md. Chỉ đọc dữ liệu, không sửa xe.glb.
import sys,json,struct,numpy as np
f,ra=sys.argv[1:3]; b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
def bv(i,t): v=j['bufferViews'][i]; return np.frombuffer(B,t,v['byteLength']//np.dtype(t).itemsize,v['byteOffset'])
def manh(P,F):
    u,iv=np.unique(np.round(P,3),axis=0,return_inverse=True); G=iv.ravel()[F]; p=np.arange(len(u))
    while 1:
        m=p[G].min(1); q=p.copy()
        for i in range(3): np.minimum.at(q,G[:,i],m)
        q=q[q]
        if (q==p).all(): return p[G[:,0]]
        p=q
def doan(I):
    I=np.sort(I); c=np.flatnonzero(np.diff(I)>1); a=np.r_[0,c+1]; e=np.r_[c,len(I)-1]; return [[int(I[x]),int(I[y]-I[x]+1)] for x,y in zip(a,e)]
O={}
for x in j['extras']['xe']:
    if x['ten'] not in ('bay7','sedan','hatch','suv','tai','lam','buyt','khach'): continue
    m=x['phan'][0]['muc'][0]; P=bv(m['P'],'<u2').reshape(-1,4)[:,:3]*np.array(m['s'])+m['lo']; M=bv(m['M'],'u1').reshape(-1,4)[:,3]; F=bv(m['F'],'<u4' if m['lon'] else '<u2').reshape(-1,3).astype(int); c=manh(P,F); mat=M[F[:,0]]; C=P[F].mean(1); Z1=P[F][:,:,2].max(1); L={}
    for k in np.unique(c): i=np.flatnonzero(c==k); q=P[F[i]].reshape(-1,3); L[k]=(i,q.min(0),q.max(0),set(mat[i].tolist()))
    r={}; v=[(k,l) for k,l in L.items() if l[3]=={3} and .3<l[2][0]-l[1][0]<.6 and l[1][0]>.05 and l[2][1]-l[1][1]>.15 and len(l[0])>200]
    for k,l in v: r['vo']=((l[1]+l[2])/2).round(3).tolist(); r['voR']=round(float((l[2][0]-l[1][0])/2),3); r['voD']=(l[2]-l[1]).round(3).tolist()
    if x['ten'] in ('bay7','sedan','hatch','suv'):
        p=[l for l in L.values() if 0 in l[3] and l[1][0]>.6 and l[2][2]-l[1][2]>.8 and l[2][2]>.8 and l[2][1]-l[1][1]>.5]; assert len(p)==1,(x['ten'],len(p)); i0,lo,hi,_=p[0]; zb,zf,yb=lo[2],hi[2],hi[1]; T=[i0]; tay=None
        for i,a,e,mm in L.values():
            if i is i0 or a[0]<.45: continue
            if a[0]>.75 and a[2]>zb-.03 and e[2]<zf+.03 and a[1]>lo[1]-.02 and e[1]<yb+.2:
                T.append(i); s=e-a
                if mm=={4} and .08<s[2]<.3 and a[1]>yb-.4 and s[1]<.08: tay=((a+e)/2)
                continue
            q=i[(C[i,1]>yb-.02)&(Z1[i]>zb+.04)&(C[i,2]<zf)&(mat[i]!=0)]
            if len(q): T.append(q)
        T=np.unique(np.concatenate(T)); g=mat[T]==9; r.update(d=doan(T[~g]),k=doan(T[g]),bl=[round(float(hi[0]-.05),3),round(float(zf-.05),3)],lo=lo.round(3).tolist(),hi=hi.round(3).tolist(),tay=None if tay is None else tay.round(3).tolist()); print(x['ten'],len(T),'mặt, dải',len(r['d']),len(r['k']),'tay nắm',r['tay'],'vô lăng',r.get('vo'),r.get('voD'))
    else: print(x['ten'],'vô lăng',r)
    O[x['ten']]=r
json.dump(O,open(ra,'w'),separators=(',',':')); print(len(open(ra).read()))
