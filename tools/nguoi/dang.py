"""DÁNG NHÂN VẬT: các mức biến dạng cho từng người"""
def hai(d):
    """mục bắt đầu bằng '2:' áp cho cả hai bên (l- và r-)"""
    o = {}
    for k, v in d.items():
        if k.startswith('2:'): a, b = k[2:].split('/'); o[f'{a}/l-{b}'] = o[f'{a}/r-{b}'] = v
        else: o[k] = v
    return o
THAN = {'macrodetails/universal-male-young-averagemuscle-averageweight': .3, 'macrodetails/universal-male-young-maxmuscle-averageweight': .4, 'macrodetails/universal-male-young-averagemuscle-minweight': .3, 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions': .9, 'torso/torso-vshape-incr': .25, 'neck/neck-scale-horiz-incr': .1}
MAT = {'macrodetails/asian-male-young': .74, 'macrodetails/asian-female-young': .02, 'macrodetails/caucasian-male-young': .24, 'head/head-age-decr': .35, 'head/head-oval': .45, 'head/head-fat-decr': .30, 'head/head-invertedtriangular': .15, 'head/head-scale-horiz-decr': .12, 'chin/chin-jaw-drop-decr': .25, 'chin/chin-width-decr': .38, 'chin/chin-prominent-incr': .20, 'chin/chin-bones-decr': .05, 'chin/chin-height-incr': .12, '2:cheek/cheek-bones-incr': .15, '2:cheek/cheek-volume-decr': .30, '2:eyes/eye-scale-incr': .48, '2:eyes/eye-height2-incr': .38, '2:eyes/eye-height1-incr': .30, '2:eyes/eye-height3-incr': .25, '2:eyes/eye-corner2-up': .50, '2:eyes/eye-corner1-down': .15, '2:eyes/eye-epicanthus-out': .35, '2:eyes/eye-bag-decr': .5, '2:eyes/eye-push1-out': .1, 'nose/nose-width1-decr': .40, 'nose/nose-width2-decr': .60, 'nose/nose-width3-decr': .60, 'nose/nose-flaring-decr': .55, 'nose/nose-scale-horiz-decr': .10, 'nose/nose-greek-incr': .20, 'nose/nose-point-width-decr': .55, 'nose/nose-base-up': .20, 'nose/nose-volume-decr': .15, 'nose/nose-hump-decr': .3, 'mouth/mouth-scale-horiz-decr': .10, 'mouth/mouth-scale-vert-decr': .25, 'mouth/mouth-angles-up': .30, 'mouth/mouth-upperlip-volume-decr': .25, 'mouth/mouth-lowerlip-volume-decr': .25, 'eyebrows/eyebrows-trans-down': .30, 'eyebrows/eyebrows-angle-up': .30, 'eyebrows/eyebrows-trans-backward': .15, 'forehead/forehead-nubian-decr': .1}
KHA = hai(THAN | MAT)
