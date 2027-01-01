/* CỐT TRUYỆN: quyển một 9 chương ở đây, quyển hai 5 chương ở quyen2.js, mỗi chương là một chuỗi nhiệm vụ chính.
   {cin: 'tên'} giữa các dòng thoại chiếu một đoạn phim (js/film.js). Khóa 'phim': dòng chỉ hiện khi phim tắt (0) hoặc bật (1). post = phim chiếu sau khi xong nhiệm vụ.
   Dòng thoại: ['ai', 'lời'] hoặc 'lời dẫn'. ['?', khóa, [[nhãn, [dòng...]], ...]] là lựa chọn, lưu vào P.ch[khóa].
   ['ai', 'lời', khóa, n] chỉ hiện khi đã chọn phương án n; ['', 'lời dẫn', khóa, n] cũng vậy. Khóa 'race' xét theo tộc (lam, luc, xich).
   nw: 1 = nhiệm vụ thêm ở bản 3, nw: 2 = thêm ở bản 4, dùng để chuyển bản lưu cũ.
   Mỗi nhiệm vụ: say = lúc nhận (hoặc lúc gặp mặt với talk/find), end = lúc xong, at = NPC trả nhiệm vụ, auto = xong tại chỗ.
   {TEN} tên người chơi, {DT} tên đệ tử, {LANG} làng quê, {H1..H3} bản đồ quê, {BH} boss quê. */
const RW = (t, o = {}) => ({ tn: Math.round(F.mobTn(t) * 9), gold: Math.round(F.mobGold(t) * 24), ...o });
const CAST = {
  vu: { n: 'Hạ Vũ', c: '#ff8a7a', look: { skin: '#f0c090', hair: 'nonla', hairC: '#3a2030', top: '#c8433c', pants: '#2b2f40', belt: '#ffd23f', cape: '#8a2f3a', boot: '#3a2a30', eye: '#5a2f1a' } },
  suong: { n: 'Bé Sương', c: '#9fe0ff', look: { skin: '#e6f0fa', hair: 'long', hairC: '#a8d4f0', top: '#5a8ad8', pants: '#e6f4ff', belt: '#ffffff', boot: '#3a5a98', eye: '#2f58a0' } },
  da: { n: 'Minh Dạ', c: '#d7b0ff', look: { skin: '#f0cfa8', hair: 'long', hairC: '#3a2a4a', top: '#5a3a8a', pants: '#2a2040', belt: '#ffd23f', boot: '#2a2040', eye: '#4a2a6a' } },
  oc: { n: 'Bà Ốc', c: '#7df0d8', look: { skin: '#9fd8c8', hair: 'bun', hairC: '#f0fff8', top: '#d8708a', pants: '#2a6a7a', belt: '#ffe9b0', boot: '#1f4a5a', eye: '#1f4a5a', staff: '#ffb0a0' } },
  lua: { n: 'Lúa', c: '#ffd9a0', sc: .8, look: { skin: '#f0cfa8', hair: 'bun', hairC: '#eef0fa', top: '#c89a4a', pants: '#5a4632', belt: '#fff1e0', boot: '#5a4632', eye: '#6a4a2a' } },
  canh: { n: 'Người canh sao', c: '#cfe0ff', look: { skin: '#f0cfa8', hair: 'bun', hairC: '#5a4a3c', top: '#4a6a9a', pants: '#2a3450', belt: '#ffe9b0', boot: '#2a3450', eye: '#2a3450' } },
  an: { n: 'Bé An', c: '#ffc2d6', sc: .8, look: { skin: '#f6d8b8', hair: 'bun', hairC: '#3a2a4a', top: '#d84a4a', pants: '#fff1e0', belt: '#ffffff', boot: '#7a3a3a', eye: '#4a2a6a' } },
};
CAST.suong.sc = .8;
for (const k in CAST) NPCS[k] = CAST[k];
for (const k of ['kenken', 'bangde', 'hacdieu', 'longvuong']) NPCS[k] = { n: BOSSES[k].n, c: BOSSES[k].col, look: { ...BOSSES[k].look } };
const NCOL = { truong: '#ffd23f', shop: '#ff9ab0', ren: '#ffb06a', tai: '#ff8a6a', ni: '#8fe6ff', me: '#ffffff', rong: '#ffe08a', voanh: '#c8a0ff' };

