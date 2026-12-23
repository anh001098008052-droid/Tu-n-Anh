import cv2,numpy as np,sys
sys.path.insert(0,'./work')
from pack import save,fit
def mir(p,x1,y0,y1):
    c=cv2.imread(f'hi/bg_{p}.png')[y0*4:y1*4,12:x1*4];return np.hstack([c[:,::-1],c])
def gc(im,poly,core,it=6,s=3):
    h,w=im.shape[:2];sm=cv2.resize(im,(w//s,h//s),interpolation=cv2.INTER_AREA);H,W=sm.shape[:2];m=np.full((H,W),cv2.GC_BGD,np.uint8);P=lambda q:(np.array(q)*[W,H]).astype(np.int32)
    cv2.fillPoly(m,[P(poly)],cv2.GC_PR_FGD)
    for c in core: cv2.fillPoly(m,[P(c)],cv2.GC_FGD)
    cv2.grabCut(sm,m,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK);f=((m==1)|(m==3)).astype(np.uint8)
    f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3)));f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((7,7)));n,lb,st,_=cv2.connectedComponentsWithStats(f);f=(lb==1+np.argmax(st[1:,4])).astype(np.float32)
    a=cv2.resize(cv2.GaussianBlur(f,(0,0),1),(w,h),interpolation=cv2.INTER_CUBIC);return np.clip((a-.45)/.3,0,1)
out={}
c=mir('n1',230,5,205);out['cay']=(c,gc(c,[(.05,.0),(.95,0),(.95,.62),(.8,.64),(.72,.98),(.28,.98),(.2,.64),(.05,.62)],[[(.3,.05),(.7,.05),(.8,.4),(.2,.4)],[(.36,.6),(.42,.6),(.42,.88),(.37,.88)],[(.58,.6),(.64,.6),(.63,.88),(.58,.88)]]))
c=cv2.imread('hi/bg_n3.png')[45*4:236*4,94*4:192*4];out['thong']=(c,gc(c,[(.5,0),(.62,.12),(1,.78),(.62,.86),(.62,1),(.4,1),(.4,.86),(0,.76),(.38,.12)],[[(.49,.12),(.62,.35),(.7,.6),(.8,.72),(.2,.72),(.36,.5),(.42,.3)],[(.46,.75),(.53,.75),(.53,.95),(.46,.95)]]))
c=mir('m2',150,40,275);out['nha']=(c,gc(c,[(.38,0),(.62,0),(.98,.36),(1,.44),(.88,.46),(.88,.98),(.12,.98),(.12,.46),(0,.44),(.02,.36)],[[(.4,.05),(.6,.05),(.9,.38),(.1,.38)],[(.2,.42),(.8,.42),(.8,.85),(.2,.85)]]))
R=[]
for k,(c,a) in out.items():
    np.save(f'o_{k}.npy',np.dstack([c,(a*255).astype(np.uint8)]));v=(c*a[...,None]+np.array([255,0,255])*(1-a[...,None])).astype(np.uint8);h=430;f=lambda i:cv2.resize(i,(int(i.shape[1]*h/i.shape[0]),h),interpolation=cv2.INTER_AREA);R+= [f(c),f(v)]
cv2.imwrite('obj.jpg',np.vstack([np.hstack([np.pad(r,((0,0),(0,0),(0,0))) for r in R[:2]]+[np.zeros((430,2300-sum(r.shape[1] for r in R[:2]),3),np.uint8)]),np.hstack(R[2:]+[np.zeros((430,2300-sum(r.shape[1] for r in R[2:]),3),np.uint8)])]))
