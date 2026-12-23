BAD=[];MX=[]
import ncnn,numpy as np,cv2,sys,time
D='./work/up/esr/models/'
def net(n='realesrgan-x4plus-anime'):
    k=ncnn.Net();k.opt.num_threads=4;k.load_param(D+n+'.param');k.load_model(D+n+'.bin');return k
def up(img,k,T=150,P=10,s=4):
    h,w=img.shape[:2];a=cv2.copyMakeBorder(img,P,P,P,P,cv2.BORDER_REFLECT_101);o=np.zeros((h*s,w*s,3),np.uint8)
    for y in range(0,h,T):
        for x in range(0,w,T):
            th,tw=min(T,h-y),min(T,w-x);t=a[y:y+th+2*P,x:x+tw+2*P]
            arr=np.ascontiguousarray(t[:,:,::-1].transpose(2,0,1).astype(np.float32)/255);m=ncnn.Mat(arr).clone()
            lo=cv2.resize(t,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC).astype(np.float32)
            for tr in range(6):
                e=k.create_extractor();e.input('data',m);ret,mo=e.extract('output');r=np.array(mo,copy=True).copy().transpose(1,2,0)[:,:,::-1]
                d=cv2.blur(np.abs(np.nan_to_num(np.clip(r,0,1),nan=5)*255-lo).mean(2),(40,40)).max()
                MX.append(int(d))
                if d<85: break
                BAD.append((x,y,round(float(d))))
            else: raise SystemExit(f'tile hỏng {x},{y} {d}')
            o[y*s:(y+th)*s,x*s:(x+tw)*s]=np.clip(r[P*s:(P+th)*s,P*s:(P+tw)*s]*255,0,255)
    return o
if __name__=='__main__':
    k=net();t=time.time()
    for a in sys.argv[1:]:
        i,o=a.split('=');im=cv2.imread(i);cv2.imwrite(o,up(im,k));print(o,im.shape,round(time.time()-t),'thử lại',BAD,'lệch lớn nhất',max(MX),flush=True)
