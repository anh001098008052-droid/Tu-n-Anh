import json,struct,sys,numpy as np
import os; f=os.environ['KK_GLB'] # đường dẫn Knight.glb của KayKit Adventurers 1.0 (CC0)
b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); BIN=b[28+n:]
CT={5126:('f4',4),5123:('u2',2),5121:('u1',1),5125:('u4',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t,s=CT[a['componentType']];c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(BIN,'<'+t,a['count']*c,o).reshape(-1,c)
if __name__=='__main__':
    for i,x in enumerate(J['nodes']): print(i,x.get('name'),x.get('children'),[round(v,3) for v in x.get('translation',[])],[round(v,3) for v in x.get('rotation',[])])
    for a in J['animations']: 
        t=max(float(acc(s['input'])[-1,0]) for s in a['samplers']); print(a['name'],round(t,2),len(a['channels']),end=' | ')
