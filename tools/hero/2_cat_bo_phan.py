import numpy as np,cv2,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
SRC=np.asarray(Image.open('x4.png').convert('RGB'))
INK=(18,16,28)
def poly(shape,pts,off,aa=2):
    m=Image.new('L',(shape[1]*aa,shape[0]*aa),0);ImageDraw.Draw(m).polygon([((x-off[0])*aa,(y-off[1])*aa) for x,y in pts],fill=255);return np.asarray(m.resize((shape[1],shape[0]),1)).astype(np.float32)/255
def smooth(pts,n=8):
    """đường cong Catmull-Rom khép kín"""
    P=np.array(pts,float);N=len(P);o=[]
    for i in range(N):
        a,b,c,d=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return [tuple(p) for p in o]
def flood(im,pm,seeds,off,cut=95,rm=0,wt=196,safe=None):
    r,g,b=[im[...,i].astype(int) for i in range(3)];mx=im.max(2).astype(int);mn=im.min(2).astype(int)
    P=pm>.02;c=((b>140)&(b-r>25)&(g>135)&(g>r+4))|((g>b+8)&(g>r)&(g>50))|((mn>wt)&(b>=r-6))|((mn>min(150,wt-20))&(b>r+8)&(g>r+2)&(wt<250));c&=P
    if safe:c&=~(poly(im.shape,safe,off)>.5)
    edge=P&~nd.binary_erosion(P,iterations=3);bg=np.zeros(P.shape,bool)
    lab,n=nd.label(nd.binary_closing(c,iterations=1)&P);t=np.unique(lab[edge]);bg|=np.isin(lab,t[t>0])
    for _ in range(5):bg|=nd.binary_dilation(bg)&(mx>cut)&P
    if rm:
        q=(b>95)&(b-r>62)&(g<150)&P&~bg;lab,n=nd.label(q);t=np.unique(lab[edge|nd.binary_dilation(bg,iterations=2)&P]);k=np.isin(lab,t[t>0]);bg|=nd.binary_dilation(k,iterations=2)&P
    return bg
