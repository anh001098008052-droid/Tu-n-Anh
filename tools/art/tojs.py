"""đóng gói ảnh → game/art/*.js"""
import base64,glob,os,sys
O='./work/up/out/';G='../../game/art/';os.makedirs(G,exist_ok=True)
u=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
c=[f for f in sorted(glob.glob(O+'*.webp')) if os.path.basename(f)[0]!='b' and os.path.basename(f) not in('m_slimeP.webp','m_chick.webp')]
open(G+'core.js','w').write('/* Ảnh nhân vật, quái, mặt đất, bục và chiêu (WebP) */\n'+''.join(f"artAdd('{os.path.basename(f)[:-5]}','{u(f)}');\n" for f in c))
print(sum(os.path.getsize(f) for f in glob.glob(G+'*'))//1024,'KB',{os.path.basename(f):os.path.getsize(f)//1024 for f in glob.glob(G+'*')})