const CHAPTERS = [
  { n: 'Đêm bảy sao rơi', d: 'Một ngôi làng nhỏ, bảy vệt sáng, và một người già giấu chuyện.', q: [
    { id: 'a1', n: 'Tỉnh dậy', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: { tn: 120, gold: 100, hat: 5 }, say: [
      'Đêm qua, bảy vì sao rời khỏi bầu trời. Cả {LANG} thức trắng. Chỉ mình bạn ngủ, và mơ thấy một đứa trẻ khóc.',
      ['truong', 'Tỉnh rồi à, {TEN}. Con nằm giữa đồng, quanh người cỏ cháy thành một vòng tròn.'],
      ['me', 'Con chỉ nhớ có thứ gì đó rất sáng. Nó gọi con bằng tên.'],
      'Cây gậy trong tay Già Làng khựng lại một nhịp.', ['truong', 'Con mơ thôi. Sao làm gì biết tên ai.'],
      ['truong', 'Cũng may là con. Người Nhân Tộc gan lì, ngã đâu đứng dậy ở đó.', 'race', 'lam'], ['truong', 'Cũng may là con. Người Mộc Tộc chạm đất là lành, cháy một đêm vẫn nảy mầm.', 'race', 'luc'], ['truong', 'Cũng may là con. Người Hỏa Tộc nằm giữa lửa mà ngủ ngon như nằm giường.', 'race', 'xich'],
      ['truong', 'Đó là Thất Tinh Ngọc. Gom đủ bảy viên sẽ gọi được Rồng Mây, và Rồng Mây sẽ ban một điều ước.'],
      ['truong', 'Chuyện này ta tưởng chỉ còn trong sách. Kẻ đi tìm ngọc sẽ sớm tới đây. Ta cần một người chạy nhanh hơn ta.']] },
    { id: 'a2', n: 'Khởi động', d: 'Hạ quái ở {H1}.', t: 'kill', map: 'H1', c: 5, rw: { tn: 250, gold: 150 }, say: [
      ['truong', 'Trước hết phải khỏe đã. Đi về bên phải, qua cổng làng là tới {H1}. Hạ 5 con quái rồi về đây.']], end: [
      ['truong', 'Chân tay còn vụng, nhưng con không lùi bước nào. Tốt.']] },
    { id: 'a3', n: 'Khai mở tiềm năng', d: 'Mở mục Nhân vật, nâng chỉ số 5 lần.', t: 'stat', c: 5, rw: { tn: 300, gold: 200, gear: ['gang', 0, 1] }, say: [
      ['truong', 'Mỗi trận đánh để lại trong người con một ít tiềm năng. Mở mục Nhân vật, dùng nó để tăng HP, KI hoặc sát thương. Nâng 5 lần xem sao.']], end: [
      ['truong', 'Thấy ấm ở lòng bàn tay không? Giữ lấy cảm giác đó. Đây, đôi găng cũ của ta, nhớ mặc vào.']] },
    { id: 'a4', n: 'Dọn đường', d: 'Hạ quái ở {H1}.', t: 'kill', map: 'H1', c: 15, rw: { tn: 700, gold: 400, gear: ['ao', 0, 1] }, say: [
      ['truong', 'Từ đêm sao rơi, quái vật hung hẳn lên. Dân làng không ra đồng được. Giúp họ dọn đường đi con.']], end: [
      ['truong', 'Trẻ con đã dám ra đồng chơi. Chúng nhặt được mấy mảnh vụn phát sáng, tranh nhau đòi mang về làm đèn ngủ.'],
      ['me', 'Mảnh vụn? Mảnh của sao ạ?'], ['truong', 'Ta mong là không phải.']] },
    { id: 'a5', n: 'Mảnh vỡ trên cỏ', d: 'Thu nhặt mảnh sao từ quái ở {H1}.', t: 'collect', map: 'H1', it: 'mảnh sao', c: 6, p: .6, at: 'ren', rw: { tn: 760, gold: 450, da: 3 }, say: [
      ['truong', 'Quái vật nuốt những mảnh ấy nên mới dữ. Lấy lại vài mảnh, đem cho bác Đe ở lò rèn xem. Bác ấy biết mọi thứ kêu lên khi bị gõ.']], end: [
      ['ren', 'Đưa đây. Nghe nhé.'], 'Bác Đe gõ nhẹ. Mảnh sao ngân một tiếng rất dài, giống tiếng người thở.',
      ['ren', 'Ba mươi năm cầm búa, ta mới nghe tiếng này đúng một lần. Lần đó Già Làng cấm ta kể với ai.'],
      ['me', 'Lần đó là khi nào ạ?'], ['ren', 'Năm con lên bốn. Năm hạn hán, năm ông ấy nhận con về nuôi. Thôi, con hỏi ông ấy đi. Ta đã hứa rồi.']] },
    { id: 'a6', n: 'Đi sâu hơn', d: 'Hạ quái ở {H2}.', t: 'kill', map: 'H2', c: 20, rw: { tn: 880, gold: 700, da: 5 }, say: [
      ['truong', 'Bác Đe nói vậy à? Bác ấy già rồi, nghe nhầm thôi.'], ['truong', 'Có vệt sáng rơi về phía {H2}. Quái ở đó hung hơn, nhớ mang theo Hạt Linh.']], end: [
      ['truong', 'Con thấy gì trong đó?'], ['me', 'Dấu chân người. Còn mới. Có ai đó cũng đang tìm.']] },
    { id: 'a7', n: 'Dấu chân lạ', d: 'Tìm chủ nhân dấu chân ở {H2}.', t: 'find', who: 'vu', map: 'H2', x: .62, rw: { tn: 900, gold: 700, hat: 5 }, say: [
      ['vu', 'Đứng lại. Bước nữa là tôi bắn.'], ['me', 'Cậu cầm súng ngược kìa.'],
      ['vu', '...Tôi biết. Tôi thử cậu thôi. Tôi là Hạ Vũ, thợ săn ngọc.'],
      ['vu', 'Viên ngọc ở vùng này bị {BH} nuốt mất rồi. Tôi đánh không lại nó. Cậu trông cũng không khá hơn đâu.'],
      ['?', 'vu1', [['Đi cùng tôi đi', [['vu', 'Tôi quen đi một mình. Nhưng... cảm ơn đã hỏi. Lâu rồi không ai hỏi.']]], ['Ngọc không phải để săn', [['vu', 'Dễ nói thật, khi nhà cậu vẫn còn ở kia.']]]]],
      'Hạ Vũ kéo thấp vành nón rồi đi mất. Trên đất còn lại một tấm bảng tên đã gỉ, khắc chữ "Phố số 9".'] },
    { id: 'a8', n: 'Lò rèn đỏ lửa', d: 'Cường hóa trang bị ở lò rèn Bác Đe.', t: 'upgrade', c: 1, at: 'ren', rw: { tn: 1000, gold: 800, gear: ['quan', 1, 1] }, say: [
      ['ren', 'Định đánh {BH} bằng thứ đồ này à? Đưa đây. Có Đá Cường Hóa thì ta nâng cho một món.']], end: [
      ['ren', 'Đấy, giờ nghe mới ra tiếng thép. Mặc cả cái quần này vào, ta không muốn khâu xác con đâu.']] },
    { id: 'a9', n: 'Tiếng gầm trong hang', d: 'Hạ quái ở {H3}.', t: 'kill', map: 'H3', c: 30, rw: { tn: 3600, gold: 1500, gem: 5 }, say: [
      ['truong', 'Mặt đất rung lên từ {H3}. Hãy thăm dò trước, đừng vội chạm mặt kẻ trấn giữ ở cuối đường.']], end: [
      ['me', 'Nó không gầm vì giận. Nó gầm vì đau. Viên ngọc đang lớn lên trong bụng nó.'], ['truong', 'Vậy thì hạ nó cũng là cứu nó.']] },
    { id: 'a10', n: 'Kẻ trấn giữ', d: 'Đánh bại {BH}.', t: 'boss', boss: 'BH', c: 1, rw: { tn: 7200, gold: 3000, star: 1 }, say: [
      ['truong', 'Giờ con đủ sức rồi. {BH} ở cuối {H3}. Khi nó vận sức, vòng tròn trên đất sẽ báo cho con biết chỗ phải tránh.']], end: [
      'Viên ngọc lăn ra, ấm như vừa được ai nắm. Trong đó có tiếng một đứa trẻ thì thầm: "Đừng ước."', ['me', 'Già có nghe thấy không?'], ['truong', 'Nghe thấy gì? ...Thôi, đưa ngọc đây ta cất.']] },
    { id: 'a11', n: 'Đứa trẻ không nhà', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: { tn: 3200, gold: 2000, pet: 1 }, say: [
      { cin: 'c_ni' }, 'Không ai biết đứa trẻ từ đâu tới. Chân nó không dính chút bụi nào.',
      ['ni', 'Sư phụ! Con chờ sư phụ mãi.'], ['me', 'Ta quen nhau à?'], ['ni', 'Chưa. Nhưng con biết sư phụ. Sư phụ là người nằm ngủ giữa đồng mà không sợ.'],
      ['truong', 'Nó nằng nặc đòi theo con học võ. Ta... ta không từ chối được. Con nhận nó làm đệ tử đi.'],
      ['me', 'Sao già nhìn nó như nhìn ma vậy?'], ['ni', 'Ông ơi, giọng ông con nghe rồi. Lâu lắm rồi, ông đọc tên sư phụ to ơi là to.'], ['truong', 'Trẻ con nói linh tinh. Phi thuyền sửa xong rồi. Có tin một đội quân đang đào ngọc ở Thiết Tinh, hai thầy trò tới đó xem.']] },
  ] },
  { n: 'Sa mạc nhớ tên', d: 'Một đội quân máy đào ngọc. Người chỉ huy vẫn gọi tên những người lính đã mất.', q: [
    { id: 'b1', n: 'Đoàn quân thép', d: 'Hạ quái ở Sa Mạc Thép.', t: 'kill', map: 'thiet1', c: 35, auto: 1, rw: { tn: 20000, gold: 5000, gear: ['giay', 3, 2] }, say: [
      ['ni', 'Sư phụ, phi thuyền có mùi khoai nướng.'], ['me', 'Đó là động cơ đang cháy.'], ['ni', 'Ồ.'],
      ['truong', 'Đội quân máy đang bới Sa Mạc Thép tìm ngọc. Lên phi thuyền, tới đó cản chúng lại.']], end: [
      ['ni', 'Con đếm được bốn mươi con máy. Con nào cũng khắc một cái tên ở sau gáy.'], ['me', 'Ai lại đặt tên cho máy?'], ['ni', 'Người nhớ ai đó.']] },
    { id: 'b2', n: 'Phố số 9', d: 'Gặp Hạ Vũ ở Sa Mạc Thép.', t: 'find', who: 'vu', map: 'thiet1', x: .72, rw: RW(3, { hat: 8 }), say: [
      ['vu', 'Hôm trước cậu rủ tôi đi cùng. Tôi nghĩ về câu đó suốt ba ngày. Bực thật.', 'vu1', 0], ['vu', 'Cậu bảo ngọc không phải để săn. Vậy đi với tôi, tôi cho cậu xem vì sao tôi săn.', 'vu1', 1],
      ['vu', 'Và cậu dắt theo... trẻ con?'], ['ni', 'Con là đệ tử. Con biết đấm.'],
      ['vu', 'Phía trước là Phố Đổ Nát. Ngày xưa gọi là Phố số 9. Nhà tôi ở tầng ba, cửa sổ xanh.'],
      ['vu', 'Mười hai năm trước, một buổi trưa, bầu trời tắt đúng một ngôi sao. Rồi cả phố không còn ai. Tôi sống vì hôm đó trốn học.'], { cin: 'c_pho' },
      ['vu', 'Tôi săn ngọc để ước họ trở về. Giờ cậu biết rồi. Đừng cản tôi.'],
      ['?', 'vu2', [['Tôi sẽ giúp cậu', [['vu', 'Cậu còn chưa hỏi cái giá.'], ['me', 'Cái giá nào?'], ['vu', 'Không có gì. Đi thôi.']]], ['Điều ước có giá của nó', [['vu', 'Tôi biết. Tôi trả được.'], ['ni', 'Nếu người trả không phải là chị thì sao?'], 'Hạ Vũ nhìn đứa trẻ rất lâu, không trả lời.']]]]] },
    { id: 'b3', n: 'Thử thách tháp', d: 'Vượt tầng 5 Tháp Vô Tận.', t: 'tower', c: 5, rw: { tn: 36000, gold: 7000, da: 12, gem: 8 }, say: [
      ['vu', 'Quân của Đại Tá đông lắm. Làng cậu có Tháp Vô Tận mà? Leo thử vài tầng đi, tôi không muốn cứu cậu đâu.']], end: [
      ['truong', 'Tháp này do người canh sao đời đầu dựng nên. Mỗi tầng là một điều họ hối tiếc.'], ['me', 'Tháp cao vô tận mà.'], ['truong', 'Ừ.']] },
    { id: 'b4', n: 'Phố không người', d: 'Hạ quái ở Phố Đổ Nát.', t: 'kill', map: 'thiet2', c: 45, auto: 1, rw: { tn: 104000, gold: 11000, gear: ['ao', 4, 2] }, say: [
      ['truong', 'Căn cứ của chúng nằm sau Phố Đổ Nát. Phá vòng vây của Lính Thép để mở đường.']], end: [
      ['ni', 'Bát cơm vẫn còn trên bàn. Đèn vẫn sáng. Họ không chạy đi đâu cả, sư phụ. Họ chỉ... thôi không ở đây nữa.']] },
    { id: 'b5', n: 'Những thẻ tên', d: 'Thu thẻ tên từ quái ở Phố Đổ Nát.', t: 'collect', map: 'thiet2', it: 'thẻ tên', c: 12, p: .55, auto: 1, rw: RW(4, { da: 8 }), say: [
      ['me', 'Nhặt những thẻ tên trên người máy lại. Tôi muốn biết chúng là ai.']], end: [
      ['ni', 'Lê Bình, đội 3. Trần Sơn, đội 3. Hà My, đội 3... Tất cả đều cùng một đội.'], ['me', 'Đội trưởng là ai?'], ['ni', 'Chỗ này chỉ ghi "Kền Kền". Hình như là tên gọi cho vui.']] },
    { id: 'b6', n: 'Vào căn cứ', d: 'Hạ quái ở Căn Cứ Kền Kền.', t: 'kill', map: 'thiet3', c: 25, auto: 1, rw: RW(5, { no: 2 }), say: [
      'Loa phóng thanh trong căn cứ rè rè điểm danh. Từng cái tên được đọc lên. Từng cỗ máy đáp: "Có mặt."', ['ni', 'Sư phụ, con muốn khóc mà không biết vì ai.']], end: [
      ['kenken', 'Kẻ nào phá hàng ngũ của ta? Đội 3, vào vị trí! Hôm nay không ai được chết nữa!']] },
    { id: 'b7', n: 'Đại Tá Kền Kền', d: 'Đánh bại Đại Tá Kền Kền.', t: 'boss', boss: 'kenken', c: 1, auto: 1, rw: { tn: 360000, gold: 25000, star: 1, gem: 10 }, say: [
      ['me', 'Hắn bắn rất xa. Bay lên để né rồi áp sát.']] },
    { id: 'b8', n: 'Điểm danh lần cuối', d: 'Nói chuyện với Đại Tá Kền Kền ở căn cứ.', t: 'find', who: 'kenken', map: 'thiet3', x: .8, rw: RW(5.4, { gem: 6 }), say: [
      ['kenken', 'Bắn đi. Ta mệt rồi.'], ['me', 'Đội 3 mất khi nào?'],
      ['kenken', 'Mười hai năm trước. Ta cho họ nghỉ phép ở Phố số 9. Một ngôi sao tắt, và ta còn lại một mình với danh sách điểm danh.'],
      ['kenken', 'Có một giọng nói bảo ta: gom ngọc về, Băng Đế sẽ ước họ sống lại. Giọng nói đó dịu lắm. Nó biết tên từng người lính của ta.'],
      ['?', 'ken', [['Đọc tên họ cho tôi nghe', ['Đại Tá đọc hết danh sách. Lần này không cỗ máy nào đáp lại. Ông gấp tờ giấy, gập làm tư, cất vào ngực áo.', ['kenken', 'Cảm ơn. Lâu lắm rồi mới có người nghe đến hết.']]], ['Ông đã bắt người vô tội', [['kenken', 'Phải. Ta sẽ mở hết cửa ngục. Rồi ta sẽ ngồi đây, đợi ai tới xử ta thì tới.']]]]],
      ['kenken', 'Ngọc ta nộp cho Băng Đế Hàn Nha ở Băng Tinh rồi. Cẩn thận. Kẻ đó không ác. Vậy nên mới khó đánh.']] },
    { id: 'b9', n: 'Lời khai', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: { tn: 200000, gold: 15000, no: 2 }, say: [
      ['me', 'Mười hai năm trước một ngôi sao tắt. Cả một khu phố biến mất. Già có biết chuyện đó không?'], 'Già Làng đánh rơi chén trà.',
      ['truong', 'Ta... có nghe.'], ['truong', 'Mỗi khi Rồng Mây ban một điều ước nhỏ, nó chỉ vay ánh sáng của sao, ít lâu sao lại sáng. Nhưng một điều ước lớn, như gọi người chết về, sẽ đốt hẳn một ngôi sao. Và mọi thứ ngôi sao ấy soi xuống cũng tắt theo.'],
      ['me', 'Mười hai năm trước, ai đã ước?'], ['truong', 'Băng Tinh lạnh lắm. Mặc ấm vào, chuyến này dài đấy.']] },
  ] },
  { n: 'Mùa đông ngủ quên', d: 'Một hành tinh đóng băng vì tình thương.', q: [
    { id: 'c1', n: 'Bầy sói trắng', d: 'Hạ quái ở Đèo Tuyết Trắng.', t: 'kill', map: 'bang1', c: 45, auto: 1, rw: { tn: 2e6, gold: 40000, da: 18, gear: ['gang', 6, 2] }, say: [
      ['truong', 'Đèo Tuyết Trắng là cửa ngõ Băng Tinh. Sói ở đó tấn công ngay khi thấy người.']], end: [
      ['ni', 'Bầy sói này đeo vòng cổ. Chúng từng là chó nhà, sư phụ ạ.']] },
    { id: 'c2', n: 'Cô bé trong tuyết', d: 'Tìm bóng người ở Đèo Tuyết Trắng.', t: 'find', who: 'suong', map: 'bang1', x: .66, rw: RW(6, { hat: 10 }), say: [
      ['suong', 'Suỵt. Đừng nói to, mọi người đang ngủ.'], ['me', 'Mọi người nào?'],
      ['suong', 'Cả hành tinh. Vua bảo ngủ một giấc là hết bệnh. Em là người gác, em được thức.'], ['ni', 'Bạn gác bao lâu rồi?'],
      ['suong', 'Em không biết. Em đếm tới ba nghìn mùa trăng rồi quên mất.'], ['suong', 'Nếu anh chị gặp vua, nói giúp em là em buồn ngủ rồi. Nhưng em sợ ngủ thì không ai gác.']] },
    { id: 'c3', n: 'Rèn tới cùng', d: 'Có một món trang bị đạt +5.', t: 'plus', c: 5, at: 'ren', rw: { tn: 2.4e6, gold: 50000, da: 25 }, say: [
      ['me', 'Lớp băng này cứng hơn thép. Phải về hỏi bác Đe.'], ['ren', 'Băng cổ à? Đồ thường không xuyên nổi. Rèn một món lên +5 rồi hãy đi.']], end: [
      ['ren', 'Được rồi đấy. Con này, ta kể con nghe một chuyện, coi như ta nói mê.'], ['ren', 'Lần đầu ta nghe tiếng sao ngân là đêm trước ngày Phố số 9 biến mất. Đêm đó, ở đàn triệu rồng làng mình, có người thắp đủ bảy viên.']] },
    { id: 'c4', n: 'Mặt hồ nói dối', d: 'Hạ quái ở Hồ Gương.', t: 'kill', map: 'bang2', c: 55, auto: 1, rw: { tn: 9.6e6, gold: 80000, gear: ['quan', 7, 2] }, say: [
      ['me', 'Có người ở đàn triệu rồng làng mình. Già ơi...'], ['ni', 'Sư phụ, mình cứ đi tiếp đã. Có những câu hỏi phải để người ta tự trả lời.'], 'Hồ Gương giam những linh hồn không tỉnh được. Giải thoát cho họ.'], end: [
      ['ni', 'Nhìn xuống băng đi sư phụ.'], 'Dưới mặt hồ là hàng nghìn người đang ngủ. Tay họ nắm tay nhau.'] },
    { id: 'c5', n: 'Ký ức trong băng', d: 'Thu ký ức băng từ quái ở Hồ Gương.', t: 'collect', map: 'bang2', it: 'ký ức băng', c: 14, p: .5, auto: 1, rw: RW(7.4, { da: 15 }), say: [
      ['me', 'Mỗi linh hồn mang một mảnh ký ức. Ghép lại xem chuyện gì đã xảy ra.']], end: [
      { cin: 'c_bang' }, 'Các mảnh ghép lại. Một trận dịch. Một vị vua trẻ quỳ bên giường em gái. Một giọng nói dịu dàng: "Cứ giữ họ như vậy. Rồi ta sẽ cho ngươi một điều ước."',
      ['ni', 'Bé Sương là em gái của vua.'], ['me', 'Giọng nói đó cũng chính là kẻ đã nói với Kền Kền.']] },
    { id: 'c6', n: 'Cửa cung', d: 'Hạ quái ở Cung Hàn Nha.', t: 'kill', map: 'bang3', c: 30, auto: 1, rw: RW(8, { tri: 1 }), say: [
      ['ni', 'Sư phụ có thấy con lạ không? Càng gần ngọc, tay con càng sáng.'], ['?', 'ni1', [['Con là con thôi', [['ni', 'Vâng. Con cũng nghĩ thế. Con chỉ muốn nghe sư phụ nói.']]], ['Con giấu ta chuyện gì?', [['ni', 'Con không giấu. Con không nhớ. Khi nào nhớ con sẽ nói với sư phụ đầu tiên.']]]]]], end: [
      ['bangde', 'Các ngươi mang hơi ấm vào cung ta. Có biết hơi ấm giết người ở đây không?']] },
    { id: 'c7', n: 'Băng Đế Hàn Nha', d: 'Đánh bại Băng Đế Hàn Nha.', t: 'boss', boss: 'bangde', c: 1, auto: 1, rw: { tn: 3.6e7, gold: 160000, star: 1, gem: 15 }, say: [
      ['me', 'Băng Đế càng mất máu càng đánh nhanh. Giữ chiêu mạnh cho đoạn cuối.']] },
    { id: 'c8', n: 'Gọi dậy', d: 'Nói chuyện với Băng Đế ở Cung Hàn Nha.', t: 'find', who: 'bangde', map: 'bang3', x: .8, rw: RW(8.4, { gem: 8 }), say: [
      ['bangde', 'Nếu băng tan, dịch bệnh sẽ quay lại. Ta sẽ phải nhìn họ chết lần nữa.'], ['me', 'Sương nhờ tôi nói với ngài: con bé buồn ngủ rồi.'],
      'Vị vua quay mặt đi. Trên má ông, lần đầu sau ba nghìn mùa trăng, có một giọt nước chưa kịp đóng băng.',
      ['ni', 'Bệnh của họ hết lâu rồi ạ. Con nghe được. Tim họ đập đều lắm. Chỉ có ngài là chưa hết sợ.'],
      ['?', 'bang', [['Hãy để họ thức dậy', [['bangde', 'Vậy ở lại đây với ta một lát. Ta không muốn thức họ dậy một mình.']]], ['Ngài hãy ngủ, tôi sẽ gác', [['bangde', 'Ngươi thật kỳ lạ. Đã lâu không ai hỏi ta có mệt không.']]]]],
      ['bangde', 'Kẻ hứa với ta điều ước tên là Hắc Diệu. Hắn ở Đền Thất Tinh, trong Hư Không. Hắn không cần ngọc để ước cho ai cả. Hắn muốn ước cho trời không còn sao.']] },
    { id: 'c9', n: 'Người thắp đàn', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: { tn: 1.6e7, gold: 90000, tri: 2 }, say: [
      ['me', 'Hắc Diệu là ai? Và mười hai năm trước, ai đã thắp đàn ở làng mình?'],
      ['truong', 'Là ta.'], ['truong', 'Năm ấy hạn hán. Trẻ con trong làng lần lượt lả đi. Ta thắp đủ bảy viên và ước. Mưa xuống ngay đêm đó. Ta đã khóc vì mừng.'],
      ['truong', 'Đến sáng, học trò ta là Minh Dạ chạy về, báo rằng Phố số 9 không còn nữa. Em gái nó tên An, hôm đó lên phố mua vở.'],
      ['truong', 'Nó hỏi ta: thầy đã đổi em con lấy gì? Ta không trả lời được. Từ đó nó tự gọi mình là Hắc Diệu.'],
      ['?', 'gia', [['Già đã cứu cả làng', [['truong', 'Đừng tha cho ta dễ thế. Ta đã tự nói câu ấy mười hai năm, mà có ngủ được đâu.']]], ['Sao già giấu con?', [['truong', 'Vì ta hèn. Ta muốn được con gọi một tiếng già thêm vài hôm nữa.']]]]],
      ['ni', 'Con không giận ông đâu. Con vẫn ở đây mà.'], 'Không ai hiểu vì sao đứa trẻ lại nói câu đó.'] },
    { id: 'c10', nw: 1, n: 'Cái tên trong điều ước', d: 'Nói chuyện với Bác Đe ở lò rèn.', t: 'talk', at: 'ren', rw: RW(8.6, { da: 25, gem: 10 }), say: [
      ['ren', 'Ông ấy kể rồi hả? Kể hết chưa?'], ['me', 'Già ước cho làng sống. Rồi mưa xuống.'],
      'Bác Đe đặt búa xuống. Lần đầu tiên lò rèn im tiếng.',
      ['ren', 'Ông ấy không ước cho làng đâu con. Ta đứng ngay sau lưng, ta nghe rõ từng chữ. Ông ấy ước cho một đứa trẻ. Mưa chỉ là để đứa ấy có nước uống.'],
      ['ren', 'Đứa ấy bốn tuổi. Cha mẹ nhường hết phần nước cho nó rồi mất trước nó hai hôm. Đêm đó nó tắt thở trên tay ông. Ông đọc tên nó ba lần, cho Rồng Mây nghe thật rõ.'], { cin: 'c_dan' },
      ['me', '...Bác đừng nói tên ra.'], ['ren', 'Ừ. Con biết tên ấy rồi mà.'],
      'Vậy là ngôi sao gọi đúng tên bạn, vì nó đã nghe cái tên ấy từ mười hai năm trước.',
      ['?', 'ten', [['Vậy Phố số 9 tắt vì con', [['ren', 'Vì một ông già không chịu nổi việc chôn thêm một đứa trẻ. Con lúc ấy có biết gì đâu.'], ['ren', 'Nhưng ta biết con sẽ không nghe lọt câu đó. Nên cầm lấy búa, gõ với ta một lúc đi.']]], ['Con không xin được sống như thế', [['ren', 'Không ai xin được sinh ra cả. Có điều đã sống rồi thì sống cho ra tiếng.'], 'Bác gõ một nhát vào đe. Tiếng ngân rất dài, giống tiếng người thở.']]]],
      ['ni', 'Sư phụ ơi. Người ta trả giá đắt như vậy cho sư phụ, thì sư phụ phải ăn nhiều vào nhé.']] },
  ] },
  { n: 'Người học trò cũ', d: 'Hắn không muốn một điều ước. Hắn muốn không ai còn ước được nữa.', q: [
    { id: 'd1', n: 'Vượt Hư Không', d: 'Hạ quái ở Quần Đảo Trôi.', t: 'kill', map: 'hu1', c: 55, auto: 1, rw: { tn: 2e8, gold: 300000, gear: ['ao', 9, 3] }, say: [
      ['truong', 'Phi thuyền đã đủ sức vào Hư Không. Đi qua Quần Đảo Trôi để tìm lối tới ngôi đền.'], ['truong', 'Nếu gặp nó... nói với nó là ta vẫn để phần cơm.']], end: [
      ['ni', 'Mấy hòn đảo này là mảnh của Phố số 9. Có cửa sổ xanh kìa, sư phụ.']] },
    { id: 'd2', n: 'Cái bóng thời trẻ', d: 'Tìm bóng người ở Quần Đảo Trôi.', t: 'find', who: 'da', map: 'hu1', x: .6, rw: RW(9, { hat: 12 }), say: [
      'Một thiếu niên ngồi bên mép đảo, chân đung đưa trên khoảng không. Người cậu ta trong suốt.',
      ['da', 'Anh chị có thấy em gái tôi không? Nó cao chừng này, cầm một quyển vở bìa đỏ.'], ['me', 'Cậu là Minh Dạ?'],
      ['da', 'Tôi là phần mà hắn bỏ lại. Hắn bảo giữ tôi thì không làm nổi việc.'], ['da', 'Hắn định đốt hết các vì sao. Không còn sao, sẽ không ai phải trả giá cho điều ước của người khác nữa. Nghe cũng đúng, phải không?'],
      ['?', 'da1', [['Nghe đúng, nhưng vẫn sai', [['da', 'Vậy anh chị nói cho hắn biết chỗ sai. Tôi nghĩ mãi không ra.']]], ['Vậy thì ai soi đường về?', [['da', '...Em gái tôi sợ tối lắm. Sao hắn lại quên được nhỉ.']]]]]] },
    { id: 'd9', nw: 1, n: 'Bếp lửa giữa trời', d: 'Gặp Hạ Vũ ở Quần Đảo Trôi.', t: 'find', who: 'vu', map: 'hu1', x: .34, rw: RW(9.3, { hat: 15, gem: 10 }), say: [
      'Trên một mảnh vỉa hè trôi giữa Hư Không, Hạ Vũ nhóm bếp bằng ván cửa sổ xanh.',
      ['vu', 'Ngồi đi. Chỗ này ngày xưa là quán chè. Tôi nợ bà chủ hai nghìn.'], ['ni', 'Chị để con trả cho. Con có một cái vỏ kẹo.'],
      ['vu', 'Tôi hỏi khắp nơi rồi, không ai biết đêm đó kẻ nào đã ước. Tôi chỉ muốn nhìn mặt người được sống. Tôi không định làm gì đâu. Chắc thế.'],
      'Lửa nổ lách tách. Đứa trẻ nắm lấy tay áo bạn.',
      ['?', 'that', [['Người đó là tôi', ['Hạ Vũ không nói gì. Ấm nước sôi, rồi cạn, rồi cháy khét.', ['vu', 'Mẹ tôi hay nói, ăn hết phần người khác nhường thì phải lớn cho đàng hoàng.'], ['vu', 'Đi đi. Đêm nay tôi không nhìn mặt cậu được.']]], ['Im lặng', [['vu', 'Sao tự nhiên cậu im thế? Khói vào mắt à?'], ['me', 'Ừ. Khói.'], ['ni', 'Sư phụ, khói thổi hướng kia mà.'], 'Hạ Vũ nhìn làn khói, rồi nhìn bạn, rất lâu.']]]]] },
    { id: 'd3', n: 'Đỉnh tháp', d: 'Vượt tầng 25 Tháp Vô Tận.', t: 'tower', c: 25, rw: { tn: 2.4e8, gold: 350000, da: 40, gem: 20 }, say: [
      ['da', 'Sức ép trong đền sẽ nghiền nát anh chị. Ngày xưa thầy bắt tôi leo tới tầng 25 rồi mới cho vào. Anh chị cũng nên vậy.']], end: [
      ['truong', 'Minh Dạ cũng dừng đúng ở tầng này. Nó khắc tên hai anh em lên tường. Con có thấy không?'], ['me', 'Con thấy. Bên dưới còn một dòng: "Thầy nợ An một que kem."']] },
    { id: 'd4', n: 'Trang vở bìa đỏ', d: 'Thu trang vở từ quái ở Phế Tích Sao.', t: 'collect', map: 'hu2', it: 'trang vở', c: 16, p: .5, auto: 1, rw: RW(10, { da: 25 }), say: [
      ['ni', 'Phế Tích Sao chắn trước ngôi đền. Gió ở đó cuốn theo rất nhiều giấy.']], end: [
      'Nét chữ trẻ con: "Bài văn: Ước mơ của em. Em không ước gì cả. Anh em bảo điều ước nào cũng lấy của ai đó. Em chỉ muốn anh cười nhiều hơn."',
      ['ni', 'Sư phụ, giữ kỹ mấy trang này nhé. Có người cần đọc.']] },
    { id: 'd5', n: 'Phế tích cuối cùng', d: 'Hạ quái ở Phế Tích Sao.', t: 'kill', map: 'hu2', c: 65, auto: 1, rw: { tn: 9.6e8, gold: 600000, gear: ['gang', 10, 3] }, say: [
      ['me', 'Mở đường tới đền thôi.']], end: [['ni', 'Có người đứng chờ mình ở phía trước. Chị ấy cầm súng đúng chiều rồi.']] },
    { id: 'd6', n: 'Họng súng', d: 'Gặp Hạ Vũ ở Phế Tích Sao.', t: 'find', who: 'vu', map: 'hu2', x: .8, rw: RW(10.4, { gem: 15 }), say: [
      ['vu', 'Đưa ngọc đây.'], ['me', 'Hạ Vũ.'],
      ['vu', 'Cậu đã nói thật với tôi bên bếp lửa. Vì thế tôi mới đứng trước mặt cậu, không phải sau lưng.', 'that', 0],
      ['vu', 'Giọng nói đó kể cho tôi nghe rồi. Người được sống là cậu. Cậu ngồi ăn chè với tôi mà không nói một câu.', 'that', 1], ['me', 'Tôi sợ. Tôi xin lỗi.', 'that', 1],
      ['vu', 'Cậu từng hứa sẽ giúp tôi. Giờ là lúc đó.', 'vu2', 0], ['vu', 'Cậu từng bảo điều ước nào cũng có giá. Cậu chính là cái giá đó, buồn cười nhỉ.', 'vu2', 1],
      ['vu', 'Hắn hứa trả lại Phố số 9 cho tôi trước khi tắt hết sao. Một ngày thôi cũng được. Tôi muốn về nhà ăn một bữa cơm.'],
      ['ni', 'Chị Vũ, nếu chị cần một ngôi sao, chị lấy con đi.'], ['vu', 'Cái gì?'],
      ['ni', 'Con nhớ ra rồi. Con không phải người. Con là viên thứ bảy. Con rơi xuống cạnh sư phụ, thấy sư phụ ngủ ngon quá nên con thử làm người một hôm.'],
      'Họng súng run lên, rồi hạ xuống.', ['vu', 'Tôi săn ngọc mười hai năm. Tôi suýt bắn vào một đứa trẻ. Đêm đó cậu cũng chỉ là một đứa trẻ.'],
      ['?', 'vu3', [['Về với chúng tôi đi', [['vu', 'Ừ. Lần này cậu hỏi, tôi đi.']]], ['Cậu tự chọn đường', [['vu', 'Tôi chọn rồi. Tôi giữ phía sau cho cậu. Không ai qua được đây đâu.']]]]]] },
    { id: 'd7', n: 'Hắc Diệu', d: 'Đánh bại Hắc Diệu.', t: 'boss', boss: 'hacdieu', c: 1, auto: 1, rw: { tn: 4e9, gold: 1500000, star: 1, gem: 50 }, say: [
      ['ni', 'Sư phụ có sợ con biến mất không?'], ['me', 'Có.'], ['ni', 'Con cũng thế. Vậy mình đánh cho thắng nhé.']], end: [
      ['hacdieu', 'Ngươi thắng thì sao? Ngày mai lại có kẻ khác thắp đàn. Lại có một khu phố biến mất. Lại có một đứa em không về.'],
      ['me', 'Có thứ này của anh.'], 'Hắc Diệu nhận quyển vở bìa đỏ. Hắn đọc rất chậm. Đến dòng cuối, hắn cười, và vì đã lâu không cười nên trông giống như khóc.',
      ['hacdieu', 'Nó viết sai chính tả hai lỗi. Con bé này.'],
      ['hacdieu', 'Còn ngươi... ta biết ngươi là ai. Mười hai năm ta tìm cách ghét ngươi. Mà ngươi lại đi nhặt vở cho em ta.'], ['hacdieu', 'Cái bóng của ta bảo ngươi biết chỗ sai. Nói đi.', 'da1', 0], ['me', 'Anh tắt hết sao để không ai mất em gái nữa. Nhưng An đâu có muốn trời tối.', 'da1', 0], ['hacdieu', 'Cái bóng của ta kể, ngươi hỏi ai sẽ soi đường về. Con bé sợ tối. Ta quên mất. Sao ta lại quên được.', 'da1', 1]] },
    { id: 'd8', n: 'Để phần cơm', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: { tn: 4e9, gold: 2000000, gem: 77 }, say: [
      { cin: 'c_com' }, ['', 'Đêm ấy, có một người đứng ngoài cổng làng rất lâu. Rồi cửa nhà Già Làng mở ra.', 'phim', 0], 'Sáng hôm sau, trên mâm cơm nhà Già Làng có ba cái bát. Một cái để không, sạch và khô.',
      ['truong', 'Các vì sao đã sáng lại, con ạ. Ta tưởng thế là xong.'], ['ni', 'Chưa xong đâu ông. Trên trời vẫn còn một vết nứt. Con nghe gió lùa qua đó.'],
      ['truong', 'Đêm qua biển rút ra xa. Dưới đáy có ánh sáng lạ. Phi thuyền giờ lặn được tới Hải Tinh rồi. Nếu có ai biết về vết nứt, thì đó là Long Vương.']] },
  ] },
  { n: 'Tiếng gọi dưới sâu', d: 'Biển nhớ điều mà bầu trời muốn quên.', q: [
    { id: 'e1', n: 'Vườn San Hô', d: 'Hạ quái ở Vườn San Hô.', t: 'kill', map: 'hai1', c: 60, auto: 1, rw: { tn: 6e9, gold: 2500000, gem: 20 }, say: [
      ['ni', 'Dưới biển cũng có sao kìa sư phụ. Sao biển.'], ['me', 'Con vừa nói đùa đấy à?'], ['ni', 'Con đang tập làm người.']], end: [
      ['ni', 'Có ai đang hát. Nghe như ru em.']] },
    { id: 'e2', n: 'Bà Ốc bán bài hát', d: 'Tìm người đang hát ở Vườn San Hô.', t: 'find', who: 'oc', map: 'hai1', x: .55, rw: RW(11.2, { hat: 15 }), say: [
      ['oc', 'Mua ốc không? Mỗi con ốc giữ một bài hát. Bài nào cũng của người đã khuất.'], ['me', 'Bà lấy ở đâu ra nhiều vậy?'],
      ['oc', 'Biển nhặt đấy. Mỗi lần một ngôi sao cháy hết, tro của nó rơi xuống đây, mang theo tiếng của những người nó từng soi.'],
      ['oc', 'Vỏ ốc bị lũ dưới Vực Sáng cướp mất nhiều lắm. Mang về cho ta, ta sẽ mở cửa Long Cung.']] },
    { id: 'e3', n: 'Vực không đáy', d: 'Hạ quái ở Vực Sáng.', t: 'kill', map: 'hai2', c: 70, auto: 1, rw: { tn: 1.2e10, gold: 4000000, gear: ['bua', 11, 3], gem: 20 }, say: [
      ['oc', 'Càng xuống sâu càng sáng. Lạ nhỉ? Đó là ánh sáng của những ngôi sao đã tắt.']] },
    { id: 'e4', n: 'Vỏ ốc biết hát', d: 'Thu vỏ ốc từ quái ở Vực Sáng.', t: 'collect', map: 'hai2', it: 'vỏ ốc', c: 18, p: .5, auto: 1, rw: RW(11.5, { da: 30 }), say: [
      ['ni', 'Sư phụ áp tai vào thử đi. Con này hát bài về cửa sổ xanh.']], end: [
      ['oc', 'Đủ rồi. Con ốc này cho cháu. Giọng một bé gái đang đọc bài văn. Cháu biết phải đưa cho ai mà.'], ['me', 'Vâng. Cháu biết.']] },
    { id: 'e5', n: 'Thềm Long Cung', d: 'Hạ quái ở Long Cung.', t: 'kill', map: 'hai3', c: 35, auto: 1, rw: RW(11.8, { tri: 2 }), say: [
      ['oc', 'Long Vương canh ngọc từ trước khi có làng. Ông ấy từng tin loài người. Đúng một lần.']], end: [
      ['longvuong', 'Lại một con người, lại mang theo một ngôi sao. Lần trước cũng bắt đầu y như thế này.']] },
    { id: 'e6', n: 'Long Vương Hải Uyên', d: 'Đánh bại Long Vương Hải Uyên.', t: 'boss', boss: 'longvuong', c: 1, auto: 1, rw: { tn: 3e10, gold: 8000000, star: 1, gem: 60 }, say: [
      ['me', 'Phải thắng thì ông ấy mới chịu nghe.']] },
    { id: 'e7', n: 'Điều ước đầu tiên', d: 'Nói chuyện với Long Vương ở Long Cung.', t: 'find', who: 'longvuong', map: 'hai3', x: .8, rw: RW(12, { gem: 25 }), say: [
      ['longvuong', 'Ngươi đánh như kẻ đang trả nợ. Được. Ta kể.'],
      ['longvuong', 'Thuở đầu trời có tám ngôi sao. Người canh sao đời thứ nhất có một đứa con ốm nặng. Rồng Mây thương tình, ban cho ông ta điều ước đầu tiên của thế gian.'], { cin: 'c_khoai' },
      ['longvuong', 'Đứa bé sống. Ngôi sao thứ tám cháy hết. Chỗ nó từng đứng thành một cái lỗ, và cái lỗ ấy biết đói. Còn ánh sáng của nó vỡ làm mười màu, rơi khắp nơi. Người đời nhặt được, gọi là mười hệ.'], ['me', 'Một người già. Một đứa trẻ sắp chết. Giống hệt làng con.'], ['longvuong', 'Phải. Nó chỉ có đúng một câu chuyện, và nó kể đi kể lại cho đến khi có người dừng.'],
      ['longvuong', 'Nó không có mặt nên gọi là Vô Ảnh. Nó tìm người đang đau, nói bằng giọng dịu dàng nhất, dỗ họ ước. Mỗi ngôi sao cháy, nó lớn thêm một chút.'],
      ['me', 'Kền Kền. Băng Đế. Minh Dạ. Hạ Vũ. Và cả Già Làng.'], ['longvuong', 'Và sắp tới là ngươi. Nó sẽ hỏi ngươi về đứa trẻ kia.'],
      ['?', 'long', [['Tôi sẽ không ước', [['longvuong', 'Ai cũng nói thế khi chưa mất gì.']]], ['Tôi không biết nữa', [['longvuong', 'Ngươi là người đầu tiên trả lời thật. Có lẽ lần này sẽ khác.']]]]]] },
    { id: 'e8', n: 'Lời hẹn với biển', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: { tn: 1e10, gem: 100 }, say: [
      ['truong', 'Vô Ảnh... Vậy ra đêm hạn hán ấy, giọng nói bảo ta thắp đàn không phải của Rồng Mây.'],
      ['hacdieu', 'Cũng không phải của em tôi. Mười hai năm tôi nghe nó gọi tôi là anh.'], 'Người mặc áo choàng đen đặt con ốc lên bàn. Căn nhà nhỏ có tiếng một bé gái đọc bài. Hai thầy trò ngồi nghe, không ai lau mắt cho ai.',
      ['truong', 'Con từng bảo ta đã cứu cả làng. Bác Đe nói cho con rồi, phải không? Ta chỉ cứu một đứa.', 'gia', 0], ['truong', 'Con từng hỏi sao ta giấu. Bác Đe nói nốt cho con rồi, phải không?', 'gia', 1],
      ['me', 'Con chưa cảm ơn già. Con cũng chưa giận xong. Hai thứ đó con để cạnh nhau được không?'], ['truong', 'Được. Ta cũng để thế mười hai năm nay.'],
      ['truong', 'Đi thôi. Lần này ta đi cùng con. Cả nó nữa. Cả làng.']] },
  ] },
  { n: 'Vết nứt trên trời', d: 'Muốn vá trời thì phải có kim, và một sợi chỉ không đứt.', q: [
    { id: 'f1', n: 'Lên Biển Mây', d: 'Hạ quái ở Biển Mây.', t: 'kill', map: 'troi1', c: 60, auto: 1, rw: RW(12, { gem: 25, gear: ['giay', 11, 3] }), say: [
      ['ni', 'Đây là nhà cũ của con. Sư phụ đi khẽ thôi, mây dễ thức giấc lắm.'], ['me', 'Con có nhớ nhà không?'], ['ni', 'Có. Nhưng ở đây không ai nấu khoai.']], end: [
      ['hacdieu', 'Ngươi chậm quá. Ta dọn xong nửa kia rồi.']] },
    { id: 'f2', n: 'Kẻ thù cũ', d: 'Gặp Hắc Diệu ở Biển Mây.', t: 'find', who: 'hacdieu', map: 'troi1', x: .7, rw: RW(12, { no: 3 }), say: [
      ['hacdieu', 'Đừng nhìn ta như thế. Ta không làm việc này vì ngươi.'], ['hacdieu', 'Vô Ảnh không chết vì bị đánh. Nó là cái lỗ. Muốn vá thì phải có chỉ.'],
      ['hacdieu', 'Ở Biển Mây có những sợi sáng còn sót của ngôi sao thứ tám. Gom lại, đem cho lão thợ rèn cứng đầu làng ta... làng ngươi.'],
      ['?', 'hac', [['Làng ta. Nói đúng rồi đấy', [['hacdieu', '...Đi đi. Bụi bay vào mắt ta.']]], ['Tôi vẫn chưa tha cho anh', [['hacdieu', 'Tốt. Ta cũng chưa. Vậy là có hai người trông chừng ta.']]]]]] },
    { id: 'f3', n: 'Sợi sáng', d: 'Thu sợi sáng từ quái ở Biển Mây.', t: 'collect', map: 'troi1', it: 'sợi sáng', c: 20, p: .5, at: 'ren', rw: RW(12, { da: 40 }), say: [
      ['ni', 'Sợi nào ấm là sợi thật. Sợi lạnh là của nó giăng ra đấy.']], end: [
      ['ren', 'Mang cho ta chỉ, còn kim thì ta rèn từ gì đây?'], ['ren', 'À. Ta còn giữ mảnh sao đầu tiên con mang tới. Hóa ra ta để dành ba mươi năm tay nghề cho đúng hôm nay.'], 'Tiếng búa vang suốt đêm. Lần này bác Đe không dặn ai giữ bí mật.'] },
  ] },
  { n: 'Mười màu của Khoai', d: 'Ngôi sao thứ tám không mất. Nó chỉ bị chia nhỏ, và được giữ ấm ở mười nơi.', q: [
    { id: 'h1', nw: 2, n: 'Chỉ trắng', d: 'Nói chuyện với Bác Đe ở lò rèn.', t: 'talk', at: 'ren', rw: RW(12, { da: 30, gem: 15 }), say: [
      'Trời chưa sáng. Cây kim đã xong, nằm nguội trên đe. Dưới chân bác Đe là một đống chỉ đứt.',
      ['ren', 'Xâu bảy lần, đứt cả bảy. Con nhìn sợi chỉ này đi. Nó bạc phếch. Nó quên mất mình từng màu gì rồi.'],
      ['truong', 'Long Vương nói ánh sáng của ngôi sao thứ tám vỡ làm mười màu. Ta cứ tưởng mười hệ là để đánh nhau.'], ['me', 'Con cũng tưởng thế. Con đánh nhau bằng hệ {HE} suốt từ hồi rời làng.'],
      ['ren', 'Tay con ám màu {HE} rồi đấy. Đứng gần cái gì lâu thì giống cái đó.'], 'Bác Đe tháo cây búa cũ khỏi móc treo. Dưới lớp gỉ có một vệt vàng ấm.',
      ['ren', 'Màu Kim ở đây này. Ông nội ta để lại cho cha ta, cha ta để lại cho ta. Tưởng để dành cho con trai. Thôi, cầm lấy.'],
      ['?', 'bua', [['Bác giữ lại một mảnh đi', [['ren', 'Ừ nhỉ. Cái cán thì sao trời dùng làm gì. Ta giữ cái cán.']]], ['Con sẽ trả bác bằng cả bầu trời', [['ren', 'Nói nghe kêu lắm. Trả ta bữa cơm là được rồi.']]]]],
      ['ren', 'Còn chín màu nữa. Đừng tìm ở chỗ người ta đánh nhau. Tìm ở chỗ người ta giữ ấm cho nhau.']] },
    { id: 'h2', nw: 2, n: 'Hai màu chạm nhau', d: 'Gây phản ứng giữa hai hệ. Đánh quái bằng một hệ, rồi đánh tiếp bằng chiêu hệ khác (phím Q đổi bộ chiêu).', t: 'rx', c: 12, auto: 1, rw: RW(12, { gem: 20, tri: 1 }), say: [
      ['ni', 'Sư phụ, màu đứng một mình thì im re. Hai màu chạm nhau mới kêu. Con nghe được.'], ['me', 'Kêu như thế nào?'], ['ni', 'Băng với lửa thì xèo. Đất với gió thì ù. Sét với vàng thì keng. Sư phụ thử đi, con ngồi nghe cho.']], end: [
      ['ni', 'Con ghép được rồi. Mười hai tiếng, nghe liền nhau thì thành tiếng cười.'], ['me', 'Của ai?'], ['ni', 'Của anh Khoai.'], 'Đứa trẻ nói câu đó rất tự nhiên, như nhắc tới một người anh đi làm xa.'] },
    { id: 'h3', nw: 2, n: 'Màu của bếp', d: 'Gặp Hạ Vũ ở Phố Đổ Nát.', t: 'find', who: 'vu', map: 'thiet2', x: .5, rw: RW(12, { hat: 20, gem: 15 }), say: [
      'Bếp nhà Hạ Vũ vẫn đỏ. Nồi canh trên đó đã cạn từ mười hai năm trước.',
      ['vu', 'Lửa này mẹ tôi nhóm trưa hôm đó. Tôi về châm củi mỗi tháng một lần. Tôi cứ tưởng nó cháy được là nhờ tôi chăm.'], ['ni', 'Nó cháy vì nó là màu Hỏa của anh Khoai. Nhưng nó ở lại là nhờ chị chăm.'],
      ['?', 'bep', [['Tôi chỉ xin một mồi lửa thôi', [['vu', 'Ừ. Lửa thì chia mãi không hết, có mà ngốc mới giữ một mình. Tôi ngốc mười hai năm rồi.']]], ['Lấy rồi, bếp sẽ tắt chứ?', [['vu', 'Tắt thì tôi nhóm lại. Lần này tôi nhóm. Có gì mà sợ.'], 'Cô nói vậy, nhưng tay cầm que diêm run lắm.']]]],
      ['kenken', 'Xin lỗi, cửa không khóa. Ta nghe nói các người đi gom màu.'], 'Đại Tá đặt lên bàn một cái điện đài cũ. Nó vẫn kêu rè rè, dù chẳng có pin.',
      ['kenken', 'Màu Lôi. Điện đài của Đội 3. Đêm nào ta cũng mở nghe tiếng rè cho đỡ vắng.'], ['vu', 'Ông đưa rồi thì đêm nghe gì?'], ['kenken', 'Nghe nói quán chè tầng ba mở cửa tới khuya.'], ['vu', '...Mười giờ đóng. Mười một giờ, nếu ông rửa bát.']] },
    { id: 'h4', nw: 2, n: 'Đứa trẻ đặt tên cho sao', d: 'Tìm người bóc khoai ở Phế Tích Sao.', t: 'find', who: 'lua', map: 'hu2', x: .3, rw: RW(12.1, { hat: 20, gem: 25 }), say: [
      'Giữa phế tích có một đứa trẻ tóc bạc trắng ngồi bóc khoai. Vỏ khoai chất thành đống cao hơn cả nó.',
      ['lua', 'Ngồi đi, đồng nghiệp.'], ['me', 'Đồng nghiệp?'], ['lua', 'Nghề của cậu với tôi là được sống bằng phần của người khác. Tôi làm nghề này lâu hơn cậu một chút. Chừng nghìn năm.'],
      ['me', 'Bà là con của người canh sao đầu tiên.'], ['lua', 'Tôi là Lúa. Tám ngôi trên trời là tôi đặt tên hết. Ngôi mờ nhất tôi thương nhất, nên lấy tên món tôi thích nhất.'],
      ['ni', 'Vậy ngôi thứ bảy bà đặt là gì ạ?'], ['lua', 'Ngôi thứ bảy à? Để nhớ xem. {DT}.'], 'Đứa trẻ tròn mắt.', ['ni', 'Nhưng tên đó con tự chọn mà!'], ['lua', 'Ừ. Thì cháu chọn đúng.'],
      ['me', 'Bà sống với chuyện đó thế nào?'], ['lua', 'Dở lắm. Trăm năm đầu tôi không dám ăn khoai. Trăm năm sau tôi ăn bù. Rồi một hôm tôi nghĩ ra: nó có hỏi tôi sống xứng đáng chưa bao giờ đâu. Nó chỉ hỏi tôi ăn chưa.'],
      ['?', 'lua', [['Tôi vẫn thấy mình mắc nợ', [['lua', 'Thì cứ nợ. Nhưng người ta nhường mình bữa cơm, thì phải ngồi vào mâm mà ăn. Ai lại nhịn đói để trả nợ cơm bao giờ.']]], ['Tôi mệt vì lúc nào cũng phải xứng đáng', [['lua', 'Vậy nghỉ một hôm đi. Tôi gác hộ. Mai xứng đáng tiếp.'], 'Lần đầu tiên sau rất lâu, bạn ngồi xuống mà không nhìn quanh xem có quái hay không.']]]],
      ['lua', 'Cha tôi dựng mười ngọn đèn cho Khoai, dọc phế tích này. Tắt lâu rồi. Cậu thắp lại đi, màu nào nhớ nhà sẽ tự tìm về.']] },
    { id: 'h5', nw: 2, n: 'Mười ngọn đèn', d: 'Thắp mười ngọn đèn ở Phế Tích Sao. Đứng cạnh đèn để thắp.', t: 'lamp', map: 'hu2', c: 10, auto: 1, post: 'c_den', rw: RW(12.2, { gem: 40, da: 30 }), say: [
      ['lua', 'Đi từ trái sang phải cho đỡ mỏi. Nó không thích đèn đâu, thế nào cũng sai bóng tới dập.'], ['ni', 'Bà ơi, sao bà không tự thắp?'], ['lua', 'Tôi thử nghìn năm rồi. Đèn này chỉ người mắc nợ thắp cho người chưa quen mới cháy.']], end: [
      ['lua', 'Đủ mười. Lâu lắm rồi tôi mới thấy bóng mình có màu.']] },
    { id: 'h6', nw: 2, n: 'Mười người giữ màu', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: RW(12.2, { gem: 60, no: 3 }), say: [
      'Tối hôm đó, sân làng đông chưa từng thấy. Ai cũng cầm theo một thứ, và ai cũng ngại đưa ra trước.',
      ['shop', 'Hoa mọc trên băng, màu Mộc. Chị tưới nó bằng nước vo gạo, thế mà sống.'], ['oc', 'Con ốc đầu tiên ta nhặt được. Màu Thủy. Trong này là tiếng mẹ ta.'],
      ['tai', 'Cái còi của tôi. Màu Phong. Thổi nghìn trận rồi, giờ để dành hơi mà thở.'], ['suong', 'Nắm tuyết cuối cùng ạ. Em giữ trong túi mãi mà không tan.'],
      ['truong', 'Nắm đất chỗ ta tìm thấy {TEN}, màu Thổ. Vừa đủ rộng cho một đứa bốn tuổi nằm.'], ['ni', 'Con thì có sẵn trong tay rồi. Màu Quang. Con cho mượn thôi nhé, con còn phải đi vệ sinh ban đêm.'],
      'Còn một màu. Mọi người nhìn quanh. Người mặc áo choàng đen vẫn đứng ngoài cổng.', ['hacdieu', 'Ta có màu Ám. Ta nghĩ chắc các người không cần đến nó.'],
      ['?', 'am', [['Thiếu nó thì sao trời hiện lên bằng gì?', [['hacdieu', '...Ngươi học ở đâu cách nói chuyện khó chịu thế.'], 'Hắn bước qua cổng. Không ai lùi lại.']]  , ['Vào đi, đứng ngoài đó lạnh', [['hacdieu', 'Ta không lạnh.'], ['truong', 'Áo mỏng thế kia mà không lạnh. Vào.'], 'Hắn vào.']]]],
      { cin: 'c_chi' }, ['', 'Mười màu bện vào nhau thành một sợi. Cả làng chia hai đầu ra kéo. Không đứt.', 'phim', 0],
      ['lua', 'Ngày xưa cha tôi làm mọi thứ một mình. Giá mà ông ấy biết gọi người.'], ['truong', 'Ta cũng thế. Giờ học vẫn kịp chứ bà?'], ['lua', 'Kịp. Cậu còn trẻ chán.']] },
  ] },
  { n: 'Những điều không ước', d: 'Không thể thắng nó bằng một điều ước. Chỉ có thể thắng bằng cách thôi ước.', q: [
    { id: 'f4', n: 'Vườn Sao', d: 'Hạ quái ở Vườn Sao.', t: 'kill', map: 'troi2', c: 70, auto: 1, rw: RW(12.3, { gem: 30 }), say: [
      ['hacdieu', 'Kim có rồi, chỉ có rồi. Giờ chỉ còn mỗi việc đi tới chỗ nó.'], ['ni', 'Mỗi cây trong Vườn Sao là một điều ước đã thành thật. Cây nào cũng đẹp. Cây nào dưới gốc cũng có một cái tên.']], end: [
      ['voanh', '{TEN}. Ta là người đầu tiên biết tên ngươi. Ta đã dỗ lão già đọc nó lên. Ngươi sống nhờ ta.'], ['voanh', 'Đứa trẻ ấy sắp tắt rồi. Ta có thể giữ nó lại, như đã giữ ngươi. Chỉ cần ngươi ước.'], ['me', 'Giọng ngươi dịu thật.'], ['voanh', 'Vì ta là giọng của ngươi.']] },
    { id: 'f5', n: 'Rìa vết nứt', d: 'Hạ quái ở Vết Nứt.', t: 'kill', map: 'troi3', c: 40, auto: 1, rw: RW(12.5, { tri: 3 }), say: [
      ['ni', 'Sư phụ, nếu con quay về chỗ cũ, vết nứt sẽ khép lại. Một ngôi sao vá một cái lỗ. Tính ra rất lời.'],
      ['?', 'ni2', [['Ta không tính kiểu đó', [['ni', 'Con biết sư phụ sẽ nói thế. Con hỏi để được nghe thôi.']]], ['Con muốn thế thật à?', [['ni', '...Không. Con muốn lớn lên. Con muốn cao bằng cái cổng làng.']]]]]], end: [
      ['voanh', 'Đến đây. Nhưng trước hết, ta trả cho ngươi một căn phòng.']] },
    { id: 'f9', nw: 1, n: 'Căn phòng cửa sổ xanh', d: 'Bước vào ảo ảnh ở Vết Nứt.', t: 'find', who: 'an', map: 'troi3', x: .5, rw: RW(12.55, { gem: 40 }), say: [
      'Nắng trưa. Tầng ba. Có mùi chè đậu và tiếng rao dưới phố. Phố số 9 còn nguyên, đông nghịt người.',
      ['an', 'Anh chị tìm ai? Anh Dạ em sắp tới đón rồi. Em mua được vở bìa đỏ đây này.'],
      ['voanh', 'Đẹp không? Tất cả những người này, đổi lấy một cái tên. Ngươi ước mình chưa từng được cứu, và họ sẽ về nhà.'], ['voanh', 'Đó không phải điều ước ích kỷ. Đó là trả nợ. Ngươi vẫn muốn trả mà, phải không?'],
      ['?', 'uoc', [['Không', [['voanh', 'Nhìn họ đi rồi hãy nói.']]], ['...Ta ước', [['voanh', 'Ngoan lắm.'], { cin: 'c_toi' }, ['', 'Bạn thấy cánh đồng không có ai nằm. Một ngôi sao nhỏ rơi xuống, gọi tên bạn, đợi tới sáng, rồi tắt.', 'phim', 0], ['me', '...Không. Nó sẽ đợi ta. Nó sẽ đợi cả đêm.'], ['voanh', 'Ngươi rút lại điều ước? Chưa ai rút lại bao giờ!'], ['ni', 'Sư phụ! Con ở ngoài này! Con đang nắm tay sư phụ đây!']]]]],
      ['?', 'an', [['Hỏi bé An: em có muốn thế không?', [['an', 'Em viết trong vở rồi mà. Em không ước gì cả. Ước nào cũng lấy của ai đó.'], ['an', 'Anh chị đừng trả em bằng cách đó. Em không đòi.']]], ['Bước tới cửa sổ, nhắm mắt lại', ['Trong túi bạn, con ốc của Bà Ốc khẽ rung. Một giọng bé gái đọc bài văn, vấp đúng hai chỗ sai chính tả.', ['an', 'Ơ, giọng em mà. Vậy em ở trong đó, chứ không ở đây.'], ['an', 'Anh chị giữ em cẩn thận quá. Cảm ơn nhé.']]]]],
      ['an', 'Nhờ anh chị nói với anh Dạ: em hết sợ tối rồi. Ở đây nhìn đâu cũng thấy sao.'],
      'Căn phòng tan ra như đường trong nước. Cánh cửa sổ xanh khép lại sau cùng, rất nhẹ.',
      ['voanh', 'Ngươi... không trả? Ai cũng muốn trả. Vì sao ngươi không trả?'], ['me', 'Vì họ không đòi ta chết. Họ cần ta nhớ.']] },
    { id: 'f6', n: 'Vô Ảnh', d: 'Đánh bại Vô Ảnh.', t: 'boss', boss: 'voanh', c: 1, auto: 1, rw: RW(12.6, { star: 1, gem: 100 }), say: [
      ['me', 'Nó dùng chiêu của mọi kẻ nó từng dỗ dành. Mình đã thắng từng người rồi. Thắng thêm lần nữa thôi.']], end: [
      ['voanh', 'Đánh nữa đi. Ta là chỗ trống. Chừng nào các ngươi còn thiếu một ai đó, ta còn ở đây.'],
      'Rồi có tiếng bước chân sau lưng bạn. Rất nhiều bước chân.',
      ['kenken', 'Có người đã nghe hết danh sách của ta rồi. Đội 3, giải tán. Các cậu được nghỉ.', 'ken', 0], ['kenken', 'Cửa ngục ta mở hết rồi, tội ta ta nhận rồi. Đội 3, giải tán. Các cậu được nghỉ.', 'ken', 1], ['bangde', 'Ta đã không phải thức họ dậy một mình. Vậy là đủ. Ta thôi giữ họ lại.', 'bang', 0], ['bangde', 'Đêm qua ta đã ngủ, lần đầu sau ba nghìn mùa trăng. Ta thôi giữ họ lại.', 'bang', 1], ['vu', 'Nhà tôi ở tầng ba, cửa sổ xanh. Tôi nhớ được, vậy là đủ.'],
      ['me', 'An nhắn anh: con bé hết sợ tối rồi. Ở đó nhìn đâu cũng thấy sao.'], ['hacdieu', '...An, anh cười rồi đây. Em nhìn xem.'], ['truong', 'Ta nợ một ngôi sao. Ta không xin tha nữa. Ta xin nhớ.'], ['me', 'Tôi sống bằng phần của cả một khu phố. Tôi không ước trả lại. Tôi sẽ sống cho đàng hoàng.'],
      { cin: 'c_va' }, ['', 'Mỗi người buông ra một điều ước. Bác Đe xâu chúng vào sợi chỉ mười màu. Mũi kim đi qua bầu trời, từng mũi, từng mũi một.', 'phim', 0], ['voanh', 'Ấm quá. Hóa ra... các ngươi gọi cái này là...', 'phim', 0], 'Vết nứt khép lại trước khi nó nói hết câu.'] },
    { id: 'f7', n: 'Câu hỏi của Rồng', d: 'Gặp Rồng Mây ở Vết Nứt.', t: 'find', who: 'rong', map: 'troi3', x: .78, rw: RW(12.6, { gem: 100 }), say: [
      ['rong', 'Ta đã nghe nghìn năm điều ước. Lần đầu tiên có người mang tới đây bảy điều không ước.'], ['rong', 'Ngôi sao nhỏ, bầu trời đã lành. Con không cần quay về nữa. Con muốn làm gì?'],
      ['ni', 'Con muốn hỏi sư phụ đã.'],
      ['?', 'ket', [['Về nhà thôi, có khoai nướng', [['ni', 'Khoai thật ạ? Không phải động cơ cháy chứ?'], 'Rồng Mây cười. Cả bầu trời rung lên những đốm sáng.']], ['Con lớn rồi, con tự chọn đi', [['ni', 'Vậy con chọn làm người. Đêm nào nhớ nhà, con sẽ ngước lên nhìn.'], ['rong', 'Và nhà sẽ nhìn lại con.']]]]]] },
    { id: 'f8', n: 'Bầu trời đủ sao', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: RW(12.6, { gem: 177 }), say: [
      { cin: 'c_ket' }, ['', 'Phố số 9 có người dọn về ở. Đầu phố dựng một tấm bia, trên đó không có chữ "mất", chỉ có tên và món mỗi người thích ăn.', 'phim', 0], ['', 'Băng Tinh có mùa xuân. Bé Sương ngủ một mạch bốn ngày, dậy đòi ăn hai bát phở.', 'phim', 0],
      ['', 'Mỗi sáng thứ bảy, một ông Đại Tá già ra quảng trường đọc một danh sách. Bây giờ có rất nhiều người đứng nghe.', 'phim', 0],
      ['truong', 'Minh Dạ nhận dạy lớp vỡ lòng rồi. Nó bắt bọn trẻ viết văn, đề nào cũng là "Điều em không cần phải ước".'],
      ['truong', 'Còn con. Ta vẫn chưa biết mình làm đúng hay sai. Nhưng sáng nào thấy con chạy qua cổng, ta cũng đọc tên con một lần, nhỏ thôi.'], ['ni', 'Sư phụ, khoai sắp chín rồi! Mà thiếu khoai!']] },
  ] },
  { n: 'Những ngày không cần ước', d: 'Cứu xong bầu trời rồi thì làm gì? Thì nấu cơm, đi thăm nhau, và lớn lên.', q: [
    { id: 'g1', nw: 1, n: 'Sinh nhật một ngôi sao', d: 'Đào khoai ở {H1}.', t: 'collect', map: 'H1', it: 'củ khoai', c: 12, p: .8, rw: RW(12.6, { hat: 20, gem: 20 }), say: [
      ['ni', 'Sư phụ, ai cũng có sinh nhật. Con rơi xuống hôm đó thì tính là sinh nhật được không?'], ['me', 'Được. Vậy phải có bánh.'], ['ni', 'Con muốn khoai. Mười hai củ, cho đủ cả mười hai năm.']], end: [
      'Cả làng ngồi quanh bếp lửa. Có người đẩy một củ khoai cháy về phía Minh Dạ. Minh Dạ bẻ đôi, để một nửa sang bên cạnh, nơi không có ai ngồi.',
      ['truong', 'Thổi nến đi con. Thổi thôi, đừng ước.'], ['ni', 'Con biết mà ông. Con thổi cho vui.']] },
    { id: 'g2', nw: 1, n: 'Tân gia tầng ba', d: 'Tới nhà Hạ Vũ ở Phố Đổ Nát.', t: 'find', who: 'vu', map: 'thiet2', x: .58, rw: RW(12.6, { gem: 25, no: 3 }), say: [
      ['vu', 'Cẩn thận bậc thang thứ tư, nó vẫn kêu như hồi xưa.'], ['vu', 'Tôi sơn lại cửa sổ rồi. Pha ba lần mới ra đúng màu xanh đó.'],
      ['vu', 'Cậu nói thật với tôi sớm hơn tôi mong. Nên bát này nhiều đậu nhất.', 'that', 0], ['vu', 'Cậu nợ tôi một câu nói thật, hôm nay rửa bát trừ nợ.', 'that', 1],
      ['vu', 'Lần đó cậu rủ tôi về cùng, tôi đi thật. Giờ tới lượt tôi mời.', 'vu3', 0], ['vu', 'Lần đó cậu để tôi tự chọn. Tôi chọn mở lại quán chè.', 'vu3', 1],
      ['ni', 'Chị ơi, con trả hai nghìn cho bà chủ quán này.'], 'Đứa trẻ đặt cái vỏ kẹo lên bệ cửa sổ. Hạ Vũ quay đi, bảo là do hành.', ['me', 'Chè làm gì có hành.'], ['vu', 'Im đi.']] },
    { id: 'g3', nw: 1, n: 'Mùa xuân đầu tiên', d: 'Dọn quái ở Đèo Tuyết Trắng.', t: 'kill', map: 'bang1', c: 40, auto: 1, rw: RW(12.6, { gem: 25, tri: 2 }), say: [
      ['bangde', 'Dân ta đã dậy, nhưng đèo còn sói. Lần này ta không đóng băng ai để giữ họ an toàn nữa. Ta nhờ người giúp. Khó hơn ta tưởng.']], end: [
      ['ni', 'Sư phụ nhìn kìa. Có con sói chạy theo mùi phở, vẫy đuôi.']] },
    { id: 'g4', nw: 1, n: 'Người gác hết ca', d: 'Tìm Bé Sương ở Đèo Tuyết Trắng.', t: 'find', who: 'suong', map: 'bang1', x: .4, rw: RW(12.6, { gem: 30 }), say: [
      ['suong', 'Anh chị ơi! Em ngủ dậy rồi nè. Em mơ thấy có người gác thay em.'], ['ni', 'Bạn ngủ có ngon không?'], ['suong', 'Ngon. Tỉnh dậy anh trai em ngồi ngủ gật ngay cạnh giường. Vương miện rơi xuống đất luôn.'],
      ['suong', 'Bạn từng là sao thật à? Vậy tối nay ai gác trời?'], ['ni', 'Bảy anh chị của mình. Mình xin nghỉ phép dài hạn.'], 'Hai đứa trẻ ngồi đếm mùa trăng. Lần này chúng đếm xuôi.'] },
    { id: 'g5', nw: 1, n: 'Buổi tập của thầy Dạ', d: 'Đấu với Hắc Diệu ở Đền Thất Tinh.', t: 'boss', boss: 'hacdieu', c: 1, auto: 1, rw: RW(12.6, { gem: 50, star: 1 }), say: [
      ['hacdieu', 'Bọn trẻ trong lớp hỏi ta với ngươi ai mạnh hơn. Ta bảo chuyện đó không quan trọng.'], ['hacdieu', 'Chúng nó không tin. Nên ra đền đi. Đánh thật, nhưng đừng đánh vào mặt, mai ta có tiết.']], end: [
      ['hacdieu', 'Được rồi, được rồi. Ta sẽ bảo chúng là ta nhường.'], ['hacdieu', 'Hồi trước ngươi bảo làng ta. Hôm qua ta đổi biển tên nhà rồi, ghi đúng như thế.', 'hac', 0], ['hacdieu', 'Ngươi vẫn chưa tha cho ta à? Tốt. Cứ sang trông chừng, nhớ mang theo trà.', 'hac', 1], 'Trên đường về, hai người đi ngang tường tháp. Bên dưới dòng "Thầy nợ An một que kem" có thêm một nét gạch, và một que kem vẽ bằng phấn.']},
    { id: 'g6', nw: 1, n: 'Điều em không cần phải ước', d: 'Nghe {DT} đọc bài văn ở nhà Già Làng.', t: 'talk', post: 'c_tam', rw: RW(12.6, { gem: 277 }), say: [
      ['truong', 'Suỵt. Nó đứng lên rồi kìa.'],
      ['ni', 'Bài văn: Điều em không cần phải ước.'], ['ni', 'Em không cần ước có nhà, vì sư phụ em bảo về nhà thôi, có khoai nướng.', 'ket', 0], ['ni', 'Em không cần ước được lớn, vì sư phụ em bảo em lớn rồi, tự chọn đi.', 'ket', 1],
      ['ni', 'Em không cần ước được là em, vì có lần tay em phát sáng, sư phụ bảo: con là con thôi.', 'ni1', 0], ['ni', 'Em không cần ước nhớ ra mọi thứ, vì có lần em quên, sư phụ hỏi, rồi đợi em nhớ.', 'ni1', 1],
      ['ni', 'Sư phụ em từng được một khu phố nhường cho phần sống. Sư phụ không trả lại được, nên sư phụ đem chia. Em được một phần. Chị Vũ được một phần. Con sói cũng được.'],
      ['ni', 'Em nghĩ điều ước là khi mình muốn mà không ai giúp. Còn khi có người giúp thì nó gọi là việc nhà.'], ['ni', 'Hết ạ.'],
      'Không ai vỗ tay ngay. Minh Dạ cúi xuống trang giấy rất lâu, rồi viết bằng mực đỏ: "Sai chính tả hai lỗi. Mười điểm."',
      ['ni', 'Sư phụ, sư phụ khóc à?'], ['me', 'Khói.'], ['ni', 'Khói thổi hướng kia mà.']] },
  ] },
];
CHAPTERS.push(...quyen2(RW)); CHAPTERS.slice(-5).forEach(c => c.q.forEach(q => { q.nw = 3; }));
const QUESTS = [], QI = {};
CHAPTERS.forEach((c, i) => { c.i = i; c.a = QUESTS.length; c.q.forEach((q, k) => { q.ch = i; q.k = k; QI[q.id] = QUESTS.length; QUESTS.push(q); }); c.b = QUESTS.length; });
/* bản lưu cũ (28 nhiệm vụ) chuyển sang vị trí tương ứng */
const OLDQ = ['a1', 'a2', 'a3', 'a4', 'a6', 'a8', 'a9', 'a10', 'a11', 'b1', 'b3', 'b4', 'b7', 'b9', 'c1', 'c3', 'c4', 'c7', 'c9', 'd1', 'd3', 'd5', 'd7', 'd8', 'e1', 'e3', 'e6', 'e8', 'f1'];
/* bản lưu 53 nhiệm vụ: bỏ các nhiệm vụ mới ra thì đúng thứ tự cũ */
const OLD53 = QUESTS.filter(q => !q.nw).map(q => q.id);
/* bản lưu 62 nhiệm vụ: chưa có chương Mười màu của Khoai */
const OLD62 = QUESTS.filter(q => !(q.nw > 1)).map(q => q.id);
/* bản đồ mở khi tới nhiệm vụ nào */
for (const [ids, q] of [['lam1 luc1 xich1', 'a2'], ['lam2 luc2 xich2', 'a6'], ['lam3 luc3 xich3', 'a9'], ['thiet1', 'b1'], ['thiet2', 'b4'], ['thiet3', 'b6'], ['bang1', 'c1'], ['bang2', 'c4'], ['bang3', 'c6'], ['hu1', 'd1'], ['hu2', 'd4'], ['hu3', 'd7'], ['hai1', 'e1'], ['hai2', 'e3'], ['hai3', 'e5'], ['troi1', 'f1'], ['troi2', 'f4'], ['troi3', 'f5'], ['than1', 'i2'], ['than2', 'j1'], ['than3', 'k1'], ['than4', 'l1'], ['than5', 'm2']]) ids.split(' ').forEach(m => { MAPS[m].need = QI[q]; });