def part(name,pts,seeds=(),under=None,over=None,flip=0,sky=None,k=.5,sm=0,erode=1.2,cut=95,extra=None,rm=0,wt=196,safe=None,tx=0):
    if sm:pts=smooth(pts)
    P=np.array(pts);x0,y0=np.floor(P.min(0)).astype(int)-24;x1,y1=np.ceil(P.max(0)).astype(int)+24
    if extra:x0=min(x0,extra[0]);y0=min(y0,extra[1]);x1=max(x1,extra[2]);y1=max(y1,extra[3])
    x0=max(0,x0);y0=max(0,y0);off=(x0,y0);im=SRC[y0:y1,x0:x1].copy();m=poly(im.shape,pts,off)
    bg=flood(im,m,seeds,off,cut,rm,wt,safe)
    if sky:
        r,g,b=[im[...,i].astype(int) for i in range(3)];s=(b>170)&(b-r>38)&(g>r+22)&(g>140)
        for ex in sky:
            e=poly(im.shape,ex,off)>.5;s&=~e
        s=nd.binary_opening(s,iterations=2);s=nd.binary_dilation(s,iterations=2)&((im.max(2)>85));bg|=s
    solid=(m>.5)&~bg;lab,n=nd.label(solid);
    if n>1:
        sz=nd.sum(solid,lab,range(1,n+1));solid=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>max(400,sz.max()*.004)])
    solid=nd.binary_fill_holes(solid) if not sky else solid
    d=nd.distance_transform_edt(solid);a=np.clip((d-erode)/1.6,0,1)
    a=np.minimum(a,np.clip(cv2.GaussianBlur(solid.astype(np.float32),(0,0),1.6)*2-.75,0,1))
    rgb=im.astype(np.float32)
    if under:  # lớp vẽ bù nằm dưới
        U=Image.new('RGBA',(im.shape[1]*2,im.shape[0]*2),(0,0,0,0));D=ImageDraw.Draw(U);under(D,lambda q:[((x-x0)*2,(y-y0)*2) for x,y in q]);U=np.asarray(U.resize((im.shape[1],im.shape[0]),1)).astype(np.float32);ua=U[...,3]/255
        if tx:
            f=SRC[1960:2240,800:960].astype(np.float32);f=cv2.resize(f/f.mean((0,1)),(420,760));f=np.tile(np.vstack([f,f[::-1]]),(2,3,1));f=np.clip(f[:U.shape[0],:U.shape[1]],.72,1.5);e=np.clip(nd.distance_transform_edt(ua>.5)/70,0,1)[...,None]*.22+.86;U=U.copy();U[...,:3]=np.where(U[...,2:3]>45,U[...,:3]*f*e,U[...,:3])
        A=a+ua*(1-a);rgb=(rgb*a[...,None]+U[...,:3]*(ua*(1-a))[...,None])/np.maximum(A,1e-4)[...,None];a=A
    if over:
        U=Image.new('RGBA',(im.shape[1]*2,im.shape[0]*2),(0,0,0,0));D=ImageDraw.Draw(U);over(D,lambda q:[((x-x0)*2,(y-y0)*2) for x,y in q]);U=np.asarray(U.resize((im.shape[1],im.shape[0]),1)).astype(np.float32);ua=U[...,3]/255;ua=np.where(a>0.02,ua,ua)
        A=ua+a*(1-ua);rgb=(U[...,:3]*ua[...,None]+rgb*(a*(1-ua))[...,None])/np.maximum(A,1e-4)[...,None];a=A
    ins=a>.6;ix=nd.distance_transform_edt(~ins,return_distances=False,return_indices=True);rgb=rgb[ix[0],ix[1]]
    out=np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8);w,h=out.shape[1],out.shape[0]
    W,H_=int(round(w*k)),int(round(h*k));pm=out.astype(np.float32);al=pm[...,3:]/255;c=cv2.resize(np.dstack([pm[...,:3]*al,al]),(W,H_),interpolation=cv2.INTER_AREA);c2=cv2.resize(pm[...,:3],(W,H_),interpolation=cv2.INTER_AREA);aa=c[...,3:];o=np.where(aa>.02,c[...,:3]/np.maximum(aa,.02),c2);res=np.dstack([o,aa[...,0]*255]).clip(0,255).astype(np.uint8)
    if flip:res=res[:,::-1]
    Image.fromarray(res).save(f'parts/{name}.png');META[name]={'x':int(x0),'y':int(y0),'w':int(w),'h':int(h),'k':k,'flip':flip,'W':W,'H':H_}
