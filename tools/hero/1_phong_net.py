import zipfile,pickle,numpy as np,onnx,onnxruntime as ort,sys,time
from onnx import helper as H,numpy_helper as N,TensorProto as T
from PIL import Image
z=zipfile.ZipFile('a6b.pth');root=z.namelist()[0].split('/')[0]
class St:pass
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if n=='_rebuild_tensor_v2':return lambda st,off,size,stride,*a:np.frombuffer(st,dtype=np.float32)[off:off+int(np.prod(size))].reshape(size).copy()
        if n=='OrderedDict':
            from collections import OrderedDict;return OrderedDict
        if n=='FloatStorage':return 'f'
        raise Exception((m,n))
    def persistent_load(s,p):return z.read(f'{root}/data/{p[2]}')
d=U(z.open(f'{root}/data.pkl')).load();d=d.get('params_ema',d)
nodes=[];ini=[];c=[0]
def new():c[0]+=1;return f't{c[0]}'
def conv(x,k):
    for s in('weight','bias'):ini.append(N.from_array(d[f'{k}.{s}'],f'{k}.{s}'))
    o=new();nodes.append(H.make_node('Conv',[x,k+'.weight',k+'.bias'],[o],kernel_shape=[3,3],pads=[1]*4));return o
def lr(x):o=new();nodes.append(H.make_node('LeakyRelu',[x],[o],alpha=.2));return o
def cat(*a):o=new();nodes.append(H.make_node('Concat',list(a),[o],axis=1));return o
ini.append(N.from_array(np.float32(.2),'k2'));ini.append(N.from_array(np.float32([1,1,2,2]),'sc'))
def add(a,b,k=0):
    if k:o=new();nodes.append(H.make_node('Mul',[b,'k2'],[o]));b=o
    o=new();nodes.append(H.make_node('Add',[a,b],[o]));return o
f=conv('x','conv_first');h=f
for i in range(6):
    r=h
    for j in(1,2,3):
        k=f'body.{i}.rdb{j}.conv';a=[h]
        for n in range(1,5):a.append(lr(conv(cat(*a) if len(a)>1 else a[0],k+str(n))))
        h=add(h,conv(cat(*a),k+'5'),1)
    h=add(r,h,1)
f=add(f,conv(h,'conv_body'))
for k in('conv_up1','conv_up2'):
    o=new();nodes.append(H.make_node('Resize',[f,'','sc'],[o],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric'));f=lr(conv(o,k))
f=conv(lr(conv(f,'conv_hr')),'conv_last');nodes[-1].output[0]='y'
g=H.make_graph(nodes,'g',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],ini)
m=H.make_model(g,opset_imports=[H.make_opsetid('',17)]);m.ir_version=9
s=ort.InferenceSession(m.SerializeToString(),providers=['CPUExecutionProvider'])
im=np.asarray(Image.open('thiet-ke-goc.png').convert('RGB'),np.float32)/255;h0,w0=im.shape[:2];out=np.zeros((h0*4,w0*4,3),np.uint8);S=192;P=12;t=time.time()
for y in range(0,h0,S):
    for x in range(0,w0,S):
        a,b,c1,e=max(0,y-P),min(h0,y+S+P),max(0,x-P),min(w0,x+S+P);r=s.run(None,{'x':im[a:b,c1:e].transpose(2,0,1)[None]})[0][0].transpose(1,2,0)
        y1,x1=min(h0,y+S),min(w0,x+S);out[y*4:y1*4,x*4:x1*4]=(r[(y-a)*4:(y1-a)*4,(x-c1)*4:(x1-c1)*4].clip(0,1)*255+.5).astype(np.uint8)
    print(y,round(time.time()-t),flush=True)
Image.fromarray(out).save('x4.png')
