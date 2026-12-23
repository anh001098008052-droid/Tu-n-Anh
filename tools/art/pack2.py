import sys;sys.path.insert(0,'./work')
from pack import *
import onnxruntime as ort,glob
part=sys.argv[1] if __name__=="__main__" and len(sys.argv)>1 else ("all" if __name__=="__main__" else "none")
def trim(r,t=20):
    ys,xs=np.where(r[...,3]>t);return r[ys.min():ys.max()+1,xs.min():xs.max()+1]
def single(n,r,h,flip=0,q=88):
    r=trim(r);r=r[:,::-1] if flip else r;s=fit(r,(0,0,r.shape[1],r.shape[0]),h);p=8;o=np.zeros((s.shape[0]+2*p,s.shape[1]+2*p,4),np.uint8);o[p:-p,p:-p]=s;save(n,o,q)
def biggest(a):
    n,lb,st,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8));k=1+np.argmax(st[1:,4]);m=cv2.dilate((lb==k).astype(np.uint8),np.ones((7,7)));return a*m
if part in('mob','all'):
    N=(ort.InferenceSession('isg.onnx'),'g')
    L={'bunny':300,'elder':420,'slimeP':260,'ninja':420,'slimeG':240,'snail2':300,'jelly':380,'puffer':280,'crabR':300,'wolf':300,'icecub':300,'slimeI':260,'shroomP':320,'fairy':280,'slimeL':300,'walker':340,'droneW':280,'spider':320,'chick':240}
    for k,h in L.items():
        lo=cv2.imread(f'src/c_{k}.png');hi=cv2.imread(f'hi/c_{k}.png');a=np.clip((seg(hi,N)-.12)/.7,0,1);g=cv2.imread(f'src/c_{k}_g.png',-1);g=g[...,-1] if g.ndim==3 else g
        gl=np.clip((cv2.resize(cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),.6),(hi.shape[1],hi.shape[0]),interpolation=cv2.INTER_CUBIC)-.35)/.3,0,1);iou=np.minimum(a,gl).sum()/max(1,np.maximum(a,gl).sum());print(k,'iou',round(float(iou),2))
        if iou<.85: a=gl
        a=biggest(a);q=hi.astype(np.float32)
        e=(a>.93).astype(np.float32);w=cv2.GaussianBlur(e,(0,0),4);nn=cv2.GaussianBlur(q*e[...,None],(0,0),4);m=(e==0)&(w>.02);q[m]=(nn/np.maximum(w,1e-3)[...,None])[m]
        single('m_'+k,np.dstack([q,a*255]).clip(0,255).astype(np.uint8),h,flip=(k=='snail2'))
    im=cv2.imread('hi/ex.png');r=key(im,[int(v) for v in np.median(im[90:300,4:30].reshape(-1,3),0)])
    for (s,b),n,h in zip(cells(r),['golemM','boar','golemL','wisp','coman','karate','havu','steel'],[440,320,440,340,420,420,420,420]): single('m_'+n,s[b[1]:b[3],b[0]:b[2]],h)
if part in('bg','all'):
    for f in sorted(glob.glob('hi/bg_*.png')):
        n=os.path.basename(f)[3:-4]
        if os.path.exists(O+f'b_{n}.webp') and part!='bg': continue
        im=cv2.imread(f)
        if n in('lang','dong'): im=im[80:1270,14:-14]
        im=im[:,6:-6];w=2560;im=cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA);b=cv2.GaussianBlur(im,(0,0),1.6);im=cv2.addWeighted(im,1.35,b,-.35,0);save('b_'+n,im,80)
    # dải đất: ảnh, x0,x1, y0 (mép trên), chân, y1 theo tọa độ gốc
    G={'co':('m1',165,730,312,348,469),'lat':('m2',170,730,318,350,469),'da':('m3',130,730,312,350,469),'dam':('m4',150,690,306,340,469),'cat':('n2',150,540,240,282,372),'tuyet':('n3',100,580,256,292,371),'tim':('n4',110,560,258,290,371),'nam':('n5',120,560,280,312,411),'be':('n6',110,560,286,316,411)}
    J={}
    for k,(p,x0,x1,y0,yf,y1) in G.items():
        f=f'hi/bg_{p}.png'
        if not os.path.exists(f): continue
        im=cv2.imread(f)[y0*4:y1*4,x0*4:x1*4];s=.6;im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);h,w=im.shape[:2]
        rs=np.random.RandomState(4);A1=26 if k in('co','dam','nam') else 5;n1=cv2.resize(rs.rand(1,w//5+1).astype(np.float32),(w,1),interpolation=cv2.INTER_CUBIC)[0];n2=cv2.resize(rs.rand(1,w//60+2).astype(np.float32),(w,1),interpolation=cv2.INTER_CUBIC)[0]
        yy=np.arange(h)[:,None];a=np.clip((yy-(4+n1*A1+n2*20)[None])/(16 if A1>9 else 34),0,1);save('g_'+k,np.dstack([im,a*255]).astype(np.uint8),84);J[k]=dict(f=round((yf-y0)/(y1-y0),4),h=y1-y0,w=x1-x0,u=1 if p[0]=='m' else 1.24)
    json.dump(J,open(O+'ground.json','w'));print(J)
if part in('ic','all'):
    yy,xx=np.mgrid[:200,:200];d=np.hypot(xx-99.5,yy-99.5);al=np.clip(100-d,0,1)*255
    for f in glob.glob('hi/i_*.png'): im=cv2.resize(cv2.imread(f),(200,200),interpolation=cv2.INTER_AREA);save(os.path.basename(f)[:-4],np.dstack([im,al]).astype(np.uint8),88)
if part in('pf','all'):
    N=(ort.InferenceSession('isg.onnx'),'g')
    for k,(p,x0,y0,x1,y1) in {'co':('m1',582,118,835,282),'da':('m3',384,6,524,96),'dam':('m4',198,150,398,268),'tuyet':('n3',344,72,516,168),'tim':('n4',40,100,230,196)}.items():
        f=f'hi/bg_{p}.png'
        if not os.path.exists(f): continue
        c=cv2.imread(f)[y0*4:y1*4,x0*4:x1*4];a=seg(c,N);cv2.imwrite(f'pf_{k}.png',(c*np.clip(a*1.2,0,1)[...,None]+np.array([255,0,255])*(1-np.clip(a*1.2,0,1)[...,None])).astype(np.uint8));a=biggest(np.clip((a-.15)/.6,0,1));single('p_'+k,np.dstack([c,a*255]).astype(np.uint8),300)
