import cv2,sys,glob
U=glob.glob('./anh-mau/')[0]
a=cv2.imread(U+'e88d9499-image.png');b=cv2.imread(U+'3cb5a49e-image.png')
P={'m1':a[0:469,0:835],'m2':a[0:469,837:1672],'m3':a[472:941,0:835],'m4':a[472:941,837:1672],
'n1':b[0:372,0:676],'n2':b[0:372,679:1355],'n3':b[375:746,0:676],'n4':b[375:746,679:1355],'n5':b[750:1161,0:676],'n6':b[750:1161,679:1355]}
for k,v in P.items(): cv2.imwrite(f'src/{k}.png',v);print(k,v.shape)
def seg(im,net):
    import numpy as np
    h,w=im.shape[:2];s=1024/max(h,w);r=cv2.resize(im,(round(w*s),round(h*s)));q=np.zeros((1024,1024,3),np.uint8);q[:r.shape[0],:r.shape[1]]=r
    x=(q[:,:,::-1].astype(np.float32)/255-(0.5 if net[1]=='g' else np.array([.485,.456,.406],np.float32))).transpose(2,0,1)[None].astype(np.float32)
    o=net[0].run(None,{net[0].get_inputs()[0].name:x})[0][0,0];o=(o-o.min())/(o.max()-o.min()+1e-6)
    return cv2.resize(o[:r.shape[0],:r.shape[1]],(w,h))
if __name__=='__main__':
    import onnxruntime as ort,numpy as np
    N={'a':(ort.InferenceSession('isa.onnx'),'a'),'g':(ort.InferenceSession('isg.onnx'),'g')}
    # vùng cắt từng con: cảnh, x0,y0,x1,y1
    C={'bunny':('m1',75,230,195,335),'chick':('m1',232,285,300,340),'bunny2':('m1',590,260,715,350),'elder':('m2',52,192,165,340),'slimeP':('m2',160,278,280,350),'ninja':('m2',625,218,752,360),
    'slimeR':('m3',60,262,195,345),'slimeG':('m3',218,196,280,250),'snail':('m4',88,248,200,345),'snail2':('m4',570,245,672,345),
    'jelly':('n2',130,100,210,205),'puffer':('n2',122,190,215,270),'horse':('n2',575,130,640,220),'crabR':('n2',520,205,618,278),
    'wolf':('n3',65,212,200,285),'icecub':('n3',535,105,605,170),'slimeI':('n3',522,215,608,285),'bat':('n4',420,108,670,220),'bat2':('n4',145,165,245,225),
    'shroomP':('n5',85,172,200,270),'fairy':('n5',475,150,560,215),'slimeL':('n5',517,205,610,280),
    'walker':('n6',15,215,130,315),'droneW':('n6',415,125,510,195),'spider':('n6',530,172,676,268)}
    rows=[];cell=170
    for k,(p,x0,y0,x1,y1) in C.items():
        im=P[p][max(0,y0-6):y1+6,max(0,x0-6):x1+6];cv2.imwrite(f'src/c_{k}.png',im);t=[]
        for n in 'ag':
            m=seg(im,N[n]);cv2.imwrite(f'src/c_{k}_{n}.png',(m*255).astype(np.uint8));bg=np.full(im.shape,(200,60,200),np.float32);t.append((im*m[...,None]+bg*(1-m[...,None])).astype(np.uint8))
        r=np.zeros((cell,cell*2,3),np.uint8)
        for i,q in enumerate(t):
            s=min(cell/q.shape[0],cell/q.shape[1]);q=cv2.resize(q,None,fx=s,fy=s);r[:q.shape[0],i*cell:i*cell+q.shape[1]]=q
        cv2.putText(r,k,(3,165),0,.45,(255,255,255),1);rows.append(r)
    while len(rows)%5: rows.append(np.zeros_like(rows[0]))
    cv2.imwrite('cr.png',np.vstack([np.hstack(rows[i:i+5]) for i in range(0,len(rows),5)]))
