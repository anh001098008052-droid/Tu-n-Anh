/* lỗi có chủ đích: gửi được nội dung cho người dùng. Lỗi khác chỉ trả "Lỗi máy chủ" */
export class Bad extends Error { constructor(status, code, msg, info) { super(msg); this.status = status; this.code = code; this.info = info; } }
export const need = (v, status, code, msg) => { if (!v) throw new Bad(status, code, msg); return v; };
