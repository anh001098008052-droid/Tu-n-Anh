"""Dựng lại cành cho cây quét có mạng cành dính liền (rút gọn lưới làm vỡ thành mảng nhọn), và chia lá thành chùm nhỏ, dày hơn.
python sua_canh.py <khóa> <ra.npz> [<tên>:<số lưới> <tỉ lệ>]   có nguồn thì dựng lại cành: đường ngắn nhất từ gốc theo điểm quét tới từng chùm lá, ống tròn thon dần"""
import sys, os, numpy as np; sys.path.insert(0, os.environ.get('KHO_CAY', '.')); from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
K, RA = sys.argv[1:3]; z = dict(np.load(K + '.npz')); r = np.random.default_rng(11); nm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def boSo(t): return {a: z[f'{t}_{a}'] for a in 'vnucghf'}
def giu(o, m):
    f = o['f'][m]; u, iv = np.unique(f, return_inverse=True); return {**{a: o[a][u] for a in 'vnucgh'}, 'f': iv.reshape(-1, 3)}
def gop(L):
    n = np.cumsum([0] + [len(o['v']) for o in L]); return {**{a: np.concatenate([o[a] for o in L]) for a in 'vnucgh'}, 'f': np.concatenate([o['f'] + k for o, k in zip(L, n)])}
def xuong(than, lam):
    from doc import doc; n, i = sys.argv[3].split(':'); TL = float(sys.argv[4]); D = doc(n, int(i)); la = [p for p in D if p['la']][0]; go = [p for p in D if not p['la']]; T = max(go, key=lambda p: -p['v'][:, 1].min() * 10 + np.ptp(p['v'][:, 1]) * .1 if 'dead' not in p['ten'] else -99); C = [p for p in go if p is not T and 'dead' not in p['ten']]
    H = la['v'][:, 1].max(); g0 = than['v'][than['v'][:, 1] < H * TL * .05]; q = T['v'][T['f']]; ng = nm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])); f = T['f'][~((q[..., 1].max(1) < H * .022) & (np.abs(ng[:, 1]) > .55))]; b = T['v'][np.unique(f)]; b = b[b[:, 1] < H * .05]; tam = np.array([b[:, 0].mean(), 0, b[:, 2].mean()])
    P = np.vstack([(p['v'] - tam) * TL for p in C]); o = .11; key = np.floor(P / o).astype('i8'); _, iv = np.unique(key, axis=0, return_inverse=True); iv = iv.ravel(); c = np.bincount(iv); P = np.stack([np.bincount(iv, P[:, k]) / c for k in range(3)], 1)
    B = than['v']; key = np.floor(B / .2).astype('i8'); _, i1 = np.unique(key, axis=0, return_index=True); B = B[i1]; X = np.vstack([B, P]); nb = len(B); d, nh = cKDTree(X).query(X, 14, distance_upper_bound=.75); a = np.repeat(np.arange(len(X)), 14); m = np.isfinite(d.ravel()) & (d.ravel() > 0); a, e, w = a[m], nh.ravel()[m], d.ravel()[m]; ca = (a < nb) & (e < nb); w = np.where(ca, w * .25, w ** 1.7); G = coo_matrix((w, (a, e)), (len(X),) * 2).tocsr(); goc = int(np.argmin(B[:, 1])); kc, tr = dijkstra(G, False, goc, return_predecessors=True); print('điểm cành', len(P), 'nối được', np.isfinite(kc).mean().round(3))
    dc = np.where(np.isfinite(kc))[0]; g, k = cKDTree(X[dc]).query(lam); L = dc[k]; ok = g < 1.1; L = L[ok]; dong = np.zeros(len(X)); 
    for l in L:
        while l >= 0 and l != goc: dong[l] += 1; l = tr[l]
    X2 = X.copy(); con = np.full(len(X), -1); S = np.argsort(dong)
    for i in S:
        if dong[i] > 0 and tr[i] >= 0: con[tr[i]] = i  # đứa con đông lá nhất thắng
    for _ in range(4):
        Y = X2.copy(); i = np.where((dong > 0) & (con >= 0) & (tr >= 0) & (np.arange(len(X)) >= nb))[0]; Y[i] = X2[i] * .4 + (X2[con[i]] + X2[tr[i]]) * .3; X2 = Y
    return X2, tr, con, dong, nb, goc
