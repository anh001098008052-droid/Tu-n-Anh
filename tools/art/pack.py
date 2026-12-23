import cv2,numpy as np,json,sys,os,base64
sys.path.insert(0,'./work')
from cut import seg
W='./work/up/';os.chdir(W);O=W+'out/';os.makedirs(O,exist_ok=True)
def key(im,c):
    """tách nền phẳng, khử viền ám màu"""
    f=im.astype(np.float32);bg=np.array(c,np.float32)
    if c=='auto': bg=np.median(f[90:400,10:40].reshape(-1,3),0)
    d=np.linalg.norm(cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)-cv2.cvtColor(np.uint8([[bg]]),cv2.COLOR_BGR2LAB).astype(np.float32),axis=2)
    a=np.clip((d-22)/40,0,1);s=a[...,None]
    q=np.where(s>.02,(f-bg*(1-s))/np.maximum(s,.02),0);q=np.clip(q,0,255)
    # khử ám nền ở rìa
    e=cv2.erode((a>.98).astype(np.uint8),np.ones((3,3)));w=cv2.GaussianBlur(e.astype(np.float32),(0,0),3);n=cv2.GaussianBlur(q*e[...,None],(0,0),3)
    m=(e==0)&(w>.02);q[m]=(n/np.maximum(w,1e-3)[...,None])[m]
    return np.dstack([q,a*255]).astype(np.uint8)
def cells(rgba,cols=4,rows=2,y0=76,y1=1272):
    h,w=rgba.shape[:2];n,lb,st,ce=cv2.connectedComponentsWithStats((rgba[...,3]>60).astype(np.uint8));cw=w/cols;ch=(y1-y0)/rows;R=[]
    main={}
    for i in range(1,n):
        if st[i,4]<60: continue
        x,y=ce[i]
        if not y0<y<y1: continue
        k=int((y-y0)//ch)*cols+int(x//cw);main.setdefault(k,[]).append(i)
    for k in range(cols*rows):
        ids=main.get(k,[]);m=np.isin(lb,ids).astype(np.uint8);m2=cv2.dilate(m,np.ones((5,5)));s=rgba.copy();s[...,3]=s[...,3]*m2
        ys,xs=np.where(m);b=(xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3);R.append((s,[max(0,v) for v in b]))
    return R
def save(n,im,q=88): cv2.imwrite(O+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,im.shape,os.path.getsize(O+n+'.webp')//1024,'KB')
def fit(s,b,h,pad=2):
    c=s[b[1]:b[3],b[0]:b[2]];k=h/c.shape[0]
    p=c.astype(np.float32);p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);p[...,:3]=p[...,:3]/np.maximum(p[...,3:],1)*255
    return np.clip(p,0,255).astype(np.uint8)
def hair(s,b):
    """tâm đầu: khối tóc tối/đậm lớn ở nửa trên"""
    return None
CW,CH,K=512,460,.72
def sheet(names,out):
    rows=[];info=[]
    for nm,air in names:
        im=cv2.imread(f'hi/{nm}.png');r=key(im,'auto') if 0 else key(im,[int(v) for v in np.median(im[90:300,4:30].reshape(-1,3),0)])
        for i,(s,b) in enumerate(cells(r)):
            c=s[b[1]:b[3],b[0]:b[2]];a=c[...,3]>128
            # tâm thân: trung vị x của vùng 45%-80% chiều cao
            hh=a.shape[0];band=a[int(hh*.45):int(hh*.8)];hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_BGR2HSV)
            sk=a&(hsv[...,0]<22)&(hsv[...,1]>30)&(hsv[...,1]<150)&(hsv[...,2]>170);ys,xs=np.where(sk);cx=np.median(np.where(band)[1])
            # đầu: khối da lớn nhất
            n,lb,st,ce=cv2.connectedComponentsWithStats(sk.astype(np.uint8));j=1+int(np.argmax(st[1:,4])) if n>1 else 0;hx,hy=ce[j]
            p=c.astype(np.float32);p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,None,fx=K,fy=K,interpolation=cv2.INTER_AREA);p[...,:3]=p[...,:3]/np.maximum(p[...,3:],1)*255;p=np.clip(p,0,255).astype(np.uint8)
            cell=np.zeros((CH,CW,4),np.uint8);ph,pw=p.shape[:2];x=int(CW/2-cx*K);x=min(max(x,2),CW-pw-2) if pw<CW-4 else 0
            y=CH-6-ph
            if ph>CH-6: p=p[:CH-6];ph=CH-6;y=0
            pw=min(pw,CW-x);cell[y:y+ph,x:x+pw]=p[:,:pw];rows.append(cell);info.append([round(float(hx*K+x)),round(float(hy*K+y))])
    g=np.vstack([np.hstack(rows[i:i+4]) for i in range(0,len(rows),4)]);save(out,g,90);return info
if __name__=='__main__':
    J={}
    J['lam']=sheet([('lam',0),('lamB',0)],'h_lam');J['luc']=sheet([('luc',0)],'h_luc');J['xich']=sheet([('xich',0)],'h_xich')
    json.dump(J,open(O+'heads.json','w'));print(J)
    g=[]
    for n in ['lam','luc','xich']:
        im=cv2.imread(O+f'h_{n}.webp',-1).astype(np.float32);a=im[...,3:]/255;im=(im[...,:3]*a+np.array([120,160,120])*(1-a)).astype(np.uint8)
        for i,(x,y) in enumerate(J[n]): cv2.circle(im,(x+i%4*CW,y+i//4*CH),14,(0,0,255),4)
        g.append(im)
    cv2.imwrite('h.jpg',cv2.resize(np.vstack(g),None,fx=.6,fy=.6))
