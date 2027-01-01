/* ---------- Đồng bộ bản lưu với máy chủ ----------
   Không có giao diện, không tự chạy, không đổi gì nếu không ai gọi. Giao diện gọi các hàm dưới đây.
   Mọi hàm trả { ok: true, ... } hoặc { ok: false, error, message }. error = 'mang' là mất mạng.
   push và pull có thể trả error 'xung_dot' kèm conflict { slot, local, server } để hỏi người chơi, rồi gọi choose().
   Chỉ dùng cho ô 0, 1, 2. Hồ sơ thử không bao giờ được gửi. Trước khi ghi đè, bản trên máy được chép sang <khóa>.bak */
const CLOUDK = 'thattinh.cloud';
const Cloud = (() => {
  let me = null, busy = {};
  const bad = (error, message, x) => ({ ok: false, error, message, ...x });
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h + '.' + s.length; };
  const book = () => { try { return JSON.parse(store.get(CLOUDK)) || {}; } catch { return {}; } };
  /* số bản đang giữ, tách theo tài khoản để đổi người dùng không lẫn */
  const base = slot => book()[me?.id]?.[slot] || { rev: 0, h: '' };
  /* p: dấu các bản đã gửi mà chưa biết máy chủ nhận chưa. Ghi trước khi gửi nên tải lại trang vẫn còn */
  const note = (slot, h) => { const b = book(), o = (b[me.id] ||= {})[slot] ||= { rev: 0, h: '' }; o.p = [...(o.p || []).filter(x => x !== h), h].slice(-8); store.set(CLOUDK, JSON.stringify(b)); };
  const mark = (slot, rev, s) => { const b = book(); (b[me.id] ||= {})[slot] = { rev, h: hash(s) }; return store.set(CLOUDK, JSON.stringify(b)); };
  const brief = s => s && { name: s.name, race: s.race, sm: s.sm, q: s.q };
  const available = () => /^https?:$/.test(location.protocol);
  async function call(m, p, b) {
    if (!available()) return bad('ngoai_tuyen', 'Mở game từ máy chủ mới dùng được tài khoản.');
    let r; try { r = await fetch(p, { method: m, credentials: 'same-origin', headers: b ? { 'content-type': 'application/json' } : {}, body: b && JSON.stringify(b) }); } catch { return bad('mang', 'Mất kết nối. Bản lưu vẫn còn trên máy này.'); }
    let j; try { j = await r.json(); } catch { return bad('mang', 'Máy chủ trả lời không đúng. Thử lại sau.'); }
    if (r.status === 401 && p !== '/api/dang-nhap') me = null; return r.ok ? { ok: true, data: j } : { ok: false, ...j };
  }
  const local = slot => { let raw; try { raw = JSON.parse(store.get(SKEY + slot)); } catch { } if (!raw || isTrial(raw)) return null; const s = loadSlot(slot); if (s) s.slot = slot; return s; };
  const live = slot => typeof P !== 'undefined' && P && mode === 'play' && P.slot === slot;
  const okSlot = slot => [0, 1, 2].includes(slot);
  /* ghi bản từ máy chủ xuống máy: chép bản cũ trước, không ghi khi đang chơi ô đó */
  function put(slot, rev, data) {
    if (live(slot)) return bad('dang_choi', 'Về màn hình chọn nhân vật trước khi thay bản lưu.');
    const s = !isTrial(data) && fixSave(structuredClone(data)); if (!s) return bad('hong', 'Bản trên máy chủ không đọc được.'); s.slot = slot;
    const old = store.get(SKEY + slot), t = JSON.stringify(s); if (old && !store.set(SKEY + slot + '.bak', old)) return bad('day', 'Bộ nhớ trình duyệt đã đầy.');
    if (!store.set(SKEY + slot, t)) return bad('day', 'Bộ nhớ trình duyệt đã đầy.'); mark(slot, rev, t); return { ok: true, slot, rev, save: brief(s) };
  }
  const clash = (slot, server) => bad('xung_dot', 'Máy này và máy chủ đang giữ hai bản khác nhau. Chọn bản muốn dùng.', { conflict: { slot, local: brief(local(slot)), server } });
  async function send(slot, rev, s, again) {
    const t = JSON.stringify(s), sent = base(slot).p || []; note(slot, hash(t));
    const r = await call('POST', '/api/ban-luu', { slot, rev, data: s }); if (r.ok) { mark(slot, r.data.rev, t); return { ok: true, slot, rev: r.data.rev }; }
    if (r.error !== 'cu') return r;
    /* bản mới trên máy chủ có thể chính là bản máy này gửi lúc rớt mạng: đúng dấu thì gửi tiếp, không hỏi người chơi */
    if (!again && sent.length) { const g = await call('GET', '/api/ban-luu'); if (!g.ok) return g; const v = g.data.find(x => x.slot === slot), h = v && JSON.stringify(v.data); if (v && sent.includes(hash(h))) { mark(slot, v.rev, h); return send(slot, v.rev, s, 1); } }
    return clash(slot, r.server);
  }
  async function lock(slot, f) { if (!okSlot(slot)) return bad('o', 'Ô lưu từ 0 đến 2.'); if (!me) return bad('dang_nhap', 'Cần đăng nhập.'); if (busy[slot]) return bad('ban', 'Đang đồng bộ ô này.'); busy[slot] = 1; try { return await f(); } finally { busy[slot] = 0; } }
  const enter = async r => r.ok ? Cloud.me() : r;
  return {
    available, user: () => me,
    async me() { const r = await call('GET', '/api/toi'); if (!r.ok) return r; me = { id: r.data.id, name: r.data.name, email: r.data.email }; return { ok: true, user: me, wallet: r.data.wallet, items: r.data.items, slots: r.data.slots, owned: r.data.owned }; },
    register: async (email, password, name, terms) => enter(await call('POST', '/api/dang-ky', { email, password, name, terms: terms === true })),
    login: async (email, password) => enter(await call('POST', '/api/dang-nhap', { email, password })),
    async logout() { const r = await call('POST', '/api/dang-xuat', {}); if (r.ok) me = null; return r; },
    /* đẩy ô đang có trên máy lên máy chủ */
    push: slot => lock(slot, async () => {
      if (live(slot)) save();
      const s = local(slot); if (!s) return bad('trong', 'Ô này chưa có nhân vật.'); const b = base(slot); if (b.rev && b.h === hash(JSON.stringify(s))) return { ok: true, slot, rev: b.rev, same: true }; return send(slot, b.rev, s);
    }),
    /* tải về mọi ô mới hơn. Ô có thay đổi chưa gửi thì báo xung đột, không tự ghi đè */
    async pull() {
      if (!me) return bad('dang_nhap', 'Cần đăng nhập.'); const r = await call('GET', '/api/ban-luu'); if (!r.ok) return r; const slots = [];
      for (const v of r.data) slots.push(await lock(v.slot, async () => { const s = local(v.slot), b = base(v.slot); if (s && b.rev === v.rev) return { ok: true, slot: v.slot, rev: v.rev, same: true }; const vh = JSON.stringify(v.data); if (s && b.p?.includes(hash(vh))) { mark(v.slot, v.rev, vh); return { ok: true, slot: v.slot, rev: v.rev, same: hash(JSON.stringify(s)) === hash(vh) }; } if (s && b.h !== hash(JSON.stringify(s))) return clash(v.slot, { rev: v.rev, at: v.at, ...brief(v.data) }); return put(v.slot, v.rev, v.data); }));
      return { ok: true, slots };
    },
    /* sau khi hỏi người chơi: keep = 'may' giữ bản trên máy, 'server' lấy bản máy chủ. rev là conflict.server.rev người chơi đã thấy */
    choose: (slot, keep, rev) => lock(slot, async () => {
      if (keep === 'may') { const s = local(slot); return s ? send(slot, rev, s) : bad('trong', 'Ô này chưa có nhân vật.'); } if (keep !== 'server') return bad('chon', 'Chọn may hoặc server.');
      const r = await call('GET', '/api/ban-luu'); if (!r.ok) return r; const v = r.data.find(x => x.slot === slot); if (!v) return bad('trong', 'Máy chủ không có ô này.'); return v.rev === rev ? put(slot, v.rev, v.data) : clash(slot, { rev: v.rev, at: v.at, ...brief(v.data) });
    }),
    history: slot => lock(slot, async () => { const r = await call('GET', '/api/ban-luu/lich-su?slot=' + slot); return r.ok ? { ok: true, list: r.data } : r; }),
    /* quay về bản cũ: gọi push trước để bản hiện tại có trong lịch sử */
    restore: (slot, from) => lock(slot, async () => { if (live(slot)) return bad('dang_choi', 'Về màn hình chọn nhân vật trước khi thay bản lưu.'); const r = await call('POST', '/api/ban-luu/khoi-phuc', { slot, rev: base(slot).rev, from }); return r.ok ? put(slot, r.data.rev, r.data.data) : r.error === 'cu' ? clash(slot, r.server) : r; }),
  };
})();
