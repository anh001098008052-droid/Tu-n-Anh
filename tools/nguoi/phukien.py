"""PHỤ KIỆN bộ sơ mi: khóa thắt lưng, mặt đồng hồ, nhẫn vàng"""
import numpy as np
def hop(rong, cao, day, bo, R, p0, m, tach):
    """tấm chữ nhật bo góc, vát cạnh"""
    g = np.linspace(0, 2 * np.pi, 33)[:-1]; e = 6; c, s = np.cos(g), np.sin(g); k = (np.abs(c) ** e + np.abs(s) ** e) ** (-1 / e); V = []; H = [(0, 1.), (day * .7, 1.), (day, 1 - bo / cao), (day, 0.)]
    for z, r in H: V.append(np.stack([c * k * rong / 2 * r, s * k * cao / 2 * r, np.full(32, z)], 1))
    v = np.vstack(V); I = np.arange(len(v)).reshape(len(H), 32); J = np.roll(I, -1, 1); f = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); return v @ R.T + p0, tach(f), np.repeat(m, 32, 0)
def phukien(T, Dd, mau, tron, xuyen, tach):
    from somi import Y_THAT; I3 = np.eye(3); zz = np.linspace(.05, .3, 251); zb = zz[np.where(Dd.tai(np.stack([zz * 0, zz * 0 + Y_THAT, zz], 1)) < 0)[0].max()]; o = []; den, thep = mau('#26272b'), mau('#9aa0a8')
    o.append((hop(.050, .036, .0045, .004, I3, np.array([0, Y_THAT, zb - .0012]), np.array([thep, thep, den, den]), tach), 'hong')); o.append((hop(.0065, .0385, .0058, .001, I3, np.array([.031, Y_THAT, zb - .0022]), np.array([den] * 4), tach), 'hong'))
    # đồng hồ trên mu cổ tay trái
    A, B, C = T.goc('lowerarm01.L'), T.goc('wrist.L'), T.goc('finger3-1.L'); d = (B - A) / np.linalg.norm(B - A); p = A + (B - A) * .90; q = np.unique(T.f); v = T.v[q]; v = v[(np.abs((v - p) @ d) < .012) & (np.linalg.norm(v - p, axis=1) < .06)]; tam = v.mean(0); tam = tam - d * ((tam - p) @ d); a, b = T.goc('finger2-1.L'), T.goc('finger5-1.L'); n = np.cross(d, b - a); n /= np.linalg.norm(n); n = n if n[1] + n[0] > 0 else -n; r = ((v - tam) @ n).max(); R = np.stack([np.cross(n, d) * -1, d, n], 1); R[:, 0] = np.cross(R[:, 1], R[:, 2])
    g = tam + n * (r + .0035); M = lambda *c: [mau(x) for x in c]; o.append((tron([(.0, -.002), (.0195, -.002), (.0205, .002), (.0200, .006), (.0180, .0080), (.0165, .0074)], 36, R, g, ['#2b2d33', '#2b2d33', '#5c6068', '#9aa0a8', '#c3c8cf', '#2b2d33']), 'da')); o.append((tron([(.0166, .0072), (.0120, .0074), (.0, .0075)], 36, R, g, ['#0d1420', '#0f1a2b', '#101d31']), 'da'))
    for goc, dai, rg in ((.9, .010, .0011), (-1.1, .0135, .0008)): e = R[:, 0] * np.sin(goc) + R[:, 1] * np.cos(goc); Rk = np.stack([np.cross(e, n), e, n], 1); o.append((hop(rg * 2, dai, .0006, .0003, Rk, g + n * .0076 + e * dai * .4, np.array([mau('#e8ecf0')] * 4), tach), 'da'))
    for i in range(12): e = R[:, 0] * np.sin(i * np.pi / 6) + R[:, 1] * np.cos(i * np.pi / 6); Rk = np.stack([np.cross(e, n), e, n], 1); o.append((hop(.0009, .0024, .0004, .0002, Rk, g + n * .0074 + e * .0142, np.array([mau('#dfe4ea')] * 4), tach), 'da'))
    # nhẫn vàng ở ngón áp út tay trái
    a, b = T.goc('finger4-1.L'), T.goc('finger4-2.L'); d = (b - a) / np.linalg.norm(b - a); p = a + (b - a) * .42; v = T.v[q]; v = v[(np.abs((v - p) @ d) < .006) & (np.linalg.norm(v - p, axis=1) < .016)]; tam = v.mean(0); tam = tam - d * ((tam - p) @ d); r = np.linalg.norm((v - tam) - np.outer((v - tam) @ d, d), axis=1).max(); u = np.cross(d, [0, 0, 1.]); u /= np.linalg.norm(u); R = np.stack([u, np.cross(d, u), d], 1); o.append((xuyen(r + .0002, .0016, 30, 8, R, tam, '#e0aa48'), 'da')); return o