META={}
import os;os.makedirs('parts',exist_ok=True)
NAVY=(38,40,74,255);NAVD=(26,27,52,255);BLUE=(34,70,186,255);BLUD=(20,40,120,255)
inkc=INK+(255,)
def curve(D,T,q,w,c=inkc):D.line(T(q),fill=c,width=w*2,joint='curve');[D.ellipse([x-w,y-w,x+w,y+w],fill=c) for x,y in (T(q)[0],T(q)[-1])]
# ---- đầu
gog=[(3000,520),(3130,505),(3300,520),(3310,640),(3000,650)]
def neck0(D,T):D.polygon(T([(2975,900),(3150,900),(3120,1090),(2975,1090)]),fill=(196,128,104,255));curve(D,T,[(2972,900),(2972,1090)],5);curve(D,T,[(3122,960),(3122,1090)],5)
part('h0',[(2730,350),(3400,350),(3400,830),(3262,838),(3222,850),(3207,880),(3180,915),(3152,943),(3128,952),(3108,958),(3098,972),(3060,988),(3010,1000),(2985,992),(2976,960),(2966,905),(2958,885),(2946,905),(2925,900),(2905,875),(2870,862),(2730,862)],seeds=[(2745,380),(3390,380),(2745,840),(3390,810),(2790,470),(3330,700)],under=neck0,sky=[gog,[(2990,740),(3240,740),(3240,810),(2990,810)]],k=.7,cut=88,rm=1,extra=[2730,340,3400,1100])
def neck1(D,T):D.polygon(T([(1128,560),(1255,560),(1250,740),(1130,740)]),fill=(196,128,104,255));curve(D,T,[(1126,560),(1126,740)],5);curve(D,T,[(1256,560),(1254,740)],5)
g1=[(1010,140),(1330,120),(1330,260),(1010,280)]
part('h1',[(850,50),(1450,50),(1450,520),(1336,560),(1322,572),(1300,560),(1272,548),(1262,600),(1240,622),(1180,622),(1130,612),(1118,560),(1080,574),(1060,560),(1000,540),(850,480)],seeds=[(870,80),(1430,100),(870,450),(1430,500)],under=neck1,sky=[g1,[(1060,380),(1300,360),(1300,460),(1060,460)]],k=.7,cut=88,rm=1,extra=[850,40,1450,750])
g2=[(5320,720),(5800,720),(5790,900),(5740,960),(5320,960)]
def neck2(D,T):D.polygon(T([(5400,1040),(5560,1120),(5540,1300),(5410,1300)]),fill=(186,118,96,255));curve(D,T,[(5404,1070),(5410,1300)],5);curve(D,T,[(5556,1160),(5540,1300)],5)
part('h2',[(5090,560),(5830,560),(5830,1010),(5730,1070),(5686,1050),(5682,1080),(5650,1132),(5628,1153),(5600,1158),(5566,1156),(5540,1152),(5490,1118),(5430,1092),(5404,1080),(5380,1078),(5330,1072),(5290,1082),(5090,1062)],seeds=[(5110,600),(5810,600),(5100,1000),(5815,980)],under=neck2,sky=[g2,[(5480,950),(5700,950),(5700,1040),(5480,1040)]],k=.7,cut=88,rm=1,extra=[5090,550,5830,1310])
# ---- khăn sau gáy
def sb(D,T):
    D.polygon(T([(2905,900),(2960,880),(3200,880),(3240,900),(3180,1010),(2960,1040),(2890,980)]),fill=BLUD);D.polygon(T([(2905,905),(2960,885),(2985,1010),(2930,1010)]),fill=(26,54,150,255))
part('scb',[(2880,905),(2930,880),(2958,880),(2975,930),(2985,1000),(3060,1000),(3130,955),(3195,900),(3212,862),(3250,862),(3275,890),(3292,925),(3240,965),(3080,1030),(2960,1030),(2890,980)],seeds=[(3288,885)],under=sb,safe=[(2870,850),(3400,850),(3400,1100),(2870,1100)])
# ---- thân
def tb(D,T):
    D.polygon(T([(2790,1130),(2795,1060),(2815,1000),(2850,945),(2905,900),(2975,985),(2990,1060),(2880,1130),(2830,1140)]),fill=BLUE)
    D.polygon(T([(2835,1000),(2900,960),(2960,1010),(2940,1060),(2870,1080)]),fill=(28,58,160,255));D.polygon(T([(2815,1040),(2870,1085),(2950,1100),(2850,1125)]),fill=BLUD)
    curve(D,T,[(2796,1100),(2800,1050),(2818,1000),(2852,945),(2905,898)],5);curve(D,T,[(2820,1030),(2880,1070),(2950,1085)],3);curve(D,T,[(2865,965),(2910,1000),(2970,1015)],3)
