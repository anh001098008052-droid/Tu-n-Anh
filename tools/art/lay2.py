# vá phông xa + xuất lớp gần và mặt nạ
import cv2,numpy as np,sys,base64,runpy
src=open('lay.py').read().split('def run')[0];exec(src)
def fill(im,hole):
    # chép mảng cùng hàng từ chỗ trống gần nhất, trộn mềm; nhiều lượt cho lỗ rộng
    h,w=hole.shape;out=im.astype(np.float32).copy();todo=hole.copy();cand=[d for k in range(1,24) for d in (k*40,-k*40)]
    nc,lb,st,_=cv2.connectedComponentsWithStats(hole.astype(np.uint8))
    for i in range(1,nc):
        x,y,ww,hh,ar=st[i];H=lb==i;ring=cv2.dilate(H.astype(np.uint8),np.ones((25,25)))-H;ring=(ring>0)&(~hole)
        ys,xs=np.nonzero(H);ry,rx=np.nonzero(ring);sel=np.random.RandomState(1).permutation(len(ry))[:3000];ry,rx=ry[sel],rx[sel];filled=np.zeros(len(ys),bool);sc=[]
        for d in cand:
            for fl in (0,1):
                # fl: soi gương quanh mép
                q=(lambda X:(X+d)) if not fl else (lambda X:(2*(x+ww/2)+d-X).astype(int))
                X=q(rx);ok=(X>=0)&(X<w);ok[ok]&=~hole[ry[ok],X[ok]]
                if ok.sum()<len(rx)*.3:continue
                e=np.abs(im[ry[ok],X[ok]].astype(int)-im[ry[ok],rx[ok]]).mean();XX=q(xs);o2=(XX>=0)&(XX<w);o2[o2]&=~hole[ys[o2],XX[o2]];cov=o2.mean();sc.append((e-cov*30,d,fl))
        sc.sort();pick=sc[:44];lay=np.zeros((h,w,3),np.float32);got=np.zeros((h,w),bool)
        for _,d,fl in pick:
            X=(xs+d) if not fl else (2*(x+ww/2)+d-xs).astype(int);ok=(X>=0)&(X<w);ok[ok]&=~hole[ys[ok],X[ok]];ok&=~got[ys,xs]
            if ok.sum()<60:continue
            A=im[ys[ok],X[ok]].astype(np.float32);lay[ys[ok],xs[ok]]=A;got[ys[ok],xs[ok]]=True
        out[got]=lay[got];rest=H&~got
        if rest.any():
            r8=cv2.inpaint(np.clip(out,0,255).astype(np.uint8),rest.astype(np.uint8)*255,9,cv2.INPAINT_TELEA);out[rest]=r8[rest]
    # mờ dần các đường nối bên trong lỗ, thêm sương nhẹ để lùi xa
    b=cv2.GaussianBlur(out,(0,0),7);m=cv2.GaussianBlur(hole.astype(np.float32),(0,0),5)[...,None];return out*(1-m*.62)+b*m*.62