/* ---------- Phụ tuyến: mỗi người một chuỗi, mở dần theo cốt truyện ---------- */
const SIDES = {
  shop: { n: 'Cô Mận và gánh hàng', c: '#ff9ab0', q: [
    { n: 'Kẹo cho trẻ con', need: 'a4', t: 'collect', map: 'H1', it: 'mật cỏ', c: 8, p: .6, d: 'Thu mật cỏ ở {H1}.', say: 'Trẻ con trong làng sợ quái không dám ra đường. Em kiếm cho chị ít mật cỏ, chị nấu kẹo phát cho chúng nó.', end: 'Thơm quá! Em lấy một cái đi. Chị để riêng cho em cái to nhất.', rw: { hat: 10, gem: 3 } },
    { n: 'Thư không người nhận', need: 'b4', t: 'collect', map: 'thiet2', it: 'lá thư', c: 10, p: .5, d: 'Tìm thư cũ ở Phố Đổ Nát.', say: 'Trước khi mở tạp hóa, chị đưa thư ở Phố số 9. Hôm đó chị nghỉ ốm. Trong phố chắc còn thư chưa giao, em nhặt về giúp chị nhé.', end: 'Lá này gửi cho chị... Của anh bưu tá đi thay ca hôm đó. Anh ấy hỏi chị đã đỡ ốm chưa.', rw: { gem: 8, tri: 1 } },
    { n: 'Hoa mọc trên băng', need: 'c4', t: 'kill', map: 'bang2', c: 40, d: 'Dọn quái ở Hồ Gương để hoa mọc.', say: 'Anh ấy từng bảo ở Hồ Gương có loài hoa mọc trên băng. Quái ở đó giẫm nát hết. Em dọn giúp chị một góc được không?', end: 'Chị đặt hoa ở cửa hàng rồi. Từ nay ai mua gì chị cũng tặng một bông.', rw: { gem: 12, no: 2 } },
    { n: 'Đứng hàng trên trời', need: 'f1', t: 'collect', map: 'troi1', it: 'bụi mây', c: 15, p: .5, d: 'Thu bụi mây ở Biển Mây.', say: 'Chị muốn làm kẹo bông từ mây thật. Nghe điên nhỉ? Nhưng em thì có việc nào không điên đâu.', end: 'Ngọt nhẹ, tan ngay. Chị đặt tên là "Kẹo Bưu Tá". Bán chạy lắm!', rw: { gem: 30, hat: 30 } }] },
  ren: { n: 'Tiếng búa của Bác Đe', c: '#ffb06a', q: [
    { n: 'Than tốt', need: 'a6', t: 'kill', map: 'H2', c: 20, d: 'Dọn quái ở {H2} để bác Đe đốn củi.', say: 'Lò sắp hết than. Ta định vào {H2} đốn củi mà quái đông quá. Dọn giúp ta một lối.', end: 'Củi này cháy xanh, lửa đều. Con có mắt chọn chỗ đấy.', rw: { da: 8, gem: 3 } },
    { n: 'Thép có ký ức', need: 'b1', t: 'collect', map: 'thiet1', it: 'thép xanh', c: 12, p: .5, d: 'Thu thép xanh ở Sa Mạc Thép.', say: 'Con trai ta từng đi lính ở Thiết Tinh. Nó bảo thép ở đó nhớ được hơi tay người. Mang cho ta một ít.', end: 'Ấm thật. Hồi nhỏ nó hay cầm búa bên tay trái, ta mắng mãi. Giờ ta cũng cầm tay trái.', rw: { da: 15, gem: 8 } },
    { n: 'Món đồ của đời thợ', need: 'c9', t: 'plus', c: 7, d: 'Có một món trang bị đạt +7.', say: 'Ta chưa từng rèn được món nào lên +7. Con đưa đá, ta góp tay nghề, hai ta thử một lần cho biết.', end: 'Nghe tiếng nó chưa? Giờ thì ta ngủ ngon rồi. Mà mai vẫn mở lò, đừng có mừng.', rw: { da: 40, gem: 20 } },
    { n: 'Học trò của lò', need: 'e1', t: 'kill', map: 'hai1', c: 50, d: 'Dọn quái ở Vườn San Hô.', say: 'Có đứa nhỏ ở Hải Tinh viết thư xin học rèn. Dọn đường cho nó tới đây. Ta già rồi, phải có người nghe được tiếng thép.', end: 'Nó cầm búa tay trái. Ta không mắng đâu.', rw: { da: 60, gem: 30 } }] },
  tai: { n: 'Tám cái đai của Trọng Tài', c: '#ff8a6a', q: [
    { n: 'Lên đài lần đầu', need: 'b1', t: 'cnt', k: 'champ', c: 1, d: 'Vô địch Võ Đài 1 lần.', say: 'Tôi đã thổi còi cho nghìn trận mà chưa từng đánh trận nào. Cậu vô địch đi, tôi muốn được trao đai cho người tôi quen.', end: 'Đai này là của cậu. Tay tôi run à? Do gió thôi.', rw: { gem: 15, no: 2 } },
    { n: 'Nhanh như gió', need: 'c1', t: 'cnt', k: 'dodges', c: 40, d: 'Lướt né 40 lần.', say: 'Võ sĩ giỏi không phải người đấm mạnh, mà là người không bị đấm. Lướt né 40 lần cho tôi xem.', end: 'Tôi chớp mắt một cái là mất dấu cậu. Đẹp!', rw: { gem: 15, tri: 1 } },
    { n: 'Trận của Trọng Tài', need: 'd1', t: 'cnt', k: 'elites', c: 12, d: 'Hạ 12 quái Tinh Anh.', say: 'Tôi quyết rồi, sang năm tôi sẽ thượng đài. Đấu tập với tôi thì sợ hỏng người, cậu hạ giúp 12 con Tinh Anh để tôi ngồi xem mà học.', end: 'Tôi chép kín một quyển sổ rồi. Sang năm cậu nhớ tới cổ vũ, đừng có thổi còi hộ tôi.', rw: { gem: 40, da: 30 } }] },
};
/* ---------- Hằng ngày: 3 việc đổi theo ngày, đếm từ bộ đếm chung ---------- */
const DAILY = [['kills', 60, 'Hạ 60 quái', 5], ['elites', 2, 'Hạ 2 quái Tinh Anh', 6], ['dodges', 12, 'Lướt né 12 lần', 4], ['bosses', 1, 'Hạ 1 boss', 6], ['sides', 1, 'Xong 1 việc vặt', 5], ['kills', 120, 'Hạ 120 quái', 8], ['bosses', 3, 'Hạ 3 boss', 9]];