part('to',[(2905,900),(2925,935),(2945,968),(2968,992),(3010,1003),(3062,990),(3108,962),(3152,946),(3196,920),(3240,905),(3280,900),(3296,918),(3345,952),(3378,976),(3322,985),(3283,1020),(3250,1090),(3238,1180),(3258,1248),(3308,1318),(3348,1290),(3380,1235),(3398,1262),(3378,1330),(3352,1385),(3340,1440),(3352,1470),(3395,1570),(3352,1630),(3262,1645),(3275,1690),(3275,1722),(3300,1690),(3375,1705),(3432,1815),(3430,1852),(3385,1853),(3288,1843),(3225,1795),(3205,1800),(3206,1850),(3150,1908),(3142,1815),(2962,1815),(2925,1895),(2862,1942),(2850,1970),(2795,2008),(2720,2012),(2680,1950),(2676,1890),(2640,1900),(2555,1888),(2540,1850),(2495,1850),(2540,1760),(2640,1735),(2760,1685),(2800,1700),(2792,1650),(2812,1610),(2800,1560),(2820,1500),(2760,1512),(2715,1545),(2692,1625),(2662,1560),(2690,1450),(2770,1350),(2795,1290),(2782,1240),(2788,1150),(2795,1078),(2835,1070),(2870,1040),(2912,1030),(2918,960)],
 seeds=[(3390,1300),(3388,1500),(3300,1660),(2730,1560),(2800,1520),(2675,1700),(2520,1770),(3420,1760),(2545,1870),(2700,1440)],under=tb,safe=[(2880,860),(3420,860),(3420,992),(3322,992),(3240,1100),(2880,1100)])
