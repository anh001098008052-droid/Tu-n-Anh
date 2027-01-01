"""KHUÔN NGƯỜI: đọc dữ liệu MakeHuman CC0 (gói npm ara3d-data 1.4.0), pha các biến dạng, trả lưới, trọng số và khớp.
Đặt biến môi trường KHUON trỏ tới thư mục assets của gói."""
import gzip, struct, json, os, numpy as np
A = os.environ.get('KHUON', '/tmp/claude-0/s/494266137893/scratchpad/ara/x/package/assets/')
KI = dict(Uint32Array='<u4', Uint16Array='<u2', Uint8Array='u1', Float32Array='<f4', Int16Array='<i2', Int32Array='<i4', Int8Array='i1')
def goi(f):
    b = gzip.decompress(open(A + f, 'rb').read()); assert b[:4] == b'MHP1'; n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); d = b[8 + n:]
    return h['meta'], {a['name']: np.frombuffer(d, KI[a['type']], a['length'], a['offset']) for a in h['arrays']}
class Khuon:
    def __init__(s):
        s.m, a = goi('base.pack'); s.a = a; s.V0 = a[[k for k in a if k.lower().startswith(('pos', 'vert', 'v'))][0]].reshape(-1, 3).astype(float); s.tm, s.t = goi('targets.pack')
    def dang(s, L):
        """L: {tên biến dạng: mức}"""
        V = s.V0.copy(); t = s.t
        for k, w in L.items():
            if not w: continue
            if k == 'nan': # nắn khuôn mặt theo mốc đo (nan_mat.py); tệp số liệu để ngoài kho mã
                f = os.environ.get('NAN', os.path.join(os.environ.get('NHO', '/tmp'), 'nan.npz')); V = V + np.load(f)['d'] * w if os.path.exists(f) else V; continue
            o, n, q = s.tm['targets'][k]; c = slice(o, o + n); i = np.cumsum(t['idx'][c].astype(np.int64)) & 65535
            for j, e in enumerate('xyz'): V[i, j] += np.cumsum(t[e + 'lo'][c].astype(np.uint16) | t[e + 'hi'][c].astype(np.uint16) << 8, dtype=np.uint16).astype(np.int16) * q * w
        return V
    def khop(s, V): return {k: V[i].mean(0) for k, i in s.m['joints'].items()}
class Phu:
    """phần phụ (tóc, mắt, mày, mi, răng) neo vào ba đỉnh của khuôn"""
    def __init__(s, f):
        s.m, a = goi(f); s.a = a; s.r = a['refs'].reshape(-1, 3).astype(int); s.w = a['weights'].reshape(-1, 3); s.o = a['offsets'].reshape(-1, 3); s.f = a['faceVerts'].reshape(-1, 4).astype(int); s.fu = a['faceUVs'].reshape(-1, 4).astype(int); s.uv = a['uvs'].reshape(-1, 2)
    def dat(s, V):
        k = np.array([abs(V[e[0], i] - V[e[1], i]) / e[2] if e else 1 for i, e in enumerate(s.m['scale'])]); return np.einsum('ni,nij->nj', s.w, V[s.r]) + s.o * k
if __name__ == '__main__':
    k = Khuon(); print({n: (a.dtype, a.shape) for n, a in k.a.items()}); print({n: (a.dtype, a.shape, a[:6]) for n, a in k.t.items()}); T = list(k.tm['targets']); print([t for t in T if 'macro' in t and ('asian' in t or 'male-young' in t and 'female' not in t)][:80]); print(k.V0.min(0), k.V0.max(0)); print([b['name'] + '<' + str(b['parent']) for b in k.m['bones']])
