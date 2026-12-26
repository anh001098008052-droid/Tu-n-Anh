import re,json,sys
s=open(sys.argv[1]).read(); O={}
sua=lambda x:json.loads(re.sub(r'(?<![\d\w])(-?)\.(\d)',r'\g<1>0.\2',re.sub(r'([A-Za-z]\w*):',r'"\1":',x)))
for m in re.finditer(r'(\w+):\{duration:([\d.]+),loop:(!0|!1),(?:travel:(\[[^\]]*\]),)?frames:(\d+),bones:(\[[^\]]*\]),rot:`([^`]*)`,hips:`([^`]*)`,dir:(\{.*?\]\}),bias:(\{.*?\]\})',s):
    k,d,l,t,f,b,r,h,di,bi=m.groups(); O[k]=dict(d=float(d),loop=l=='!0',travel=sua(t) if t else None,n=int(f),bones=json.loads(b.replace('`','"')),rot=r,hips=h,dir=sua(di),bias=sua(bi))
print(len(O),{k:(v['d'],v['n']) for k,v in O.items()}); json.dump(O,open(sys.argv[2],'w'))