# ---- dải đai trước
part('sa',[(2960,1762),(3146,1756),(3150,2010),(3156,2372),(2824,2672),(2836,2520),(2862,2220),(2884,2020),(2920,1870)],seeds=[(2835,2560),(3000,2540),(3153,2300)],erode=.6)
# ---- hai vạt áo
def tl(D,T):D.polygon(T([(2560,1880),(2700,1830),(2830,1790),(2840,1900),(2700,1965),(2580,1995)]),fill=NAVY);curve(D,T,[(2560,1992),(2700,1962),(2840,1898)],4)
part('tl',[(2055,2190),(2060,2150),(2140,2020),(2280,1900),(2420,1878),(2560,1868),(2680,1862),(2690,1955),(2620,1985),(2540,2008),(2420,2030),(2260,2068),(2160,2112)],seeds=[(2110,2030),(2150,2125),(2300,1890)],under=tl,wt=300)
def tr(D,T):D.polygon(T([(3140,1760),(3260,1760),(3400,1850),(3380,1930),(3240,1905),(3170,1810)]),fill=NAVY)
part('tr',[(3172,1806),(3200,1870),(3240,1910),(3380,1948),(3480,1938),(3560,1960),(3640,2030),(3690,2110),(3706,2175),(3716,2110),(3710,2020),(3640,1930),(3530,1870),(3432,1850),(3420,1866),(3290,1858),(3222,1812)],seeds=[(3700,1960)],under=tr,wt=300)
# ---- tay gần
def ua(D,T):D.polygon(T([(870,714),(915,712),(950,740),(958,800),(946,880),(915,930),(860,900)]),fill=(244,196,160,255));D.ellipse(T([(630,1115)])[0]+T([(785,1262)])[0],fill=(222,160,128,255))
def uo(D,T):curve(D,T,[(872,712),(915,711),(948,738),(957,800),(945,880),(916,932),(908,975)],5)
part('uN',[(690,1010),(735,935),(768,898),(770,850),(782,795),(805,752),(845,712),(880,704),(925,702),(940,740),(938,800),(930,870),(912,925),(905,985),(850,1080),(800,1130),(778,1150),(800,1195),(775,1235),(700,1240),(640,1250),(600,1200),(610,1150),(680,1050)],seeds=[(720,870),(860,1110),(630,1100),(795,1160)],under=ua,over=uo,rm=1)
def fe(D,T):D.ellipse(T([(2375,1190)])[0]+T([(2570,1385)])[0],fill=(232,172,138,255))
part('fN',[(2355,1340),(2370,1230),(2380,1150),(2425,1140),(2450,1100),(2500,1080),(2570,1030),(2620,985),(2652,982),(2690,1040),(2700,1100),(2650,1140),(2620,1200),(2608,1245),(2578,1290),(2560,1330),(2520,1376),(2440,1390),(2380,1375)],seeds=[(2360,1200),(2480,1070),(2365,1370)],under=fe,rm=1)
part('hNh',[(2640,985),(2680,950),(2720,905),(2790,862),(2850,875),(2890,905),(2912,940),(2912,1030),(2880,1050),(2850,1052),(2820,1068),(2760,1080),(2700,1105),(2660,1090),(2630,1040)],seeds=[(2745,870)],erode=.6,rm=1)
hand=[(1610,1650),(1740,1640),(1755,1700),(1752,1830),(1700,1900),(1640,1935),(1590,1965),(1570,1950),(1590,1912),(1555,1900),(1560,1870),(1610,1860),(1590,1840),(1570,1872),(1535,1860),(1545,1790),(1550,1740),(1580,1690)]
part('hR',hand,seeds=[(1555,1700),(1600,1880),(1745,1870),(1545,1780)],erode=.6)
part('hNr',hand,seeds=[(1555,1700),(1600,1880),(1745,1870),(1545,1780)],erode=.6,flip=1)
# ---- tay xa
def ufo(D,T):curve(D,T,[(1450,975),(1452,900),(1450,800),(1456,730),(1480,708),(1520,706)],5)
part('uF',[(1450,705),(1530,695),(1580,730),(1612,820),(1615,900),(1640,980),(1645,1080),(1670,1160),(1688,1215),(1640,1240),(1560,1290),(1498,1290),(1500,1220),(1490,1150),(1455,1040),(1447,970),(1455,900),(1448,800)],seeds=[(1600,740),(1470,1120),(1660,1100)],over=ufo)
part('fF',[(1488,1300),(1500,1250),(1560,1220),(1640,1205),(1675,1215),(1688,1180),(1715,1175),(1740,1230),(1768,1300),(1768,1370),(1755,1450),(1752,1520),(1772,1600),(1770,1650),(1758,1705),(1720,1690),(1640,1670),(1590,1655),(1570,1610),(1585,1550),(1560,1480),(1510,1430),(1485,1360)],seeds=[(1760,1200),(1765,1480),(1565,1540),(1490,1420),(1580,1650)])
# ---- chân
def ln(D,T):
    D.polygon(T([(755,1900)]+[(783, 1660), (787, 1622), (800, 1585), (821, 1553), (848, 1526), (880, 1505), (917, 1492), (955, 1488), (993, 1492), (1030, 1505), (1062, 1526), (1089, 1553), (1110, 1585), (1123, 1622), (1127, 1660)]+[(1130,1900),(1050,2140),(900,2150),(740,2150)]),fill=(40,42,78,255));D.polygon(T([(1060,1540),(1125,1660),(1130,1900),(1050,2140),(960,2150),(1040,1800)]),fill=(30,31,60,255))
    curve(D,T,[(740,2100),(752,1950),(782,1760),(784,1660),(812,1565)],5);curve(D,T,[(1046,2150),(1128,1900),(1130,1760)],5)