def ong(X, tr, con, dong, nb, nho, canh, doan):
    bk = lambda k: np.clip(.0125 * k ** .47, .010, .13); O = []; dau = [i for i in range(nb, len(X)) if dong[i] >= nho and (tr[i] < nb or con[tr[i]] != i)]
    for i in dau:
        c = [tr[i], i]; j = con[i]
        while j >= 0 and dong[j] >= nho: c.append(j); j = con[j]
        c = np.array(c); p = X[c]; R = bk(dong[c]); R[0] = R[1] * 1.12; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        if s[-1] < .18: continue
        n = max(2, int(np.ceil(s[-1] / doan)) + 1); t = np.linspace(0, s[-1], n); p = np.stack([np.interp(t, s, p[:, k]) for k in range(3)], 1); R = np.minimum.accumulate(np.interp(t, s, R)); R[-1] *= .5; T = nm(np.gradient(p, axis=0)); u = nm(np.cross(T[0], [.31, .2, .93])); m = canh if R[0] > .028 else 3; V, N, U = [], [], []; a = np.arange(m + 1) / m * 2 * np.pi; k = max(1, round(R[0] * 2 * np.pi / .55))
        for q in range(n): u = nm(u - T[q] * (u @ T[q])); w = np.cross(T[q], u); h = np.cos(a)[:, None] * u + np.sin(a)[:, None] * w; V.append(p[q] + h * R[q]); N.append(h); U.append(np.c_[2.05 + np.arange(m + 1) / m * min(.9, k * .3), np.full(m + 1, t[q] * .55)])
        I = np.arange(n * (m + 1)).reshape(n, m + 1); f = np.concatenate([np.c_[I[:-1, :-1].ravel(), I[:-1, 1:].ravel(), I[1:, :-1].ravel()], np.c_[I[:-1, 1:].ravel(), I[1:, 1:].ravel(), I[1:, :-1].ravel()]]); V = np.vstack(V); l = len(V); O.append(dict(v=V, n=np.vstack(N), u=np.vstack(U), c=np.full((l, 3), .72), g=np.clip(V[:, 1] / HT, 0, 1.1) ** 2, h=np.zeros((l, 3)), f=f))
    return gop(O)
def chia(o, co, them, lech, nk):
    """mỗi tấm lá thành 1 + them tấm nhỏ hơn quanh chỗ cũ, xoay lệch nhau"""
    v = o['v'].reshape(-1, nk, 3); m = len(v); F = o['f'].reshape(m, -1, 3) - (np.arange(m) * nk)[:, None, None]; assert (F == F[0]).all(); L = []; tam = v.mean((0, 1))
    for k in range(them + 1):
        c = v.mean(1, keepdims=True); S = np.linalg.norm(v - c, axis=2).max(1)[:, None, None]; q = v - c
        if k: t = nm(r.normal(size=(m, 3))); a = r.uniform(.5, 1.25, m) * r.choice([-1, 1], m); K_ = np.zeros((m, 3, 3)); K_[:, 0, 1], K_[:, 0, 2], K_[:, 1, 0], K_[:, 1, 2], K_[:, 2, 0], K_[:, 2, 1] = -t[:, 2], t[:, 1], t[:, 2], -t[:, 0], -t[:, 1], t[:, 0]; M = np.eye(3) + np.sin(a)[:, None, None] * K_ + (1 - np.cos(a))[:, None, None] * K_ @ K_; q = np.einsum('mij,mkj->mki', M, q); n = np.einsum('mij,mkj->mki', M, o['n'].reshape(m, nk, 3)); n = nm(n + o['n'].reshape(m, nk, 3)); d = r.normal(size=(m, 1, 3)); d = nm(d) * r.uniform(.25, 1, (m, 1, 1)) * S * lech; h = o['h'].copy(); h[:, 0] = (h.reshape(m, nk, 3)[:, :1, 0] + r.uniform(0, 6.28, (m, 1)) + np.zeros((m, nk))).ravel()
        else: n = o['n'].reshape(m, nk, 3); d = r.normal(size=(m, 1, 3)) * S * lech * .25; h = o['h']
        V = c + d + q * co * r.uniform(.86, 1.14, (m, 1, 1)); L.append(dict(v=V.reshape(-1, 3).astype('f4'), n=n.reshape(-1, 3), u=o['u'], c=o['c'] * np.repeat(r.uniform(.82, 1.12, m), nk)[:, None], g=o['g'], h=h, f=o['f']))
    return gop(L)
HT = float(z['H']); XS = None
for t, nho, canh, doan, nk in (('sat', 2, 5, .55, 9), ('vua', 5, 3, 1.1, 6)):
    o = boSo(t); u = o['u'][o['f'][:, 0], 0]; than, ch, la = giu(o, (u > 1.5) & (u < 4.5)), giu(o, u > 4.5), giu(o, u < 1.5)
    if len(sys.argv) > 3: XS = XS or xuong(than, la['v'].reshape(-1, nk, 3).mean(1)); ch = ong(*XS[:5], nho, canh, doan)
    n0 = len(la['f']); la = chia(la, *((.76, 1, .6) if len(sys.argv) > 3 else (.84, 1, .55)), nk); o = gop([than, ch, la]); print(K, t, 'thân', len(than['f']), 'cành', len(ch['f']), 'lá', n0, '->', len(la['f']), 'đỉnh', len(o['v']))
    for a in 'vnucghf': z[f'{t}_{a}'] = o[a]
np.savez(RA, **z)