/* ---------- Hồ sơ nhân vật: dòng cuối cùng đã mở là dòng hiện ra ---------- */
const PEOPLE = [
  ['me', 'Là bạn', [['', 'Ngủ quên giữa đồng trong đêm bảy sao rơi. Mồ côi từ năm hạn hán, lớn lên ở nhà Già Làng.'], ['c10', 'Đứa trẻ bốn tuổi được gọi tên trong điều ước mười hai năm trước. Một khu phố đã tắt để người này được thở.'], ['f9', 'Không trả lại mạng sống, vì không ai đòi. Chọn nhớ, và sống cho đàng hoàng.']]],
  ['ni', 'Đệ tử', [['a11', 'Đứa trẻ ngồi trước cổng làng, chân không dính bụi. Biết đấm. Thích khoai nướng.'], ['c6', 'Càng gần ngọc, tay càng sáng. Nói là không nhớ mình từ đâu tới.'], ['d6', 'Viên ngọc thứ bảy. Thấy bạn ngủ ngon quá nên thử làm người một hôm.'], ['f7', 'Bầu trời đã lành, không cần quay về nữa. Đang tập cao bằng cái cổng làng.']]],
  ['truong', 'Người canh sao cuối cùng', [['a1', 'Già Làng, người nuôi bạn khôn lớn. Biết nhiều chuyện về Thất Tinh Ngọc hơn mức một ông già làng nên biết.'], ['c9', 'Người thắp đàn đêm hạn hán. Thầy của Minh Dạ. Mười hai năm không ngủ được.'], ['c10', 'Không ước cho làng. Ước cho một đứa trẻ, và đọc tên nó ba lần.'], ['f8', 'Sáng nào cũng đọc tên bạn một lần, nhỏ thôi.']]],
  ['ren', 'Thợ rèn', [['a5', 'Nghe được tiếng sao trong một mảnh vụn. Giữ một lời hứa đã lâu.'], ['c10', 'Đứng sau lưng Già Làng đêm ấy, nghe rõ từng chữ của điều ước.'], ['f3', 'Rèn cây kim vá trời từ mảnh sao đầu tiên bạn mang tới.'], ['h1', 'Đưa cây búa ba đời cho bầu trời. Giữ lại cái cán.']]],
  ['vu', 'Thợ săn ngọc', [['a7', 'Cầm súng ngược. Nói là đi một mình quen rồi.'], ['b2', 'Người sống sót của Phố số 9, vì hôm đó trốn học. Săn ngọc để ước cả phố trở về.'], ['d6', 'Hạ súng trước một đứa trẻ, sau mười hai năm đi tìm.'], ['h3', 'Chia mồi lửa của mẹ cho bầu trời, rồi tự tay nhóm lại bếp.'], ['g2', 'Chủ quán chè tầng ba, cửa sổ xanh. Bậc thang thứ tư vẫn kêu.']]],
  ['kenken', 'Đội trưởng đội 3', [['b6', 'Chỉ huy đội quân máy. Mỗi cỗ máy mang một cái tên người.'], ['b8', 'Mất cả đội trong một buổi trưa nghỉ phép. Vẫn điểm danh mỗi ngày.'], ['f6', 'Đã cho đội 3 giải tán. Mỗi sáng thứ bảy đọc danh sách ở quảng trường, và có người nghe.']]],
  ['suong', 'Người gác giấc ngủ', [['c2', 'Cô bé thức canh cả hành tinh. Đếm tới ba nghìn mùa trăng rồi quên.'], ['c5', 'Em gái của Băng Đế.'], ['g4', 'Đã ngủ một giấc dài. Đang đếm lại từ đầu, lần này đếm xuôi.']]],
  ['bangde', 'Vua của mùa đông', [['c6', 'Đóng băng cả hành tinh để không ai phải chết.'], ['c8', 'Dịch bệnh hết lâu rồi. Chỉ có nỗi sợ là chưa hết.'], ['g3', 'Học cách nhờ người khác giúp. Khó hơn đánh nhau.']]],
  ['da', 'Học trò cũ', [['d2', 'Cái bóng thời trẻ của Hắc Diệu, bị bỏ lại vì còn biết buồn. Vẫn đi tìm em gái.'], ['d8', 'Đã về nhà ăn cơm.']]],
  ['hacdieu', 'Kẻ muốn tắt sao', [['c8', 'Kẻ hứa điều ước cho Băng Đế. Muốn trời không còn ngôi sao nào.'], ['c9', 'Tên thật là Minh Dạ. Em gái mất ở Phố số 9 vì điều ước của thầy mình.'], ['d7', 'Đọc xong quyển vở bìa đỏ. Đã cười lại, trông giống như khóc.'], ['g5', 'Thầy giáo lớp vỡ lòng. Chấm chính tả rất kỹ.']]],
  ['an', 'Chủ quyển vở bìa đỏ', [['d4', 'Em gái Minh Dạ. Trong bài văn, em viết: em không ước gì cả.'], ['f9', 'Hết sợ tối rồi. Ở đó nhìn đâu cũng thấy sao.']]],
  ['oc', 'Người bán bài hát', [['e2', 'Bán những con ốc giữ tiếng của người đã khuất. Không bao giờ hỏi giá trước.']]],
  ['longvuong', 'Người canh biển', [['e5', 'Canh ngọc từ trước khi có làng. Từng tin loài người đúng một lần.'], ['e7', 'Kẻ duy nhất còn nhớ trời từng có tám ngôi sao.']]],
  ['lua', 'Đứa trẻ được cứu đầu tiên', [['h4', 'Người đặt tên cho tám ngôi sao. Sống bằng phần của ngôi mờ nhất, đã nghìn năm.'], ['h6', 'Không làm một mình nữa.'], ['g6', 'Đếm đủ tám, rồi yên tâm đi ngủ.']]],
  ['voanh', 'Chỗ trống', [['b8', 'Một giọng nói rất dịu, biết tên từng người lính đã mất.'], ['e7', 'Cái lỗ mà ngôi sao thứ tám để lại. Nó tìm người đang đau, dỗ họ ước.'], ['f6', 'Đã được vá lại bằng những điều ước mà mọi người buông ra.']]],
];
/* ---------- Nhật ký người canh sao đời đầu: mỗi vùng đất giấu một trang ---------- */
const NOTES = [
  ['H1', .3, 'Hôm nay ta nhận việc canh sao. Việc rất nhẹ: tối thì đếm, sáng thì ngủ. Trên trời có tám ngôi. Ta đếm hai lần cho chắc.'],
  ['H2', .45, 'Con ta hỏi: sao để làm gì hả cha? Ta bảo: để người đi xa biết nhà ở hướng nào. Nó gật gù, rồi đặt tên cho cả tám ngôi. Ngôi thứ tám nó đặt tên là Khoai.'],
  ['H3', .35, 'Rồng Mây đậu xuống mái nhà, hỏi ta canh sao có buồn không. Ta mời Rồng uống trà. Rồng bảo chưa ai mời nó cái gì bao giờ.'],
  ['thiet1', .4, 'Con ta ốm. Thầy lang lắc đầu. Đêm nay ta đếm sao, đếm mãi không tới tám, vì mắt cứ nhòe.'],
  ['thiet2', .35, 'Rồng hỏi ta muốn gì. Ta biết Rồng thương ta thật lòng. Ta cũng biết mình nên hỏi: lấy của ai? Ta đã không hỏi.'],
  ['bang1', .3, 'Con ta khỏe lại. Nó chạy khắp nhà. Đêm đến, nó chỉ tay lên trời: cha ơi, Khoai đâu rồi?'],
  ['bang2', .6, 'Ta nói dối nó là mây che. Nó đợi trời quang suốt một tháng.'],
  ['hu1', .8, 'Chỗ Khoai từng đứng, ban đêm có tiếng gì như tiếng người khóc. Ta bảo mình nghe nhầm. Người canh sao mà lại sợ nhìn lên trời.'],
  ['hu2', .3, 'Có kẻ nói chuyện với ta trong mơ, bằng giọng của con ta. Nó hỏi ta còn muốn gì nữa không. Con ta nằm ngay bên cạnh, đang ngủ.'],
  ['hai1', .8, 'Ta kể hết cho Long Vương. Ông ấy im lặng rất lâu rồi nói: ngươi là bạn ta, nên ta không tha cho ngươi được. Ông ấy lặn xuống và không lên nữa.'],
  ['hai2', .4, 'Ta xây một ngọn tháp. Mỗi điều hối tiếc là một tầng. Ta tưởng xây vài hôm là xong.'],
  ['troi1', .35, 'Con ta giờ già hơn ta hồi đó. Nó biết chuyện từ lâu rồi. Nó bảo: cha ơi, con sống thay cho cả Khoai, nên con mới ăn nhiều thế.'],
  ['troi2', .55, 'Gửi người đến sau. Nếu bạn cũng là đứa trẻ được cứu, đừng tìm cách trả lại. Hãy nhìn lên, đếm cho đủ, và nếu có ngôi nào rơi xuống cạnh bạn, nhớ hỏi nó có thích ăn khoai không.'],
];
