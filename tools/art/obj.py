import sys;sys.path.insert(0,'./work')
from pack2 import *
N=(ort.InferenceSession('isg.onnx'),'g')
def mir(p,x1,y0,y1):
    c=cv2.imread(f'hi/bg_{p}.png')[y0*4:y1*4,12:x1*4];return np.hstack([c[:,::-1],c])
T={'nha':mir('m2',150,100,318),'cay':mir('m1',235,0,330),'thong':cv2.imread('hi/bg_n3.png')[20*4:240*4,60*4:250*4],'cay1':mir('n1',230,20,260)}
R=[]
for k,c in T.items():
    a=np.clip((seg(c,N)-.15)/.6,0,1);v=(c*a[...,None]+np.array([255,0,255])*(1-a[...,None])).astype(np.uint8);h=420;f=lambda i:cv2.resize(i,(int(i.shape[1]*h/i.shape[0]),h),interpolation=cv2.INTER_AREA);R.append(np.hstack([f(c),f(v)]))
W=max(r.shape[1] for r in R);cv2.imwrite('obj.jpg',np.vstack([np.pad(r,((0,0),(0,W-r.shape[1]),(0,0))) for r in R]))