part('lN',[(740,1990),(800,1930),(880,1800),(905,1780),(935,1720),(1000,1700),(1120,1722),(1146,1730),(1130,1850),(1100,2000),(1050,2120),(1010,2230),(1000,2350),(920,2440),(905,2600),(880,2660),(815,2705),(805,2790),(765,2900),(735,2915),(690,3040),(690,3110),(665,3140),(665,3400),(600,3440),(560,3440),(530,3480),(420,3500),(290,3475),(290,3400),(310,3340),(420,3240),(430,3150),(465,3110),(450,3060),(500,2990),(510,2880),(490,2860),(510,2780),(520,2690),(560,2640),(530,2540),(560,2460),(650,2370),(655,2290),(700,2180),(705,2080)],seeds=[(1040,2230),(960,2440),(870,2740),(760,3000),(640,3470),(310,3300),(440,3000),(500,2600),(600,2380),(395,3230)],under=ln,flip=1,wt=165,extra=(740,1470,1160,2300),tx=1)
def lf(D,T):
    D.polygon(T([(1108,1900)]+[(1118, 1660), (1122, 1622), (1135, 1585), (1156, 1553), (1183, 1526), (1215, 1505), (1252, 1492), (1290, 1488), (1328, 1492), (1365, 1505), (1397, 1526), (1424, 1553), (1445, 1585), (1458, 1622), (1462, 1660)]+[(1468,1780),(1450,2000),(1400,2250),(1150,2250),(1120,2150)]),fill=(38,40,74,255));D.polygon(T([(1380,1520),(1462,1660),(1468,1780),(1450,2000),(1400,2250),(1330,2250),(1370,1900)]),fill=(29,30,58,255))
    curve(D,T,[(1136,2240),(1112,2050),(1108,1900)],5);curve(D,T,[(1396,2260),(1448,2000),(1468,1760),(1460,1650),(1430,1560)],5)
part('lF',[(1128,2236),(1346,2042),(1364,1990),(1392,2010),(1418,2040),(1420,2150),(1396,2220),(1375,2370),(1396,2570),(1330,2650),(1322,2690),(1340,2720),(1325,2870),(1290,2890),(1280,2970),(1290,3060),(1270,3080),(1340,3180),(1470,3250),(1512,3330),(1500,3390),(1380,3420),(1250,3410),(1200,3350),(1140,3370),(1040,3345),(1030,3230),(1060,3100),(1068,3010),(1095,2960),(1090,2840),(1065,2820),(1070,2680),(1095,2640),(1060,2540),(1065,2470),(1130,2360),(1105,2270)],seeds=[(1070,2350),(1395,2420),(1350,2800),(1050,2900),(1040,3050),(1420,3190),(1320,3000)],under=lf,wt=165,extra=(1090,1470,1490,2300),tx=1)
# ---- hai dải khăn bay: nắn thẳng theo đường giữa
def strip(name,C,W,L=620,H=150):
    P=np.array([(3920+x*4/2.3,520+y*4/2.3) for x,y in C]);W=np.array(W)*4/2.3*1.12+10
    # nội suy mượt
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];from scipy.interpolate import CubicSpline
    s=np.linspace(0,d[-1],L);X,Y=CubicSpline(d,P[:,0])(s),CubicSpline(d,P[:,1])(s);w=np.interp(s,d,W);tx,ty=np.gradient(X),np.gradient(Y);n=np.hypot(tx,ty);nx,ny=ty/n,-tx/n;v=np.linspace(-1,1,H)[:,None];hw=np.max(W)
    mx=(X[None]+nx[None]*v*hw).astype(np.float32);my=(Y[None]+ny[None]*v*hw).astype(np.float32);im=cv2.remap(SRC,mx,my,cv2.INTER_AREA)
    r,g,b=[im[...,i].astype(int) for i in range(3)];inside=np.abs(v)*hw<=w[None]*1.12
    ps=(im.max(2)>200)&(r>95)&~((r>g+12)&(g>b+20))|(~inside)|((g>100)&(b>150)&(r>60))|((g>b)&(b>r));lab,k=nd.label(ps);bg=np.zeros(ps.shape,bool)
    for q in set(lab[0])|set(lab[-1]):
        if q:bg|=lab==q
    sol=nd.binary_opening(~bg,iterations=2);lab,k=nd.label(sol);sz=nd.sum(sol,lab,range(1,k+1));sol=nd.binary_fill_holes(lab==1+int(np.argmax(sz)))
    a=np.clip(cv2.GaussianBlur(sol.astype(np.float32),(0,0),1.1)*2-.8,0,1);ix=nd.distance_transform_edt(a<.6,return_distances=False,return_indices=True);im=im[ix[0],ix[1]];Image.fromarray(np.dstack([im,(a*255).astype(np.uint8)])).save(f'parts/{name}.png');META[name]={'W':L,'H':H,'hw':float(hw),'len':float(d[-1])}
