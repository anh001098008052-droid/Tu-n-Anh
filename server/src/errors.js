/* lỗi có chủ đích: gửi được nội dung cho người dùng. Lỗi khác chỉ trả "Lỗi máy chủ" */
export class Bad extends Error { constructor(status, code, msg) { super(msg); this.status = status; this.code = code; } }
export const need = (v, status, code, msg) => { if (!v) throw new Bad(status, code, msg); return v; };
