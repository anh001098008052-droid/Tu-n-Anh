"""DÁNG NHÂN VẬT: các mức biến dạng cho từng người"""
def hai(d):
    """mục bắt đầu bằng '2:' áp cho cả hai bên (l- và r-)"""
    o = {}
    for k, v in d.items():
        if k.startswith('2:'): a, b = k[2:].split('/'); o[f'{a}/l-{b}'] = o[f'{a}/r-{b}'] = v
        else: o[k] = v
    return o
THAN = {'macrodetails/universal-male-young-averagemuscle-averageweight': .3, 'macrodetails/universal-male-young-maxmuscle-averageweight': .4, 'macrodetails/universal-male-young-averagemuscle-minweight': .3, 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions': .9, 'torso/torso-vshape-incr': .25, 'neck/neck-scale-horiz-incr': .1}
MAT = {'macrodetails/asian-male-young': .55, 'macrodetails/caucasian-male-young': .45, 'chin/chin-jaw-drop-decr': .2, 'chin/chin-width-decr': .35, 'chin/chin-height-incr': .1, 'chin/chin-prominent-incr': .25, 'head/head-oval': .35, 'head/head-fat-decr': .45, '2:cheek/cheek-bones-incr': .2, '2:cheek/cheek-volume-decr': .3, '2:eyes/eye-scale-incr': .35, '2:eyes/eye-height2-incr': .25, '2:eyes/eye-height1-incr': .15, '2:eyes/eye-corner2-up': .35, '2:eyes/eye-epicanthus-out': .3, 'nose/nose-width1-decr': .3, 'nose/nose-width2-decr': .45, 'nose/nose-width3-decr': .4, 'nose/nose-flaring-decr': .4, 'nose/nose-scale-depth-incr': .15, 'nose/nose-greek-incr': .15, 'nose/nose-point-width-decr': .4, 'nose/nose-base-up': .1, 'mouth/mouth-scale-horiz-decr': .15, 'mouth/mouth-scale-vert-decr': .2, 'mouth/mouth-upperlip-volume-decr': .15, 'eyebrows/eyebrows-trans-down': .3, 'forehead/forehead-scale-vert-decr': .1}
KHA = hai(THAN | MAT)
