"""DÁNG NHÂN VẬT: các mức biến dạng cho từng người"""
def hai(d):
    """mục bắt đầu bằng '2:' áp cho cả hai bên (l- và r-)"""
    o = {}
    for k, v in d.items():
        if k.startswith('2:'): a, b = k[2:].split('/'); o[f'{a}/l-{b}'] = o[f'{a}/r-{b}'] = v
        else: o[k] = v
    return o
# dáng chắc khỏe, vai rộng; mặt đầy, mắt hẹp hiền, mày rậm
THAN = {'macrodetails/universal-male-young-averagemuscle-averageweight': .52, 'macrodetails/universal-male-young-averagemuscle-maxweight': .20, 'macrodetails/universal-male-young-maxmuscle-averageweight': .28, 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions': .45, 'torso/torso-scale-horiz-incr': .18, 'neck/neck-scale-horiz-incr': .45, 'neck/neck-scale-vert-decr': .15}
MAT = {'macrodetails/asian-male-young': 1., 'head/head-age-decr': .15, 'head/head-oval': .2, '2:cheek/cheek-bones-incr': .15, '2:eyes/eye-scale-incr': .16, '2:eyes/eye-height2-incr': .22, 'nose/nose-greek-incr': .1, 'mouth/mouth-angles-up': .35, 'mouth/mouth-upperlip-volume-decr': .55, 'mouth/mouth-lowerlip-volume-decr': .4, 'mouth/mouth-scale-vert-decr': .25, 'nan': 1}
KHA = hai(THAN | MAT)
