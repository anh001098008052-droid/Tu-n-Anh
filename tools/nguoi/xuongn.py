"""XƯƠNG NGƯỜI: tên khớp dùng trong game, vị trí, khung nghỉ, và phép đổi trọng số từ khuôn MakeHuman"""
import numpy as np, sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "rong"))
NG = ['cai', 'tro', 'giua', 'apUt', 'ut']
def khung(y, x):
    """ma trận cột (x, y, z): y là trục chính, x gần trục cho trước"""
    y = y / np.linalg.norm(y); x = x - y * (x @ y); x /= np.linalg.norm(x); return np.stack([x, y, np.cross(x, y)], 1)
def dung(T, V):
    """trả thứ tự xương, vị trí, khung (ma trận xoay ở dáng gốc), cha"""
    G = T.goc; X = {}; dat = lambda t, p, c, R=np.eye(3): X.__setitem__(t, (np.array(p, float), c, R))
    hy = G('upperleg01.L')[1] + .012; dat('hong', (0, hy, -.004), None); dat('nguc', (0, 1.075, -.008), 'hong'); dat('co', (0, 1.522, .004), 'nguc'); dat('dau', (0, 1.622, .030), 'co'); dat('ham', G('jaw'), 'dau')
    for s, t in ((1, 'T'), (-1, 'P')):
        m = np.array([s, 1, 1]); g = lambda n, d='head': G(n + '.L', d) * m; A, B, C = g('upperarm01'), g('lowerarm01'), g('wrist'); u, f = B - A, C - B; tr = -np.cross(u, f); tr *= 1 if tr[0] * 1 > 0 else -1
        dat('don' + t, g('clavicle'), 'nguc'); dat('mat' + t, g('eye'), 'dau'); dat('vai' + t, A, 'nguc', khung(-u, tr)); dat('tay' + t, B, 'vai' + t, khung(-f, tr))
        M3 = g('finger3-1'); I, U = g('finger2-1'), g('finger5-1'); h = M3 - C; bk = khung(-h, np.cross(-h, I - U)); bk = np.stack([np.cross(bk[:, 1], (lambda z: z / np.linalg.norm(z))((I - U) - bk[:, 1] * ((I - U) @ bk[:, 1]))), bk[:, 1], (lambda z: z / np.linalg.norm(z))((I - U) - bk[:, 1] * ((I - U) @ bk[:, 1]))], 1)
        R1, R2 = X['tay' + t][2], bk; Q = R1.T @ R2; an = np.arctan2(Q[0, 2] - Q[2, 0], Q[0, 0] + Q[2, 2]); c, e = np.cos(an / 2), np.sin(an / 2); dat('xoay' + t, B + f * .55, 'tay' + t, R1 @ np.array([[c, 0, e], [0, 1, 0], [-e, 0, c]])); dat('ban' + t, C, 'tay' + t, bk); X['goc' + t] = np.degrees(an)
        for i, n in enumerate(NG):
            P = [g(f'finger{i+1}-{j}') for j in (1, 2, 3)] + [g(f'finger{i+1}-3', 'tail')]
            for j in range(3):
                d = P[j + 1] - P[j]; ngang = bk[:, 2] if i else np.cross(bk[:, 2] * .55 + bk[:, 0] * -.8 * 1, -d) ; dat(f'{n}{j}{t}', P[j], f'{n}{j-1}{t}' if j else 'ban' + t, khung(-d, np.cross(-d, bk[:, 2])) if i else khung(-d, np.cross(-d, bk[:, 0] * 1.) if False else bk[:, 2] * -1 + bk[:, 0] * .4))
        H, K, F, N = g('upperleg01'), g('lowerleg01'), g('foot'), g('toe3-1'); x = np.array([1., 0, 0]); dat('dui' + t, H, 'hong', khung(H - K, x)); dat('cang' + t, K, 'dui' + t, khung(K - F, x)); d = N - F; z = np.array([d[0], 0, d[2]]); z /= np.linalg.norm(z); dat('chan' + t, F, 'cang' + t, np.stack([np.cross([0, 1, 0], z), [0, 1, 0], z], 1)); dat('mui' + t, [N[0], .035, N[2]], 'chan' + t, X['chan' + t][2])
    for k, (p, c) in V.items():
        if c: dat(k, p, c)
    gt = {k: X.pop(k) for k in ('gocT', 'gocP')}; return X, gt
def anhxa(b, X):
    """xương MakeHuman -> [(xương game, phần)]"""
    n, _, d = b.partition('.'); t = {'L': 'T', 'R': 'P', '': ''}[d]
    if n.startswith('finger'): i, j = int(n[6]), int(n[8]); return [(f'{NG[i-1]}{j-1}{t}', 1)]
    if n.startswith('toe'): return [('mui' + t, 1)]
    D = dict(root=[('hong', 1)], pelvis=[('hong', 1)], spine05=[('hong', .7), ('nguc', .3)], spine04=[('hong', .3), ('nguc', .7)], spine03=[('hong', .08), ('nguc', .92)], neck01=[('nguc', .45), ('co', .55)], neck02=[('co', .8), ('dau', .2)], neck03=[('co', .45), ('dau', .55)], jaw=[('ham', 1)], clavicle=[('don' + t, .75), ('nguc', .25)], shoulder01=[('don' + t, .62), ('vai' + t, .38)], upperarm01=[('vai' + t, .92), ('don' + t, .08)], upperarm02=[('vai' + t, 1)], lowerarm01=[('tay' + t, 1)], lowerarm02=[('xoay' + t, 1)], wrist=[('ban' + t, 1)], upperleg01=[('dui' + t, .9), ('hong', .1)], upperleg02=[('dui' + t, 1)], lowerleg01=[('cang' + t, 1)], lowerleg02=[('cang' + t, 1)], foot=[('chan' + t, 1)], eye=[('mat' + t, 1)])
    if n in D: return D[n]
    if n.startswith('metacarpal'): return [('ban' + t, 1)]
    if n.startswith(('spine', 'breast')): return [('nguc', 1)]
    if n.startswith('tongue') or n in ('special04', 'oris01', 'oris02', 'oris06', 'oris07') : return [('ham', 1)]
    return [('dau', 1)]
def trongso(T, X):
    """trọng số từng đỉnh khuôn theo xương game (n, xương)"""
    S = {k: i for i, k in enumerate(X)}; k = T.k; o, b, w = k.a['wOff'].astype(int), k.a['wBone'], k.a['wVal']; W = np.zeros((len(T.v), len(X)), 'f4'); B = k.m['bones']; row = np.repeat(np.arange(len(o) - 1), np.diff(o)); L = [anhxa(x['name'], X) for x in B]
    for i, l in enumerate(L):
        q = b == i
        for t, p in l: np.add.at(W[:, S[t]], row[q], w[q] * p)
    return W / (W.sum(1, keepdims=True) + 1e-9), S