EX={'m1':[[(90,80),(350,80),(350,135),(300,165),(90,165)],[(330,0),(350,0),(350,40),(330,40)]],'m4':[[(110,60),(355,60),(355,115),(300,130),(110,140)]],'lang':[[(0,0),(130,0),(130,60),(0,60)]]}
def run(n):
    z=np.load(f'ly/{n}.npz');idm,al,sw=z['id'],z['al'],z['sw'];im=cv2.imread(f'up/out/b_{n}.webp');H,W=im.shape[:2];h,w=al.shape
    s=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);hole=cv2.dilate((al>.05).astype(np.uint8),np.ones((13,13)))
    for lid,P,q in A[n]:
        if q or n in('m1','n1','m4'):
            t=np.zeros((h,w),np.uint8);cv2.fillPoly(t,[np.array([(x*w/656,y*h/368) for x,y in P],np.int32)],1);hole|=cv2.dilate(t,np.ones((15,15)))
    for P in EX.get(n,[]):cv2.fillPoly(hole,[np.array([(x*w/656,y*h/368) for x,y in P],np.int32)],1)
    hole=hole>0
    f=fill(s,hole);F=cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC);m=cv2.GaussianBlur(cv2.resize(hole.astype(np.float32),(W,H)),(0,0),16)[...,None];m=np.clip(m*2.1-.25,0,1);plate=np.clip(im*(1-m)+F*m,0,255).astype(np.uint8);cv2.imwrite(f'ly/{n}_b.webp',plate,[cv2.IMWRITE_WEBP_QUALITY,84])
    lw=1920;lh=round(H*lw/W);c=cv2.resize(im,(lw,lh),interpolation=cv2.INTER_AREA);a=np.clip(cv2.resize(al,(lw,lh),interpolation=cv2.INTER_CUBIC),0,1)
    # kéo màu lõi ra viền để không lộ màu nền cũ
    core=(a>.92).astype(np.uint8);e=c.copy().astype(np.float32);k=core.astype(np.float32);cc=c.astype(np.float32)*k[...,None];bl=cv2.GaussianBlur(cc,(0,0),2.2);bw=cv2.GaussianBlur(k,(0,0),2.2)[...,None];edge=bl/np.maximum(bw,1e-3);t=(a<.92)[...,None]&(bw>.02);e=np.where(t,edge,e);e[a<=.001]=0
    cv2.imwrite(f'ly/{n}_l.webp',np.dstack([np.clip(e,0,255),a*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
    mw=960;mh=round(H*mw/W);i2=cv2.resize(cv2.dilate(idm,np.ones((13,13))),(mw,mh),interpolation=cv2.INTER_NEAREST);R=(i2==1)*110+(i2==2)*255;kx,ky=mw/656,mh/368
    yy=np.arange(mh)[:,None]/mh;top=0;G=cv2.GaussianBlur(cv2.resize(sw,(mw,mh)),(0,0),6)*255*np.clip((.62-yy)*2.2,0,1);B=np.zeros((mh,mw),np.uint8)
    for t,P in Wt.get(n,[]):cv2.fillPoly(B,[np.array([(x*kx,y*ky) for x,y in P],np.int32)],255 if t=='t' else 120)
    # hồ: chỉ phần không bị vật che
    B=cv2.GaussianBlur(B,(0,0),2)
    cv2.imwrite(f'ly/{n}_m.png',np.dstack([B,G.astype(np.uint8),R.astype(np.uint8)]).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])
Fg={'m1':[(0,232),(80,238),(118,320),(118,368),(0,368)],'m2':[(0,262),(50,272),(92,300),(88,345),(75,368),(0,368)],'m3':[(0,298),(40,283),(108,330),(112,368),(0,368)],'m4':[(0,293),(60,298),(108,345),(108,368),(0,368)],'n1':[(0,248),(60,233),(112,300),(98,368),(0,368)],'n2':[(0,268),(60,278),(128,328),(118,368),(0,368)],'n5':[(0,238),(60,243),(152,328),(152,368),(0,368)],'n4':[(512,368),(520,345),(568,280),(622,328),(656,320),(656,368)]}
def fg(n):
    P=Fg.get(n)
    if not P:return
    im=cv2.imread(f'up/out/b_{n}.webp');H,W=im.shape[:2];kx,ky=W/656,H/368;P=np.array([(x*kx,y*ky) for x,y in P],np.int32);x0,x1=P[:,0].min(),P[:,0].max();y0=P[:,1].min()
    c=im[y0:H,x0:x1];k=.5;c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);po=np.zeros(c.shape[:2],np.uint8);cv2.fillPoly(po,[((P-[x0,y0])*k).astype(np.int32)],1);m=np.where(po>0,3,0).astype(np.uint8);m[-6:]=np.where(po[-6:]>0,1,m[-6:]);m[:3]=0;m[:,-3:]=0
    cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);g=((m==1)|(m==3)).astype(np.uint8);g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5)));nc,lb,st,_=cv2.connectedComponentsWithStats(g);b=1+np.argmax(st[1:,4]);g=(lb==b).astype(np.float32);print(n,'fg %.2f'%(g.sum()/po.sum()),c.shape)
    a=cv2.GaussianBlur(g,(0,0),2.2);cc=cv2.GaussianBlur(c.astype(np.float32)*g[...,None],(0,0),2.4)/np.maximum(cv2.GaussianBlur(g,(0,0),2.4)[...,None],.02);
    hs=cv2.cvtColor(cc.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV);xx=np.arange(c.shape[1])[None]/c.shape[1]
    if n=='n4': xx=np.abs(xx-.5)*2*.9;xx=np.maximum(xx,(np.arange(c.shape[1])[None]/c.shape[1]>.66)*.98)
    a=a*np.clip((.97-xx)*6,0,1)
    if n in('m1','m3'):
        br=((hs[...,0]<(22 if n=='m1' else 10))&(hs[...,2]<(120 if n=='m1' else 235))&(xx>.45)).astype(np.float32);a=a*(1-np.clip(cv2.GaussianBlur(br,(0,0),5)*1.8,0,1))
    o4=np.dstack([np.clip(cc,0,255),a*255])
    if n!='n4':o4=np.concatenate([o4[:,::-1],o4],1)
    cv2.imwrite(f'ly/{n}_f.webp',o4.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
def js(n):
    b=lambda f,t:'data:image/%s;base64,'%t+base64.b64encode(open(f,'rb').read()).decode();import os
    o=f"artAdd('b_{n}','{b(f'ly/{n}_b.webp','webp')}');\nartAdd('bl_{n}','{b(f'ly/{n}_l.webp','webp')}');\nartAdd('bm_{n}','{b(f'ly/{n}_m.png','png')}');\n"
    if os.path.exists(f'ly/{n}_f.webp'):o+=f"artAdd('bf_{n}','{b(f'ly/{n}_f.webp','webp')}');\n"
    open(f'../../game/art/b_{n}.js','w').write(o)
for n in sys.argv[1:]:run(n);fg(n);js(n)