strip('st0',[(690,400),(600,365),(530,310),(480,262),(420,215),(340,185),(250,190),(175,235),(110,315),(42,410)],[34,40,50,58,64,68,68,62,42,8])
strip('st1',[(690,410),(600,398),(510,402),(430,430),(360,445),(270,450),(195,490),(130,555),(90,620),(58,695)],[28,34,52,66,78,64,52,40,30,8])


# ---- hông: dán vải quần thật vào khuôn
x0,y0,x1,y1=2790,1660,3290,2210;pt=[(2838,1690),(3240,1690),(3262,1800),(3262,1960),(3225,2080),(3140,2160),(3050,2185),(2960,2160),(2872,2080),(2822,1960),(2820,1800)]
tx=np.asarray(Image.fromarray(SRC[1960:2240,800:960]).resize((x1-x0,y1-y0),1));m=poly(tx.shape,smooth(pt,8),(x0,y0));ig=nd.distance_transform_edt(m>.5);sh=np.clip(ig/60,.0,1)[...,None]*.25+.75;C1=tx*sh;C1=np.where((ig<9)[...,None],np.array(INK),C1)
W,H=(x1-x0)//2,(y1-y0)//2;Image.fromarray(np.dstack([C1,m*255]).astype(np.uint8)).resize((W,H),1).save('parts/pe.png');META['pe']={'x':x0,'y':y0,'w':x1-x0,'h':y1-y0,'k':.5,'flip':0,'W':W,'H':H}
# ---- mí mắt: vẽ đè, cùng hệ tọa độ với đầu
def lid(name,box,eyes,k=.7):
    x0,y0,x1,y1=box;U=Image.new('RGBA',((x1-x0)*2,(y1-y0)*2),(0,0,0,0));D=ImageDraw.Draw(U);T=lambda q:[((x-x0)*2,(y-y0)*2) for x,y in q]
    for sk,skin,lash,w in eyes:D.polygon(T(smooth(sk,6)),fill=skin+(255,));D.line(T([tuple(p) for p in cr(lash)]),fill=(22,16,26,255),width=w*2,joint='curve')
    W,H=int((x1-x0)*k),int((y1-y0)*k);U.resize((W,H),1).save(f'parts/{name}.png');META[name]={'x':x0,'y':y0,'w':x1-x0,'h':y1-y0,'k':k,'flip':0,'W':W,'H':H}
def cr(P):
    P=np.array(P,float);from scipy.interpolate import CubicSpline
    t=np.arange(len(P));u=np.linspace(0,len(P)-1,24);return np.c_[CubicSpline(t,P[:,0])(u),CubicSpline(t,P[:,1])(u)]
