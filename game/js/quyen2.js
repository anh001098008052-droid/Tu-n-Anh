/* QUYỂN HAI: BỐN NGƯỜI GÁC TRỜI. Năm chương nối tiếp sau khi bầu trời đã lành.
   Mạch ngầm: đồ thần còn nhớ những đêm thức của chủ cũ. Càng mặc nhiều, nhân vật chính càng không ngủ, tới mức suýt thành người đỡ trời thứ năm. Cách viết nhiệm vụ giống đầu file story.js.
   rw.god: ['bộ:ô', ...] là món đồ thần được thưởng; '*' là một món còn thiếu của bộ đang mặc nhiều nhất. nw: 3 = nhiệm vụ thêm ở bản 5. */
const quyen2 = RW => [
  { n: 'Bốn hồi chuông', d: 'Trời lành rồi. Nhưng không ai báo cho những người vẫn đang đỡ trời.', r: 'Vá trời xong mới biết: nghìn năm qua có bốn vị thần đỡ bốn góc trời vỡ, và không ai báo cho họ là đã xong. Kim Ô, người giữ mặt trời, không dám lặn dù chỉ một tối. Bạn đánh cho ông buông tay, rồi ngồi cạnh ông xem buổi hoàng hôn đầu tiên.', q: [
    { id: 'i1', n: 'Tiếng chuông lạ', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: RW(12.6, { gem: 30, tinh: 10 }), say: [
      'Nửa đêm, có tiếng chuông. Một hồi từ phía đông, một hồi từ phía bắc, rồi tây, rồi nam. Cả làng cầm đèn ra sân, ngẩng cổ nhìn trời.',
      ['truong', 'Ta canh sao cả đời, tưởng trời chỉ có sao. Hóa ra trời còn có cột.'], ['me', 'Cột ạ?'],
      { cin: 'd_tru' }, ['', 'Nghìn năm trước, đêm trời nứt, có bốn người đang ăn cơm thì bỏ bát đứng dậy. Người gõ cửa nói: "Một lát thôi."', 'phim', 0], ['truong', 'Trong cuốn sổ của người canh sao đời đầu có một dòng ta đọc mãi không hiểu: "Đã nhờ bốn vị đỡ hộ bốn góc. Hẹn vá xong sẽ báo."'],
      ['ni', 'Mình vá xong rồi mà ông.'], ['truong', 'Ừ. Vá xong bốn tháng rồi.'], 'Không ai nói gì một lúc lâu.', ['ni', '...Chưa ai báo cho họ ạ?']] },
    { id: 'i2', n: 'Lời hẹn nghìn năm', d: 'Gặp Lúa ở Đỉnh Không Đêm.', t: 'find', who: 'lua', map: 'than1', x: .26, rw: RW(12.6, { gem: 30, god: ['duong:quan'] }), say: [
      ['lua', 'Lên đây làm gì cho nắng? À, nghe chuông rồi hả.'], ['lua', 'Cha tôi nhờ họ đấy. Hôm trời nứt, ông chạy đi gõ cửa bốn nhà. Bốn vị bỏ dở bữa cơm mà đi.'],
      ['me', 'Rồi ông ấy không quay lại báo?'], ['lua', 'Ông mất trước khi vá được. Trước lúc đi còn dặn tôi: nhớ bảo người ta về. Mà tôi có biết leo lên trời đâu.'],
      ['?', 'q2a', [['Để cháu đi báo giúp bà', [['lua', 'Ừ. Nói nhẹ thôi. Người đứng lâu quá, bảo ngồi xuống là giận đấy.']]], ['Bà đi cùng cháu luôn đi', [['lua', 'Chân tôi chỉ tới đây được thôi. Nhưng tôi sẽ ngồi đây chờ. Chờ thì tôi giỏi.']]]]],
      ['lua', 'Vị ở đây tên Kim Ô, giữ mặt trời. Cầm lấy cái này, đồ của ông ấy hồi trẻ. Ông ấy bỏ quên trên ghế nhà tôi.']] },
    { id: 'i3', n: 'Nơi không có đêm', d: 'Hạ quái ở Đỉnh Không Đêm.', t: 'kill', map: 'than1', c: 55, auto: 1, rw: RW(12.6, { tinh: 12, god: ['duong:giay'] }), say: [
      ['ni', 'Sư phụ, ở đây trưa hoài luôn. Con đợi mãi không thấy chiều.'], ['ni', 'Mấy con quái mắt đỏ hết rồi. Chúng nó không hư đâu. Chúng nó thiếu ngủ.']], end: [
      ['me', 'Chúng nằm xuống là ngủ ngay. Đứng còn không vững nữa.'], ['ni', 'Con che nắng cho bạn này một chút nhé. Một chút thôi.']] },
    { id: 'i4', n: 'Tấm rèm của Bác Đe', d: 'Thu sợi nắng từ quái ở Đỉnh Không Đêm.', t: 'collect', map: 'than1', it: 'sợi nắng', c: 14, p: .55, at: 'ren', rw: RW(12.65, { da: 40, god: ['duong:gang'] }), say: [
      ['me', 'Chói quá, chưa tới gần được đã lóa mắt. Phải có gì che.'], ['ni', 'Lấy chính nắng của ông ấy dệt thành rèm! Bác Đe dệt được không ạ?']], end: [
      ['ren', 'Ta rèn sắt, giờ lại bắt ta dệt nắng. Mai kia chắc bắt ta nấu gió.'], 'Bác Đe càu nhàu suốt buổi, và làm xong trước bữa tối.',
      ['ren', 'Này. Hồi thằng con ta đi lính, đêm nào ta cũng để đèn. Ba năm sau ta mới dám tắt. Tắt đèn không phải là quên đâu. Con bảo ông ấy hộ ta.']] },
    { id: 'i5', n: 'Thần Mặt Trời', d: 'Đánh bại Kim Ô.', t: 'boss', boss: 'kimo', c: 1, auto: 1, rw: RW(12.7, { gem: 60, star: 1, god: ['duong:vk'] }), say: [
      ['kimo', 'Đứng xa ra. Ta đang làm việc.'], ['me', 'Trời lành rồi. Ông nghỉ được rồi.'],
      ['kimo', 'Kẻ nào cũng nói thế. Ta đã nghỉ đúng một tối. Một tối thôi. Sáng hôm sau, trời thiếu một ngôi sao.'], ['kimo', 'Muốn ta buông tay? Vậy thì gỡ tay ta ra.']], end: [
      'Thanh kiếm rơi xuống. Lần đầu sau nghìn năm, bàn tay Kim Ô mở ra. Nó run bần bật, như tay người vừa buông một vật rất nặng.', ['kimo', '...Trời không sập.'], ['me', 'Không sập.']] },
    { id: 'i6', n: 'Buổi hoàng hôn đầu tiên', d: 'Ngồi với Kim Ô ở Đỉnh Không Đêm.', t: 'find', who: 'kimo', map: 'than1', x: .8, rw: RW(12.7, { gem: 40, god: ['duong:ao'] }), say: [
      ['kimo', 'Tối hôm đó ta ngủ quên. Có người ước, và Khoai rơi. Nếu ta thức, ta đã thấy.'],
      ['?', 'q2k', [['Ông thức thì cũng chỉ thấy thôi', [['kimo', '...Thấy, mà không cản được. Ngươi nói chuyện khó nghe thật.'], ['kimo', 'Nhưng nhẹ người.']]], ['Khoai đang ở ngay đây này', ['Tí Nị thò đầu ra khỏi lưng bạn, vẫy vẫy.', ['ni', 'Con chào ông. Con không giận đâu. Hôm đó con cũng ngủ.'], 'Kim Ô quay mặt đi rất nhanh.']]]],
      ['ni', 'Ông nhắm mắt lại đi. Con đếm tới mười rồi con gọi.'], { cin: 'd_lan' }, ['', 'Đứa trẻ đếm rất chậm. Tới bảy thì trời ngả màu cam. Tới chín thì tím. Tới mười, nó không gọi.', 'phim', 0], ['kimo', 'Hóa ra... nó đẹp thế này. Ta là người làm ra nó, mà chưa được xem bao giờ.'],
      ['kimo', 'Áo này ta mặc đi làm. Giờ hết ca rồi, ngươi giữ hộ. À, trên phương bắc có người ta muốn hỏi thăm. Lâu lắm rồi, không biết người ấy còn nhớ ta không.'],
      'Đêm ấy bạn khoác thử chiếc áo. Ấm. Rồi bạn nằm nhìn trần nhà cho tới sáng, mà không thấy mệt chút nào.'] },
  ] },
  { n: 'Lá thư không gửi', d: 'Mặt trăng đứng yên một chỗ, vì có người đang đợi một câu trả lời.', r: 'Nguyệt Hàn giữ mặt trăng đứng yên ở khắc trước bình minh, khắc duy nhất trăng nhìn thấy mặt trời. Nghìn năm viết thư cho Kim Ô mà không gửi lá nào. Cô Mận khoác lại túi đưa thư. Bạn hạ Nguyệt Hàn, và trăng lại đi.', q: [
    { id: 'j1', n: 'Khắc trước bình minh', d: 'Hạ quái ở Ải Trăng Đứng.', t: 'kill', map: 'than2', c: 55, auto: 1, rw: RW(12.7, { tinh: 12, god: ['bang:giay'] }), say: [
      ['ni', 'Sư phụ, trăng ở đây không đi. Con đếm mấy trăm rồi mà nó vẫn đậu trên đúng cái cây đó.'], ['me', 'Bên kia núi hửng sáng rồi. Mà mãi không sáng hẳn.'], ['ni', 'Sư phụ dậy sớm ghê. Con mở mắt ra đã thấy sư phụ ngồi ngoài hiên.'], ['me', 'Ừ. Ta dậy sớm.'], 'Bạn chưa hề đi ngủ.'], end: [
      ['me', 'Thời gian ở đây bị ai đó giữ lại, như giữ một cánh cửa sắp đóng.']] },
    { id: 'j2', n: 'Hai người gác đêm', d: 'Tìm Bé Sương ở Ải Trăng Đứng.', t: 'find', who: 'suong', map: 'than2', x: .38, rw: RW(12.7, { gem: 30, god: ['bang:quan'] }), say: [
      ['suong', 'Em trốn anh em lên đây đấy. Đừng mách nhé.'], ['me', 'Em lên làm gì?'], ['suong', 'Em biết cái kiểu này. Trời đứng yên là có người đang gác. Em từng làm thế mà.'],
      ['suong', 'Vị trên kia tên Nguyệt Hàn. Em gọi mãi mà không trả lời. Chỉ ngồi viết. Viết xong lại cất.'], ['ni', 'Viết cho ai?'], ['suong', 'Em hỏi rồi. Tuyết rơi dày lên một chút, thế thôi.'],
      ['suong', 'Người ta gác lâu quá thì không phải vì sợ kẻ xấu đâu. Là vì nếu thôi gác, thì phải nghĩ tới chuyện khác.'], 'Cô bé nghiêng đầu nhìn mắt bạn.', ['suong', 'Mà dạo này {TEN} cũng đang gác cái gì à?']] },
    { id: 'j3', n: 'Những lá thư băng', d: 'Thu thư băng từ quái ở Ải Trăng Đứng.', t: 'collect', map: 'than2', it: 'lá thư băng', c: 14, p: .55, auto: 1, rw: RW(12.75, { da: 40, god: ['bang:gang'] }), say: [
      ['me', 'Trong bụng mấy con sói có giấy. Đóng băng cả rồi, nhưng còn đọc được nét chữ.']], end: [
      '"Kim Ô. Hôm nay ta lại thấy lưng ngươi khuất sau núi. Ngươi đi nhanh quá."', '"Kim Ô. Nếu ta giữ trăng lại một lát, có lẽ ngươi sẽ quay đầu nhìn."', '"Kim Ô. Ta đã giữ được một lát. Ngươi không quay đầu. Ta giữ thêm lát nữa."',
      ['ni', 'Lá nào cũng gấp sẵn. Lá nào cũng không có tem.']] },
    { id: 'j4', n: 'Túi thư cũ', d: 'Nhờ Cô Mận ở làng.', t: 'talk', at: 'shop', rw: RW(12.75, { gem: 40, hat: 20 }), say: [
      ['shop', 'Mười bốn lá? Không tem, không địa chỉ, người nhận là mặt trời?'], ['me', 'Chị giao được không?'],
      'Cô Mận nhìn chiếc túi vải treo sau quầy. Bụi phủ dày trên nắp túi, đúng mười hai năm bụi.',
      ['shop', 'Từ hôm Phố số 9, chị thề không đưa thư nữa. Người đi thay ca cho chị hôm đó không về.'],
      ['?', 'q2m', [['Vậy để em đưa cho', [['shop', 'Em á? Em đọc bản đồ còn cầm ngược.'], 'Chị phủi bụi túi, đeo lên vai.', ['shop', 'Đi một chuyến thôi đấy.']]], ['Anh ấy chắc cũng muốn thư tới nơi', ['Chị đứng im rất lâu.', ['shop', '...Ừ. Anh ấy ghét nhất là thư bị ỉm.'], 'Chị phủi bụi túi, đeo lên vai.']]]],
      ['shop', 'Còn em lên giữ chân người gửi. Bưu tá nào cũng biết: thư tới rồi, người gửi hay bỏ trốn lắm.']] },
    { id: 'j5', n: 'Thần Mặt Trăng', d: 'Đánh bại Nguyệt Hàn.', t: 'boss', boss: 'nguyet', c: 1, auto: 1, rw: RW(12.8, { gem: 60, star: 1, god: ['bang:vk'] }), say: [
      ['nguyet', 'Ngươi đọc thư của ta.'], ['me', 'Tôi xin lỗi. Thư đang trên đường tới người nhận rồi.'], 'Gió tắt hẳn. Trong nghìn năm, đây là lần đầu tuyết ngừng rơi.', ['nguyet', 'Trả lại đây. Trả lại ngay cho ta!']], end: [
      ['nguyet', 'Nghìn năm ta giữ một khắc. Ngươi biết vì sao không? Vì hết khắc ấy là sáng. Sáng rồi thì ta phải biết câu trả lời.']] },
    { id: 'j6', n: 'Hồi âm', d: 'Gặp Nguyệt Hàn ở Ải Trăng Đứng.', t: 'find', who: 'nguyet', map: 'than2', x: .8, rw: RW(12.8, { gem: 40, god: ['bang:ao'] }), say: [
      'Cô Mận leo lên tới nơi, thở không ra hơi, chìa một phong thư còn ấm.', ['shop', 'Có hồi âm. Người nhận bảo đọc to lên, vì chữ ông ấy xấu.'],
      ['shop', '"Nguyệt Hàn. Ta đi nhanh vì tưởng bên kia núi có người đang đợi trời sáng. Hóa ra người đó đợi ta. Mai ta sẽ đi chậm lại. Kim Ô."'],
      'Nguyệt Hàn gấp lá thư, rất cẩn thận, rồi mở ra đọc lại.', ['nguyet', 'Chữ xấu thật.'],
      ['?', 'q2n', [['Vậy mai gặp nhau đi', [['nguyet', 'Mặt trăng với mặt trời thì gặp nhau kiểu gì?'], ['ni', 'Nhật thực ạ! Thầy Dạ dạy rồi!'], 'Nguyệt Hàn bật cười. Sương trên cây rụng xuống lao xao.']]  , ['Cứ viết tiếp cũng được', [['nguyet', 'Ừ. Lần này ta sẽ dán tem.']]]]],
      { cin: 'd_trang' }, ['', 'Phía sau lưng bạn, rất chậm, mặt trăng bắt đầu đi.', 'phim', 0], ['nguyet', 'Mang áo này đi. Nhưng nhớ, nó nặng hơn ngươi tưởng. Vải thì nhẹ. Những đêm ta thức thì không.'], ['me', 'Tôi vẫn thấy khỏe mà.'], ['nguyet', 'Ừ. Ta cũng từng nói đúng câu đó.'], ['nguyet', ' Phía tây có đứa em út. Nó ồn lắm. Dạo này lại không trả lời ta.']] },
  ] },
  { n: 'Tiếng sét gọi tên', d: 'Kẻ ồn ào nhất bầu trời hóa ra không nghe thấy gì cả.', r: 'Lôi Chấn, vị thần út, gọi tên từng người đi lạc trong bão suốt nghìn năm. Tiếng sét của chính cậu làm cậu điếc, nên cậu không biết mọi người đã về nhà từ lâu. Hạ Vũ viết câu trả lời lên một tấm bảng thật to.', q: [
    { id: 'k1', n: 'Cơn bão không tạnh', d: 'Hạ quái ở Bãi Sấm.', t: 'kill', map: 'than3', c: 60, auto: 1, rw: RW(12.8, { tinh: 14, god: ['loi:giay'] }), say: [
      ['ni', 'Sư phụ nói gì cơ? Con không nghe!'], ['me', 'Ta nói là: bám chắc vào!'], ['ni', 'Con cũng thích khoai!'], 'Hai đêm rồi bạn không ngủ. Lạ là tay vẫn nhanh, chân vẫn vững. Chỉ có điều, bạn cứ thấy mình quay lại kiểm tra cổng làng.'], end: [
      ['me', 'Sét đánh có nhịp. Dài, ngắn, ngắn. Dài, ngắn, ngắn.'], ['ni', 'Giống người đang gọi ai đó.']] },
    { id: 'k2', n: 'Người biết đọc sấm', d: 'Gặp Hạ Vũ ở Bãi Sấm.', t: 'find', who: 'vu', map: 'than3', x: .34, rw: RW(12.8, { gem: 30, god: ['loi:quan'] }), say: [
      ['vu', 'Tôi ghi được hai trang rồi. Mỗi tiếng sét là một cái tên.'], ['vu', 'Nguyễn Văn Tư, lạc trong bão năm nào đó. Chị Bưởi bán cá. Thằng Cu nhà ông Tám. Cứ thế, từ đầu tới cuối, rồi quay lại từ đầu.'],
      ['me', 'Điểm danh.'], ['vu', 'Ừ. Y như ông Đại Tá.'], ['vu', 'Tôi tra rồi. Những người này về nhà cả rồi. Từ mấy trăm năm trước. Họ có trả lời cậu ta chứ. Cậu ta không nghe thôi.'], 'Hạ Vũ lật sổ, ngập ngừng một lát.', ['vu', 'Đêm qua tôi trực đài, dậy ba lần. Ba lần nhìn ra đều thấy {TEN} đứng ngoài cổng. Có chuyện gì không?'], ['me', 'Không. Tôi xem cổng đóng chưa.'], ['vu', 'Ba lần?']] },
    { id: 'k3', n: 'Mảnh sấm', d: 'Thu mảnh sấm từ quái ở Bãi Sấm.', t: 'collect', map: 'than3', it: 'mảnh sấm', c: 14, p: .55, auto: 1, rw: RW(12.85, { da: 45, god: ['loi:gang'] }), say: [
      ['vu', 'Gom mấy mảnh sấm rơi về đây. Tôi muốn nghe thử xem bên trong nó có gì.']], end: [
      'Hạ Vũ áp mảnh sấm vào tai. Bên trong rất ồn, rồi tới một đoạn im phăng phắc.', ['vu', 'Đây. Từ chỗ này trở đi cậu ta không còn nghe được nữa. Sét của chính cậu ta làm hỏng tai cậu ta.'],
      ['vu', 'Mà cậu ta vẫn gọi tiếp. Gọi suốt mấy trăm năm mà tưởng không ai trả lời.']] },
    { id: 'k4', n: 'Tấm bảng to nhất làng', d: 'Cường hóa trang bị 3 lần ở lò rèn, nhân tiện nhờ Bác Đe.', t: 'upgrade', c: 3, at: 'ren', rw: RW(12.85, { gem: 40, tinh: 15 }), say: [
      ['me', 'Nói cậu ấy không nghe thì mình viết. Viết thật to. Phải có tấm bảng chịu được sét.'], ['vu', 'Lên gặp bác Đe đi. Tiện thể rèn lại đồ, trận này không nhẹ đâu.']], end: [
      ['ren', 'Tấm bảng đây. Thép dày ba đốt tay. Viết gì thì viết, đừng viết sai chính tả, thầy Dạ mà thấy thì phiền.'], ['ren', 'Còn cục phấn này là bọn trẻ trong lớp gửi. Chúng nó góp mỗi đứa một mẩu.']] },
    { id: 'k5', n: 'Thần Sấm', d: 'Đánh bại Lôi Chấn.', t: 'boss', boss: 'loichan', c: 1, auto: 1, rw: RW(12.9, { gem: 60, star: 1, god: ['loi:vk'] }), say: [
      ['loichan', 'AI ĐÓ? TÊN GÌ? CÓ TRONG DANH SÁCH KHÔNG?'], ['me', 'Tôi tới báo cậu hết ca rồi!'], ['loichan', 'NÓI TO LÊN! TA KHÔNG NGHE!'], ['me', '...Biết ngay mà.']], end: [
      'Lôi Chấn ngã ngồi xuống. Lần đầu tiên bầu trời phía tây im lặng. Hạ Vũ giơ cao tấm bảng.', 'Trên bảng có đúng ba chữ, viết bằng phấn của cả một lớp học.'] },
    { id: 'k6', n: 'Ba chữ trên bảng', d: 'Gặp Lôi Chấn ở Bãi Sấm.', t: 'find', who: 'loichan', map: 'than3', x: .8, rw: RW(12.9, { gem: 40, god: ['loi:ao'] }), say: [
      { cin: 'd_bang' }, ['', '"VỀ HẾT RỒI."', 'phim', 0], ['loichan', 'Về... hết rồi? Cả chị Bưởi? Cả thằng Cu?'], 'Hạ Vũ lật tấm bảng. Mặt sau là hai trang tên, cạnh mỗi cái tên có một dấu tích.',
      ['loichan', 'Ta tưởng ta gọi chưa đủ to. Nên năm nào ta cũng gọi to hơn.'],
      ['?', 'q2l', [['Viết: "Cảm ơn cậu đã gọi"', ['Lôi Chấn đọc từng chữ, môi mấp máy theo.', ['loichan', 'Có người... cảm ơn hả?'], ['vu', 'Tôi mà lạc, tôi cũng muốn có người gọi tôi như thế.']]], ['Vẽ một củ khoai nướng', ['Lôi Chấn nhìn hình vẽ rất lâu.', ['loichan', 'Cái này là gì? Hòn đá hả?'], ['ni', 'Đồ ăn! Đi ăn! ĂN!'], ['loichan', 'À. Cái này thì ta hiểu.']]]]],
      ['vu', 'Để tôi dạy cậu nói bằng tay. Mẹ tôi dạy tôi hồi xưa, bà bán chè cho một ông khách điếc. Đây là "chào". Đây là "nhà".'],
      'Suốt buổi chiều, trên Bãi Sấm chỉ có hai người khua tay, và không một tiếng sét nào.',
      'Lúc chia tay, Lôi Chấn chỉ vào mắt mình, rồi chỉ vào mắt bạn, rồi làm một dấu tay.', ['ni', 'Cậu ấy nói gì vậy chú Vũ?'], ['vu', '...Cậu ấy hỏi: "Sao mắt người này giống mắt tôi hồi đó?"']] },
  ] },
  { n: 'Con sông quên tên', d: 'Vị thần thứ tư không đánh, không giữ, không gọi. Ông chỉ chảy.', r: 'Thanh Long đỡ góc trời nam lâu tới mức quên mình là rồng, tưởng mình là một con sông. Dân chài ven bờ sống nhờ ông cả nghìn năm. Long Vương lên bờ gọi tên bạn cũ. Muốn ông tỉnh lại, bạn phải đánh thức một con rồng.', q: [
    { id: 'l1', n: 'Làng chài trên mây', d: 'Gặp Bà Ốc ở Khúc Sông Mây.', t: 'find', who: 'oc', map: 'than4', x: .26, rw: RW(12.9, { gem: 30, god: ['long:giay'] }), say: [
      ['oc', 'Bà lên đây bán ốc. Dân ở đây hiền, trả giá xong còn cho thêm cá.'], ['me', 'Bà có thấy vị thần nào quanh đây không?'], ['oc', 'Thần thì không. Chỉ có con sông. Lạ lắm, nước sông này ấm.'],
      ['oc', 'Bà áp tai xuống nghe thử. Sông nào cũng hát. Sông này thì... nó ngáy.']] },
    { id: 'l2', n: 'Nước dâng', d: 'Hạ quái ở Khúc Sông Mây.', t: 'kill', map: 'than4', c: 60, auto: 1, rw: RW(12.9, { tinh: 14, god: ['long:quan'] }), say: [
      ['oc', 'Từ hôm trời lành, nước cứ dâng dần. Góc trời nhẹ đi, mà ông sông vẫn gồng như cũ. Gồng quá thì tràn thôi.'], ['me', 'Phải dọn đường cho dân lên chỗ cao trước đã.']], end: [
      ['ni', 'Có một ông cụ không chịu đi. Ông bảo sông nuôi nhà ông mười đời, sông không hại ai đâu.'], ['me', 'Ông cụ nói đúng. Nhưng sông đang ngủ mê.']] },
    { id: 'l3', n: 'Vảy dưới đáy nước', d: 'Thu vảy rồng từ quái ở Khúc Sông Mây.', t: 'collect', map: 'than4', it: 'vảy xanh', c: 16, p: .55, auto: 1, rw: RW(12.95, { da: 45, god: ['long:gang'] }), say: [
      ['ni', 'Sư phụ ơi, sỏi ở đây xếp ngay hàng thẳng lối. Sỏi nhà ai mà ngoan thế?']], end: [
      ['me', 'Không phải sỏi. Là vảy.'], ['ni', '...Mình đang đứng trên lưng ai đó ạ?'], 'Cả hai nhìn xuống. Dòng nước dưới chân khẽ phập phồng, đều đặn, như một lồng ngực.']},
    { id: 'l4', n: 'Bạn cũ', d: 'Gặp Long Vương ở Khúc Sông Mây.', t: 'find', who: 'longvuong', map: 'than4', x: .58, rw: RW(12.95, { gem: 50, tinh: 15 }), say: [
      ['longvuong', 'Ta đã thề không lên bờ nữa. Ngươi thấy đấy, ta thề dở lắm.'], ['longvuong', 'Nó là Thanh Long. Ta, nó và Rồng Mây nở cùng một ổ. Nó hiền nhất. Ai nhờ gì cũng gật.'],
      ['longvuong', 'Thằng canh sao tới nhờ đỡ một góc trời. Nó hỏi: đỡ bao lâu? Thằng kia bảo: một lát thôi.'], ['me', 'Một lát.'], ['longvuong', 'Trên đời này, câu làm hỏng nhiều người nhất là câu "một lát thôi". Nó duỗi mình ra cho vững. Rồi rêu mọc. Rồi cá bơi vào. Rồi người ta tới dựng nhà. Nó không dám cựa, sợ đổ nhà người ta.'],
      ['?', 'q2r', [['Ông gọi tên ông ấy đi', [['longvuong', 'Ta gọi ba hôm nay rồi. Nó quay đầu lại, rồi hỏi: ông tìm ai?']]], ['Ông có giận tôi vì đánh thức ông ấy không?', [['longvuong', 'Giận. Nhưng ta sẽ giận nhiều hơn nếu ngươi để nó ngủ tới chết.']]]]],
      ['longvuong', 'Rồng chỉ tỉnh khi có kẻ đủ sức làm nó đau. Đánh đi. Ta giữ nước cho dân làng.']] },
    { id: 'l5', n: 'Rồng thức giấc', d: 'Đánh bại Thanh Long.', t: 'boss', boss: 'thanhlong', c: 1, auto: 1, rw: RW(13, { gem: 70, star: 1, god: ['long:vk'] }), say: [
      'Con sông cong mình lên. Nước đổ xuống như thác, và giữa thác nước, có người đứng dậy.', ['thanhlong', 'Ta là sông. Sông thì chảy. Các ngươi đừng đứng giữa dòng.'], ['me', 'Ông là Thanh Long. Tôi tới gọi ông dậy.']], end: [
      ['thanhlong', '...Thanh Long.'], 'Ông nói lại lần nữa, chậm rãi, như thử một chiếc áo cũ xem còn vừa không.', { cin: 'd_rong' }, ['', 'Rêu rơi xuống như mưa. Ông đứng dậy khỏi lớp đá của chính mình, và cái vỏ nằm lại giữa sông, y nguyên dáng rồng.', 'phim', 0], ['longvuong', 'Dậy rồi hả, đồ lười.'], ['thanhlong', 'Hải Uyên? Sao ông già thế?']] },
    { id: 'l6', n: 'Sông vẫn là sông', d: 'Gặp Thanh Long ở Khúc Sông Mây.', t: 'find', who: 'thanhlong', map: 'than4', x: .8, rw: RW(13, { gem: 50, god: ['long:ao'] }), say: [
      ['thanhlong', 'Ta đi thì lòng sông cạn. Dân làng này sống bằng gì?'],
      ['?', 'q2s', [['Ông về thăm họ mỗi mùa nước', [['thanhlong', 'Mỗi năm một lần. Mang theo cá. Được, ta thích thế.'], ['ni', 'Người ta gọi là mùa nước nổi ạ!']]], ['Cứ hỏi họ xem', ['Ông cụ không chịu đi hôm trước chống gậy ra bờ, nhìn con rồng từ đầu tới đuôi.', ['', 'Ông cụ gật gù: "Mười đời nhà tôi ăn cá của ông rồi. Ông đi chơi vài hôm đi. Chúng tôi trồng rau."'], ['thanhlong', 'Trồng rau. Nghe hay đấy.']]]]],
      ['longvuong', 'Lên mái nhà ta uống trà. Rồng Mây pha. Dở lắm, nhưng nó pha.'], 'Ba con rồng bay thành một hàng, con đầu quay lại trêu con cuối. Dưới bờ, trẻ con chạy theo cho tới khi hết đường.',
      ['ni', 'Bốn góc rồi sư phụ! Xong hết rồi!'], 'Đúng lúc đó, cả bầu trời kêu "két" một tiếng. Bốn góc trời, lần đầu không có ai đỡ.',
      'Tay bạn tự giơ lên trước khi bạn kịp nghĩ. Bốn món đồ thần trên người cùng sáng. Tiếng két ngừng lại.', ['me', 'Không sao. Để ta giữ. Một lát thôi.'], 'Long Vương đang uống trà thì đặt chén xuống.', ['longvuong', '...Ngươi vừa nói gì?']] },
  ] },
  { n: 'Trời có người trực', d: 'Bốn vị thần ngủ cùng một đêm. Đêm ấy ai trông trời?', r: 'Bốn vị thần ngủ rồi, thì cơn mất ngủ nghìn năm của họ thức dậy, thành Đêm Trắng. Lần này không ai phải đỡ trời một mình: cả làng thay ca nhau cho tới sáng. Sáng hôm sau, cổng làng có thêm một tấm bảng trực nhật.', q: [
    { id: 'm1', n: 'Đêm đầu không ai gác', d: 'Nói chuyện với Già Làng.', t: 'talk', rw: RW(13, { hat: 30, no: 5, tri: 5 }), say: [
      ['truong', 'Trời lành thì lành, nhưng mới lành. Như xương gãy vừa liền ấy. Đêm đầu bỏ nẹp ra là đêm khó nhất.'], ['me', 'Gọi bốn vị dậy lại ạ?'], ['truong', 'Không. Người ta vừa mới nằm xuống.'], ['truong', 'Còn con. Con thức mấy đêm rồi?'], ['me', 'Dạ... chắc một hai đêm.'], ['ni', 'Mười một ạ. Con đếm. Đêm nào con cũng giả vờ ngủ để đếm.'],
      'Trong sân, Kim Ô ngủ ngồi, đầu gục lên vai Nguyệt Hàn. Lôi Chấn ngáy như sấm, đúng nghĩa đen. Thanh Long cuộn quanh cây đa ba vòng.',
      ['?', 'q2t', [['Thôi, để họ ngủ. Tối nay con trực', [['truong', 'Một mình?'], ['me', 'Con học của ông đấy.'], ['truong', 'Học cái đó làm gì. Ta làm sai mà. Ta thức bốn mươi năm, rồi đúng cái đêm cần nhất, ta lại ước.']]], ['Tối nay cả làng trực', [['truong', '...Ta canh sao bốn mươi năm, chưa bao giờ nghĩ tới chuyện nhờ ai.'], ['truong', 'Để ta đi gõ cửa.']]]]],
      ['hacdieu', 'Khỏi gõ. Ta nghe rồi. Chia ca đi, ta lấy ca nửa đêm. Đằng nào ta cũng không ngủ.'], ['shop', 'Chị ca đầu! Chị mang chè!'], ['ren', 'Ca gà gáy để ta.'], ['ni', 'Con ca... con ca nào cũng được, miễn là có sư phụ.']] },
    { id: 'm2', n: 'Ca đầu', d: 'Hạ quái ở Cổng Trời.', t: 'kill', map: 'than5', c: 70, auto: 1, rw: RW(13, { tinh: 20, da: 50 }), say: [
      ['ni', 'Có gì đó đang trèo qua cổng. Trắng toát. Không có mắt nhắm, chỉ có mắt mở.'], ['me', 'Giữ cổng. Đừng để con nào xuống làng.']], end: [
      ['me', 'Chúng không cắn. Chúng chỉ thì thầm một câu: "đừng ngủ, đừng ngủ."'], ['ni', 'Con buồn ngủ rồi mà con không dám nhắm mắt nữa.'], ['me', 'Dựa vào đây. Ta thức thay con.'], ['ni', 'Thế ai thức thay sư phụ?'], 'Câu đó bạn không trả lời được.'] },
    { id: 'm3', n: 'Ca nửa đêm', d: 'Gặp Hắc Diệu ở Cổng Trời.', t: 'find', who: 'hacdieu', map: 'than5', x: .42, rw: RW(13.05, { gem: 50, tinh: 20 }), say: [
      ['hacdieu', 'Ta biết thứ này. Mười hai năm nay đêm nào nó cũng ngồi cuối giường ta.'], ['me', 'Nó là gì?'], ['hacdieu', 'Cơn mất ngủ. Của ta thì bé. Của bốn vị kia thì to bằng nửa bầu trời. Họ ngủ rồi, nó không còn chỗ ở, nên nó đi tìm.'], ['hacdieu', 'Mà nó tìm được rồi. Ngươi không thấy lạ à? Mười một đêm. Người thường gục từ đêm thứ ba. Đồ trên người ngươi còn nhớ chủ cũ thức thế nào.'], ['me', '...Nó tìm tôi.'], ['hacdieu', 'Nó cần người thứ năm. Một người gật đầu và nói: một lát thôi.'],
      ['hacdieu', 'Vô Ảnh thì dụ người ta ước. Còn thứ này chỉ hỏi đúng một câu: lỡ ngươi nhắm mắt mà có chuyện thì sao?'],
      ['?', 'q2h', [['Thầy trả lời nó thế nào?', [['hacdieu', 'Ta bảo: thì sáng mai ta dậy, ta giải quyết.'], ['hacdieu', 'Câu đó An dạy ta. Trong bài văn, trang thứ hai.']]], ['Tối nay thầy ngủ đi, tôi gác', [['hacdieu', 'Ngươi á.'], 'Hắn dựa lưng vào cột cổng. Một lát sau, hơi thở hắn đều dần.', ['ni', 'Sư phụ, thầy ngủ thật kìa. Nói nhỏ thôi.']]]]],
      'Phía cuối trời, có thứ gì đó màu trắng đứng thẳng dậy. Dáng đứng ấy quen lắm.'] },
    { id: 'm4', n: 'Đêm Trắng', d: 'Đánh bại Đêm Trắng.', t: 'boss', boss: 'demtrang', c: 1, auto: 1, rw: RW(13.1, { gem: 120, star: 1, god: ['*', '*'] }), say: [
      'Nó mặc mỗi thứ một món: mũ của trăng, găng của nắng, giáp của sét, giày của rồng. Phần còn thức của cả bốn vị, gom lại thành một người.', 'Nó quay mặt lại. Dưới chiếc mũ trăng là khuôn mặt của bạn, tóc bạc trắng, mắt mở to.', ['ni', 'Sư phụ... sao nó giống sư phụ thế?'],
      ['demtrang', 'Vì ta là ngươi, nếu ngươi thức thêm nghìn năm nữa. Không mệt đâu. Rồi ngươi sẽ quen.'],
      ['demtrang', 'Ngươi vừa chớp mắt. Trong lúc đó ngươi đã bỏ lỡ điều gì, ngươi có biết không?'], ['me', 'Không. Mà cũng không sao.']], end: [
      ['demtrang', 'Đưa tay đây. Ngươi giữ góc của ngươi, ta giữ góc của ta. Một lát thôi.'], 'Bạn nhìn bàn tay chìa ra. Rồi nhìn lại phía sau.',
      ['truong', 'Con nói con trực một mình. Đấy, một mình con đông thế này đây.', 'q2t', 0], ['truong', 'Ta gõ cửa nhà thứ nhất, cả làng đã đứng sẵn ngoài sân.', 'q2t', 1],
      ['demtrang', 'Nếu ta tan, ai sẽ thức? Ai sẽ lo cho đủ?'], ['truong', 'Có ta. Ca gà gáy ta đổi với bác Đe rồi.'], ['vu', 'Tôi mang cà phê đây.'], ['loichan', 'CÓ TA NỮA! TA DẬY RỒI!'], ['nguyet', 'Khẽ thôi, Chấn.'],
      ['me', 'Ngươi không cần lo hết. Ở đây đông người lắm.'], { cin: 'd_den' }, ['', 'Đêm Trắng nhìn quanh. Từng người một, tay cầm đèn, đứng dọc tới tận chân trời.', 'phim', 0], ['demtrang', 'Đông... thật.', 'phim', 0], ['', 'Nó ngồi xuống. Mắt nó khép lại, lần đầu tiên. Rồi trời hửng sáng.', 'phim', 0], 'Bạn cởi từng món đồ thần, xếp ngay ngắn bên gốc cây đa. Bạn định nói "để ta ngồi một lát". Nhưng bạn ngủ mất trước chữ "lát".'] },
    { id: 'm5', n: 'Món quà của người hết ca', d: 'Gặp Rồng Mây ở Cổng Trời.', t: 'find', who: 'rong', map: 'than5', x: .8, rw: RW(13.1, { gem: 100, tinh: 30 }), say: [
      'Bạn ngủ một mạch hai ngày. Lúc tỉnh, trên bụng có một tấm chăn, và một đứa trẻ tóc bạc nằm đè lên tấm chăn.', ['rong', 'Dậy rồi à. Ba đứa bọn ta uống trà tới sáng. Trà ta pha. Thanh Long uống ba chén rồi xin nước lọc.'], ['rong', 'Bốn vị nhờ ta nói một câu. Đồ nghề họ gửi, ngươi cứ giữ mà dùng. Nhưng đừng mặc cả lúc ngủ.'],
      ['?', 'q2z', [['Tôi sẽ nhớ cởi ra', [['rong', 'Tốt. Nghìn năm mới có một người học được bài đó mà không phải trả giá.']]], ['Lỡ lúc ngủ có chuyện thì sao?', [['rong', 'Thì có người khác thức. Ngươi vừa thấy rồi đấy thôi.']]]]],
      ['ni', 'Ông Rồng ơi, trời giờ khỏe hẳn chưa?'], ['rong', 'Khỏe rồi. Đêm nay các con đỡ nó bằng rất nhiều tay. Nhiều tay thì nhẹ.']] },
    { id: 'm6', n: 'Bảng trực nhật', d: 'Nói chuyện với Già Làng.', t: 'talk', post: 'd_nhat', rw: RW(13.1, { gem: 377, star: 1, god: ['*'] }), say: [
      'Cổng làng có thêm một tấm bảng. Thép dày ba đốt tay, vẫn là tấm bảng cũ, lau sạch rồi kẻ lại ô.',
      '"Thứ hai: Kim Ô. Thứ ba: Nguyệt Hàn. Thứ tư: Lôi Chấn (nhớ viết ra giấy, đừng gọi). Thứ năm: Thanh Long. Thứ sáu: thầy Dạ. Thứ bảy: cả lớp vỡ lòng."',
      ['me', 'Chủ nhật bỏ trống ạ?'], ['truong', 'Chủ nhật không ai trực. Trời tự lo được một đêm. Ta thử rồi.'],
      ['ni', 'Sư phụ, có thư! Dán tem đàng hoàng! "Mời cả làng xem nhật thực. Trưa thứ hai. Mang theo khoai. Kim Ô và Nguyệt Hàn."'],
      ['truong', 'Đời này con đi hết đường rồi, {TEN}. Nếu muốn đi lại từ đầu, mạnh hơn và gian nan hơn, cứ đến nói với ta.'], ['truong', 'Còn tối nay thì ngủ đi. Ngủ cho ngon. Có người trực rồi.'], ['me', 'Dạ. Còn ông?'], ['truong', 'Ta ngủ rồi. Sáu tiếng. Bà Ốc bảo ta ngáy.']] },
  ] },
];
/* lời chen giữa nhiệm vụ, lời boss, danh sách nhân vật: nối vào MID, TAUNT, PEOPLE ở god.js */
const MID2 = {
  i3: [[.3, [['ni', 'Con vừa ngáp. Con gà kia ngáp theo. Rồi cả đàn ngáp.']]], [.8, [['kimo', 'Ai làm ồn dưới đó? Ta đếm sai mất rồi. Lại phải đếm từ đầu.']]]],
  i4: [[.5, [['ni', 'Sợi này ấm. Con quấn vào cổ được không ạ?'], ['me', 'Một sợi thôi.']]]],
  j1: [[.4, [['ni', 'Con ném quả cầu tuyết lên. Nó chưa rơi xuống nữa.']]], [.85, [['nguyet', 'Đi khẽ thôi. Đừng làm trời sáng.']]]],
  j3: [[.5, [['ni', 'Lá này chỉ viết đúng hai chữ "Kim Ô" rồi thôi. Phần dưới bị nhòe.']]]],
  k1: [[.3, [['loichan', 'BƯỞI! CHỊ BƯỞI ƠI!'], ['ni', 'Ai gọi bưởi vậy sư phụ?']]], [.8, [['loichan', 'KHÔNG AI TRẢ LỜI. LẠI TỪ ĐẦU.']]]],
  k3: [[.5, [['vu', 'Cẩn thận, mảnh đó còn nóng. Tôi biết vì tôi vừa bị bỏng.']]]],
  l2: [[.35, [['thanhlong', '...nước ấm quá... ngủ thêm một lát...']]], [.8, [['ni', 'Con sông vừa trở mình! Con thề là nó vừa trở mình!']]]],
  l3: [[.6, [['me', 'Vảy này có vết nứt cũ. Vết của người đỡ vật nặng.']]]],
  m2: [[.12, [['demtrang', '{TEN}. Ngươi giữ cổng giỏi lắm. Đừng nhắm mắt.'], ['ni', 'Ai gọi tên sư phụ thế?']]], [.3, [['shop', 'Ai chưa ăn chè thì giơ tay! Đánh thì đánh, ăn thì ăn!']]], [.7, [['kenken', 'Đội 3 không còn, nhưng ta vẫn biết gác cổng. Ta lấy cánh trái.']]]],
};
const TAUNT2 = {
  kimo: [[1, [['kimo', 'Ta không ngủ. Ta không được ngủ.']]], [.66, [['kimo', 'Ngươi có biết tối hôm đó ta mơ gì không? Ta mơ mình được nghỉ.']]], [.33, [['ren', 'Này ông! Tắt đèn không phải là quên đâu!'], ['kimo', '...Ai nói đấy?']]], [.12, [['kimo', 'Tay ta... tự mở ra rồi.']]]],
  nguyet: [[1, [['nguyet', 'Lá nào đã gửi? Lá thứ mấy?']]], [.66, [['nguyet', 'Trong lá thứ chín ta viết một câu rất ngốc. Ngươi đọc chưa?'], ['me', 'Câu đó hay mà.']]], [.33, [['suong', 'Chị ơi, em cũng từng gác. Ngủ dậy trời vẫn còn đấy chị ạ!']]], [.12, [['nguyet', 'Trời sắp sáng rồi...']]]],
  loichan: [[1, [['loichan', 'NGƯƠI KHÔNG CÓ TRONG DANH SÁCH! VỀ NHÀ ĐI, BÃO TO LẮM!']]], [.66, [['me', 'Cậu ấy đánh mình mà vẫn lo mình ướt.']]], [.33, [['vu', 'Tôi viết xong rồi! Cậu làm cậu ta đứng yên giúp tôi!']]], [.12, [['loichan', 'TA GỌI ĐỦ TO CHƯA? CÓ AI NGHE KHÔNG?']]]],
  thanhlong: [[1, [['thanhlong', 'Đừng đánh. Trên lưng ta có nhà.']]], [.66, [['longvuong', 'Dân lên cao hết rồi! Cứ đánh!']]], [.33, [['thanhlong', 'Ai gọi ta thế? Giọng này... quen lắm.']]], [.12, [['longvuong', 'Dậy đi! Trà nguội rồi!']]]],
  demtrang: [[1, [['demtrang', 'Đừng ngủ. Đừng ngủ. Đừng ngủ.']]], [.66, [['demtrang', 'Ngươi khóa cửa chưa? Ngươi có chắc không?'], ['ni', 'Con khóa rồi! ...Con khóa chưa nhỉ?']]], [.33, [['hacdieu', 'Trả lời nó như ta dặn!'], ['me', 'Sáng mai ta dậy, ta giải quyết!']]], [.12, [['demtrang', 'Mắt ta... nặng quá.'], ['me', 'Mắt tôi cũng thế.']]]],
};
const PEOPLE2 = [
  ['kimo', 'Người giữ mặt trời', [['i1', 'Vị thần thứ nhất. Nghìn năm chưa dám lặn lấy một lần.'], ['i6', 'Đã được xem hoàng hôn. Chữ viết rất xấu.']]],
  ['nguyet', 'Người giữ mặt trăng', [['j2', 'Giữ trăng đứng yên một chỗ và viết thư suốt đêm.'], ['j6', 'Đã nhận được hồi âm. Từ nay có dán tem.']]],
  ['loichan', 'Vị thần út', [['k2', 'Gọi tên từng người lạc trong bão, từ đầu tới cuối, rồi lại từ đầu.'], ['k6', 'Không nghe được, nhưng đang học nói bằng tay.']]],
  ['thanhlong', 'Con sông biết ngáy', [['l3', 'Nằm yên lâu tới mức quên mình là rồng.'], ['l6', 'Mỗi mùa nước nổi lại về thăm làng chài.']]],
  ['demtrang', 'Cơn mất ngủ', [['m3', 'Phần còn thức của bốn vị thần. Đang tìm người thứ năm, và nó có khuôn mặt của bạn.'], ['m4', 'Đã ngủ.']]],
];
