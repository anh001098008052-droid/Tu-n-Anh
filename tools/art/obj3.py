import cv2,numpy as np,sys,glob,os,colorsys
sys.path.insert(0,'./work')
from pack import save,fit
rs=np.random.RandomState(3)
L=lambda k:np.load(f'o_{k}.npy')
def poly(im,q,ss=1):
    h,w=im.shape[:2];m=np.zeros((h,w),np.float32);cv2.fillPoly(m,[(np.array(q)*[w,h]).astype(np.int32)],1.);return cv2.GaussianBlur(m,(0,0),2)
def bh(im,h): 
    r=im;ys,xs=np.where(r[...,3]>30);r=r[ys.min():ys.max()+1,xs.min():xs.max()+1];return fit(r,(0,0,r.shape[1],r.shape[0]),h).astype(np.float32)
def over(d,s,x,y):
    h,w=s.shape[:2];X0,Y0=max(0,x),max(0,y);X1,Y1=min(d.shape[1],x+w),min(d.shape[0],y+h);s=s[Y0-y:Y1-y,X0-x:X1-x];t=d[Y0:Y1,X0:X1];a=s[...,3:]/255;b=t[...,3:]/255;o=a+b*(1-a);t[...,:3]=np.where(o>0,(s[...,:3]*a+t[...,:3]*b*(1-a))/np.maximum(o,1e-4),0);t[...,3:]=o*255
def orb(d,x,y,r,c,glow=2.6):
    R=int(r*glow)+2;yy,xx=np.mgrid[-R:R+1,-R:R+1].astype(np.float32);q=np.hypot(xx,yy);s=np.zeros((2*R+1,2*R+1,4),np.float32);g=np.clip(1-q/(r*glow),0,1)**2*.75;b=np.clip(r-q+.5,0,1);sh=np.clip(1.15-np.hypot(xx+r*.35,yy+r*.4)/(r*1.6),0,1)[...,None];c=np.array(c,np.float32)
    col=c*(.45+.75*sh);hl=np.clip(1-np.hypot(xx+r*.35,yy+r*.4)/(r*.4),0,1)[...,None];col=col*(1-hl)+255*hl;edge=np.clip((q-r*.82)/(r*.18),0,1)[...,None]*b[...,None];col=col*(1-edge*.45);s[...,:3]=np.where(b[...,None]>0,np.clip(col,0,255),np.clip(c*1.15,0,255));s[...,3]=np.maximum(b,g)*255;over(d,s,int(x)-R,int(y)-R)
# cây hạt linh
c=L('cay');h,w=c.shape[:2];yy,xx=np.mgrid[:h,:w];top=np.clip((1-np.hypot((xx-w/2)/(w*.43),(yy-h*.56)/(h*.54)))*60,0,1);top=np.where(yy>h*.5,1,top)
edge=cv2.GaussianBlur(rs.rand(h//24,w//24).astype(np.float32),(0,0),.6);edge=cv2.resize(edge,(w,h))
top=np.clip((1-np.hypot((xx-w/2)/(w*.44),(yy-h*.56)/(h*.55))+(edge-.5)*.16)*50,0,1);top=np.where(yy>h*.52,1,top);c[...,3]=(c[...,3]*top).astype(np.uint8)
t=bh(c,560);H,W=t.shape[:2]
for x,y,r in [(.2,.52,15),(.31,.36,14),(.4,.55,16),(.5,.28,15),(.6,.53,16),(.7,.36,14),(.8,.52,15),(.13,.42,12),(.87,.42,12),(.45,.42,13),(.57,.4,12)]: orb(t,x*W,y*H,r,(120,255,190))
save('o_cay',t.clip(0,255).astype(np.uint8),86)
# thông
c=L('thong');h,w=c.shape[:2];c[int(h*.79):,:int(w*.42),3]=0;c[int(h*.79):,int(w*.66):,3]=0;t=bh(c,600);H,W=t.shape[:2];pad=np.zeros((H+46,W,4),np.float32);pad[46:]=t;t=pad;H+=46;al=t[...,3].copy()
P=[(60,60,235),(60,190,255),(235,150,60),(200,90,240),(110,220,90)]
k=0
for y in np.linspace(.24,.74,6):
    r=np.where(al[int(y*H)]>200)[0]
    if len(r)<30: continue
    for f in np.linspace(.12,.88,2+int((y-.2)*7)): orb(t,r[0]+(r[-1]-r[0])*f,y*H+np.sin(f*3.14)*16,8.5,P[k%5],2.4);k+=1
r=np.where(al[int(H*.14)]>120)[0];cx=(r[0]+r[-1])/2 if len(r) else W/2
s=np.zeros((90,90,4),np.uint8);q=[(45+(34 if i%2==0 else 14)*np.sin(i*np.pi/5),45-(34 if i%2==0 else 14)*np.cos(i*np.pi/5)) for i in range(10)];cv2.fillPoly(s,[np.array(q,np.int32)],(70,215,255,255),cv2.LINE_AA);cv2.polylines(s,[np.array(q,np.int32)],True,(20,110,200,255),3,cv2.LINE_AA);ys=np.where(al.max(1)>150)[0][0];cx=np.where(al[ys+6]>100)[0].mean();over(t,s.astype(np.float32),int(cx)-45,max(0,ys-52));save('o_thong',t.clip(0,255).astype(np.uint8),86)
# tháp: xếp tầng
c=L('nha').copy();h,w=c.shape[:2];c[...,3]=(c[...,3]*(1-poly(c,[(0,0),(1,0),(1,.045),(.62,.05),(.5,.02),(.38,.05),(0,.045)]))).astype(np.uint8)
hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_BGR2HSV).astype(np.int32);red=((hsv[...,0]<9)|(hsv[...,0]>170))&(hsv[...,1]>110)&(np.mgrid[:h,:w][0]<h*.46);hsv[...,0]=np.where(red,134,hsv[...,0]);hsv[...,1]=np.where(red,hsv[...,1]*.72,hsv[...,1]);c[...,:3]=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR)
base=bh(c,330);H,W=base.shape[:2];C=np.zeros((900,W+20,4),np.float32);S=[1,.84,.7,.57,.45];y=900
yb=900;Y=[]
for i,k in enumerate(S):
    s=cv2.resize(base,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);cut=s if i==0 else s[:int(s.shape[0]*.8)];Y.append((cut,yb-cut.shape[0]));yb-=int(cut.shape[0]*(.62 if i==0 else .66))
for cut,y in reversed(Y): over(C,cut,(W+20-cut.shape[1])//2,int(y))
ys=np.where(C[...,3].max(1)>30)[0];orb(C,(W+20)/2,max(ys[0]-6,14),13,(90,220,255));save('o_thap',C[max(0,ys[0]-40):].clip(0,255).astype(np.uint8),86)
# ảnh nhỏ bản đồ
for f in glob.glob('hi/bg_*.png'):
    n=os.path.basename(f)[3:-4];im=cv2.imread(f);h,w=im.shape[:2];im=im[int(h*.12):int(h*.8),int(w*.06):int(w*.94)];im=cv2.resize(im,(420,int(420*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA);save('t_'+n,im,76)