sk=tuple(int(v) for v in np.median(SRC[806:816,3040:3085].reshape(-1,3),0));sd=tuple(int(v*.93) for v in sk);print('da',sk)
N0=[(3034,772),(3060,762),(3096,768),(3108,784),(3098,800),(3070,806),(3044,798)];F0=[(3190,768),(3208,760),(3226,764),(3230,780),(3222,796),(3204,798),(3190,790)]
lid('e0c',(3010,740,3250,830),[(N0,sd,[(3030,780),(3050,797),(3078,802),(3106,792)],7),(F0,sd,[(3188,788),(3206,797),(3228,786)],6)])
lid('e0h',(3010,740,3250,830),[([(3034,770),(3060,760),(3096,766),(3108,782),(3080,782),(3050,783)],sd,[(3028,782),(3050,780),(3080,782),(3108,789)],7),([(3190,766),(3208,758),(3226,762),(3230,778),(3208,778)],sd,[(3186,780),(3206,778),(3230,778)],6)])
E1=[(1082,414),(1106,402),(1136,402),(1146,416),(1136,434),(1106,440),(1086,430)];E2=[(1216,396),(1236,384),(1268,380),(1276,394),(1262,414),(1236,420),(1220,410)]
lid('e1c',(1060,370,1300,460),[(E1,sd,[(1078,420),(1100,434),(1124,434),(1146,424)],7),(E2,sd,[(1214,404),(1236,415),(1258,410),(1278,394)],6)])
# ---- xếp tấm hình
ns=[n for n in META];im={n:Image.open(f'parts/{n}.png').convert('RGBA') for n in ns}
for n in ns:
    if n[:2]!='st' and n[0]!='e':
        b=im[n].getchannel('A').getbbox();m=META[n];w0,h0=m['W'],m['H'];sx,sy=m['w']/w0,m['h']/h0;b=(max(0,b[0]-2),max(0,b[1]-2),min(w0,b[2]+2),min(h0,b[3]+2));im[n]=im[n].crop(b)
        X0=m['x']+(b[0]*sx if not m['flip'] else m['w']-b[2]*sx);m['mx']=2*m['x']+m['w'];m['x']=X0;m['y']+=b[1]*sy;m['w']=(b[2]-b[0])*sx;m['h']=(b[3]-b[1])*sy;m['W'],m['H']=im[n].size
WA=2048;o=sorted(ns,key=lambda n:-im[n].height);sh=[];PAD=6;pos={}
sky=[0]*WA
for n in o:
    w,h=im[n].width+PAD,im[n].height+PAD;best=None
    for x in range(0,WA-w,4):
        y=max(sky[x:x+w])
        if best is None or y<best[0]:best=(y,x)
    y,x=best;pos[n]=(x+PAD//2,y+PAD//2);sky[x:x+w]=[y+h]*w
HA=(max(sky)+7)//8*8;A=np.zeros((HA,WA,4),np.uint8)
for n in ns:
    x,y=pos[n];a=np.asarray(im[n]);A[y:y+a.shape[0],x:x+a.shape[1]]=a
# loang màu ra ngoài để lọc ảnh nhỏ không ra viền đen/trắng
al=A[...,3]>40;ix=nd.distance_transform_edt(~al,return_distances=False,return_indices=True);A[...,:3]=np.where(al[...,None],A[...,:3],A[ix[0],ix[1],:3])
Image.fromarray(A).save('atlas.png');Image.fromarray(A).save('atlas.webp',quality=90,alpha_quality=95,method=6,exact=True);print(WA,HA,os.path.getsize('atlas.webp'))
J={n:[round(m.get('x',0),1),round(m.get('y',0),1),round(m.get('w',0),1),round(m.get('h',0),1),*pos[n],m['W'],m['H'],m.get('flip',0),m.get('mx',0),round(m.get('hw',0),1),round(m.get('len',0))] for n,m in META.items()}
import base64;open('../../game/art/hero3.js','w').write("/* Nhân Tộc cấp 1: tách từ tranh thiết kế của chủ game, phóng nét 4 lần. [x, y, rộng, cao trong tranh; x, y, rộng, cao trong tấm; lật, trục lật, nửa bề rộng khăn, độ dài khăn] */\nconst H3M = { W: %d, H: %d, p: %s };\nartAdd('h3', 'data:image/webp;base64,%s');\n"%(WA,HA,json.dumps(J,separators=(',',':')),base64.b64encode(open('atlas.webp','rb').read()).decode()))
B=Image.new('RGB',(WA,HA),(255,60,200));I=Image.fromarray(A);B.paste(I,(0,0),I);B.save('sheet.jpg',quality=92)
