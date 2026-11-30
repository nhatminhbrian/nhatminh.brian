type Localized = { vi: string; en: string; ko: string };

/**
 * VI / EN / KO copy for the SSEAYP 49th web edition. The English mirrors the original print PDF;
 * signature phrases (SSEAYP 49th, A-RI-GA-TO!, "Thương chào, thương chào!") stay untranslated on purpose.
 */
const t = (vi: string, en: string, ko: string): Localized => ({ vi, en, ko });

export const SSE = {
  welcome: t(
    'Chào mừng bạn đến với câu chuyện bằng hình ảnh của Đoàn đại biểu Việt Nam tham gia SSEAYP lần thứ 49. Đây không chỉ là một bộ sưu tập ảnh, mà là minh chứng cho sự tận hiến của tuổi trẻ - lưu lại tinh thần rực rỡ và những câu chuyện chưa kể phía sau mỗi cột mốc.',
    'Welcome to the visual narrative of the SSEAYP 49th Viet Nam Contingent. This portfolio is more than a collection of images; it is a testament to youthful dedication, capturing the vibrant spirit and untold stories behind every milestone.',
    '제49회 SSEAYP 베트남 대표단의 시각적 이야기에 오신 것을 환영합니다. 이 포트폴리오는 단순한 사진 모음이 아니라, 모든 순간 뒤에 숨은 생동감과 이야기를 담은 청춘의 헌신에 대한 기록입니다.',
  ),
  hello: [
    t(
      'Mình là Nguyễn Nhật Minh (Brian), tân sinh viên Kinh tế Quốc tế tại Học viện Ngoại giao (DAV), với niềm đam mê lớn dành cho kể chuyện bằng hình ảnh.',
      'I’m Nguyen Nhat Minh (Brian), an International Economics freshman at the Diplomatic Academy of Viet Nam (DAV) with a profound passion for visual storytelling.',
      '저는 베트남 외교아카데미(DAV) 국제경제학과 신입생 응우옌 녓 민(Brian)이며, 사진으로 이야기를 전하는 일을 깊이 사랑합니다.',
    ),
    t(
      'Từ Lễ ra quân trang trọng tại Học viện Thanh thiếu niên Việt Nam, talkshow truyền cảm hứng “Xây dựng Thương hiệu Cá nhân, Giữ Bản lĩnh Số” tại USSH, đến Unitour sôi động ở Phòng Truyền thống VinUniversity - được đồng hành cùng Đoàn đại biểu Việt Nam SSEAYP 49 là một vinh dự lớn với mình.',
      'From the proud official Launching Ceremony at the Viet Nam Youth Academy, to the inspiring USSH talkshow “Xây dựng Thương hiệu Cá nhân, Giữ Bản lĩnh Số”, and the dynamic energy of the SSEAYP Unitour at VinUniversity’s Traditional Room, following the SSEAYP 49th Viet Nam Contingent has been a profound privilege.',
      '베트남 청소년 아카데미에서 열린 공식 발대식부터 USSH 토크쇼 “Xây dựng Thương hiệu Cá nhân, Giữ Bản lĩnh Số”, VinUniversity 전통실의 SSEAYP 유니투어까지, SSEAYP 49기 베트남 대표단과 함께한 시간은 큰 영광이었습니다.',
    ),
    t(
      'Hơn cả một bộ ảnh, portfolio này là lời cảm ơn từ tận đáy lòng gửi tới các anh chị đã dẫn dắt mình và những đại biểu đã tin tưởng để mình làm người kể chuyện thầm lặng của họ.',
      'More than just a collection of images, this portfolio is my heartfelt gratitude to the mentors who guided me and the delegates who trusted me to be their silent storyteller.',
      '이 포트폴리오는 사진 모음 그 이상으로, 저를 이끌어 주신 멘토들과 조용한 기록자로 저를 믿어 준 대표단에게 전하는 진심 어린 감사입니다.',
    ),
  ],
  helloSign: t('Chào mừng đến với nhật ký thị giác tuổi trẻ của mình!', 'Welcome to the visual diary of my youth!', '제 청춘의 시각 일기에 오신 것을 환영합니다!'),
  definition: t(
    'Chương trình Tàu Thanh niên Đông Nam Á - Nhật Bản. Một mái nhà nổi, nơi những bản sắc riêng hòa làm một Việt Nam, biến sức nặng của ngoại giao văn hóa thành nhịp đập tự hào nhất của tuổi trẻ.',
    'The Ship for Southeast Asian and Japanese Youth Program. A floating home where individual identities merge into one Viet Nam, turning the heavy weight of cultural diplomacy into the proudest heartbeat of our youth.',
    '동남아시아·일본 청년의 배 프로그램. 각자의 개성이 하나의 베트남으로 모이는 떠다니는 집이자, 문화 외교의 무게를 청춘의 가장 자랑스러운 심장 박동으로 바꾸는 곳.',
  ),
  acts: [
    {
      title: t('Khởi đầu', 'The Beginning', '시작'),
      place: t('Lễ ra quân · Học viện Thanh thiếu niên Việt Nam', 'Launching Ceremony · Viet Nam Youth Academy', '발대식 · 베트남 청소년 아카데미'),
      lede: t(
        'Với thế giới, SSEAYP là một chuyến hải trình ngoại giao. Nhưng qua ống ngắm của mình, đó là một hệ sinh thái của những cảm xúc nguyên bản - nơi người dẫn dắt được tôi luyện, các nền văn hóa va chạm, và những hy sinh thầm lặng diễn ra phía sau cánh gà.',
        'To the world, SSEAYP is a diplomatic voyage. But through my viewfinder, it is an ecosystem of raw emotions. It’s where leaders are forged, cultures collide, and silent sacrifices are made behind the scenes.',
        '세상에게 SSEAYP는 외교의 항해입니다. 하지만 제 뷰파인더 속 SSEAYP는 날것의 감정이 살아 있는 생태계입니다. 리더가 단련되고, 문화가 만나며, 무대 뒤에서 조용한 희생이 이루어지는 곳입니다.',
      ),
      notes: [
        t(
          'Những nhịp đập đầu tiên của văn hóa Việt sống dậy trên sân khấu. Mỗi chuyển động không chỉ là một tiết mục, mà là lời tuyên bố mạnh mẽ về bản sắc, đam mê và sự sẵn sàng vươn ra thế giới.',
          'The first heartbeats of Vietnamese culture brought to life on stage. Every movement is not just a performance, but a fierce declaration of our identity, passion, and readiness to reach out to the world.',
          '무대 위에서 살아난 베트남 문화의 첫 심장 박동. 모든 동작은 단순한 공연이 아니라 우리의 정체성과 열정, 세계로 나아갈 준비가 되었다는 힘찬 선언입니다.',
        ),
        t(
          'Hơn cả một câu hô vui tai, tiếng “Arigato” là dấu ấn của SSEAYP - lời cảm ơn hết mình, tràn đầy năng lượng gửi tới chương trình, đất nước chủ nhà Nhật Bản và từng người đã làm nên chuyến hải trình này.',
          'More than just a catchy chant, the “Arigato” cheer is a SSEAYP signature - a high-energy, full-hearted expression of gratitude to the program, the host country Japan, and every single person who made this voyage possible.',
          '“Arigato” 구호는 단순한 응원이 아니라 SSEAYP의 상징입니다. 프로그램과 개최국 일본, 그리고 이 항해를 가능하게 한 모든 이에게 전하는 힘찬 감사의 표현입니다.',
        ),
        t(
          'Hơn cả một lời chào, đó là lời hứa đoàn kết - minh chứng rõ nhất cho “mái nhà nổi” của chúng mình, nơi những cá nhân khác biệt hòa làm một Việt Nam đầy tự hào.',
          'More than just a greeting, it is a promise of unity - the clearest proof of our “floating home,” where unique individuals merge into one proud Viet Nam.',
          '단순한 인사를 넘어 하나 됨의 약속입니다. 서로 다른 개인이 하나의 자랑스러운 베트남이 되는 “떠다니는 집”의 가장 분명한 증거입니다.',
        ),
      ],
    },
    {
      title: t('Bản sắc', 'The Identity', '정체성'),
      place: t('Talkshow · Trường ĐH Khoa học Xã hội và Nhân văn', 'Talkshow · University of Social Sciences and Humanities', '토크쇼 · 인문사회과학대학교'),
      lede: t(
        'Rời xa ánh đèn rực rỡ của sân khấu ra quân, câu chuyện chuyển từ niềm tự hào dân tộc chung sang quá trình tôi luyện bản sắc cá nhân - lặng lẽ mà mạnh mẽ. Trong một thế giới luôn kết nối, chúng ta là ai, và mang thông điệp gì ra trường quốc tế?',
        'Stepping away from the grand lights of the opening stage, the narrative shifts from collective national pride to the quiet, powerful forging of individual identities. In a world driven by constant connectivity, who are we, and what message do we bring to the global stage?',
        '개막 무대의 화려한 조명을 벗어나, 이야기는 집단의 자긍심에서 개인의 정체성을 조용하지만 힘 있게 다져 가는 과정으로 옮겨 갑니다. 늘 연결된 세상에서 우리는 누구이며, 세계 무대에 어떤 메시지를 전할까요?',
      ),
      notes: [
        t(
          'Hồi này ghi lại những khoảnh khắc đoàn học cách xây dựng thương hiệu cá nhân vững vàng và nuôi dưỡng “bản lĩnh số” cần có để bước vào thời đại mới.',
          'This act captures the moments where our contingent learns to craft steadfast personal brands and cultivate the “digital bravery” needed to navigate the modern era.',
          '이 막은 대표단이 단단한 퍼스널 브랜드를 만들고, 새로운 시대를 헤쳐 나갈 “디지털 용기”를 기르는 순간을 담았습니다.',
        ),
        t(
          'Tại talkshow, máy ảnh của mình không chỉ ghi lại các diễn giả. Phía sau ống kính là những ánh mắt chăm chú, những cái gật đầu, và khát khao cháy bỏng của người trẻ muốn khẳng định giá trị thật của mình.',
          'At the Talkshow, my camera captured more than just the speakers. Beyond the lens, I found attentive eyes, nodding heads, and the burning desire of young minds eager to assert their true value.',
          '토크쇼에서 제 카메라는 연사만을 담지 않았습니다. 렌즈 너머에는 집중하는 눈빛과 끄덕이는 고개, 자신의 진짜 가치를 증명하고 싶은 젊은이들의 뜨거운 열망이 있었습니다.',
        ),
      ],
    },
    {
      title: t('Kết nối', 'The Connection', '연결'),
      place: t('Unitour · Phòng Truyền thống VinUniversity', 'Unitour · VinUniversity Traditional Room', '유니투어 · VinUniversity 전통실'),
      lede: t(
        'Vào một buổi chiều tháng Ba rực rỡ, chuyến hải trình neo lại ở Phòng Truyền thống trang nhã của VinUniversity - nơi di sản SSEAYP vượt khỏi phạm vi đoàn đại biểu và bước thẳng vào cộng đồng rộng lớn hơn.',
        'On a vibrant March afternoon, our voyage anchors at the elegant Traditional Room of VinUniversity - where the legacy of SSEAYP transcends the boundaries of our contingent and steps directly into the wider community.',
        '화창한 3월의 오후, 우리의 항해는 VinUniversity의 우아한 전통실에 닻을 내립니다. 이곳에서 SSEAYP의 유산은 대표단의 경계를 넘어 더 넓은 공동체로 나아갑니다.',
      ),
      notes: [
        t(
          'Dù bạn là ai, đến từ đâu, mọi rào cản đều tan biến dưới mái nhà chung của mạng lưới SSEAYP. Những nụ cười rạng rỡ và sự giao lưu ấm áp trong không gian trang nhã này là mảnh ghép hoàn hảo cho bức chân dung của tuổi trẻ không biên giới.',
          'No matter who you are or where you come from, barriers fade under the shared roof of the SSEAYP network. Bright smiles and warm interactions in this elegant space are the perfect puzzle pieces for a portrait of youth without borders.',
          '누구든, 어디에서 왔든 SSEAYP 네트워크라는 하나의 지붕 아래에서 장벽은 사라집니다. 이 우아한 공간 속 밝은 미소와 따뜻한 교류는 국경 없는 청춘의 초상을 완성하는 조각입니다.',
        ),
        t(
          'Ngoại giao thật sự không chỉ diễn ra trên vùng biển quốc tế; nó lớn lên từ những cuộc trò chuyện và gắn kết chân thành ngay tại quê nhà. Hồi cuối này tôn vinh sức mạnh kết nối và tiềm năng vô hạn của tuổi trẻ - một hệ sinh thái của cảm hứng, giao lưu văn hóa và tầm nhìn chung về một ngày mai không biên giới.',
          'True diplomacy is not confined to international waters; it thrives in the shared conversations and authentic bonds we build right here at home. This final act celebrates the power of networking and the limitless potential of youth - a vibrant ecosystem of inspiration, cultural exchange, and a shared vision for a borderless tomorrow.',
          '진정한 외교는 국제 수역에만 머물지 않습니다. 바로 이곳에서 나누는 대화와 진실한 유대 속에서 자랍니다. 이 막은 네트워킹의 힘과 청춘의 무한한 가능성, 그리고 국경 없는 내일을 향한 공동의 비전을 기립니다.',
        ),
      ],
    },
  ],
  coda: {
    title: t('Cái nôi', 'The Cradle', '요람'),
    place: t('Đoàn TNCS Hồ Chí Minh Học viện Ngoại giao', 'D.A.V Ho Chi Minh Communist Youth Union', '외교아카데미 호찌민 공산청년단'),
    lede: t(
      'Khi chương kết nối bên ngoài khép lại, nó nhẹ nhàng nhắc mình về cội nguồn đã chắp cánh cho chuyến bay - dẫn tới điểm đến cuối cùng và ý nghĩa nhất: nơi mình trân trọng và tự hào gọi là “Nhà”. Đó là Đoàn TNCS Hồ Chí Minh Học viện Ngoại giao - cái nôi đã nuôi dưỡng và tôi luyện mình.',
      'As this chapter of external connection concludes, it gently reminds us of the roots that made this flight possible - leading to the final, most meaningful destination: a place I deeply and proudly call “Home”. That destination is the D.A.V Ho Chi Minh Communist Youth Union - the cradle that nurtured and forged me.',
      '외부와의 연결이라는 장이 마무리되며, 이 비행을 가능하게 한 뿌리를 조용히 떠올리게 합니다. 그리고 가장 의미 있는 마지막 목적지, 제가 자랑스럽게 “집”이라 부르는 곳, 저를 길러 주고 단련시킨 외교아카데미 호찌민 공산청년단에 닿습니다.',
    ),
    body: t(
      'Trở về “Nhà”, mình nhận ra chuyến hải trình này chưa bao giờ chỉ là khám phá thế giới; mà là mang những giá trị tốt đẹp nhất trở về, vun đắp cho nơi đã cho mình đôi cánh. Cảm ơn các anh chị, các đại biểu, và tất cả mọi người đã cùng mình đi hết hành trình này.',
      'Returning “Home”, I realize this voyage was never just about exploring the world; it is about bringing back the finest values to enrich the place that gave me the wings to fly. Thank you to my mentors, the delegates, and to all of you for walking this journey with me.',
      '“집”으로 돌아와 깨닫습니다. 이 항해는 세상을 탐험하는 것만이 아니라, 가장 좋은 가치를 가지고 돌아와 제게 날개를 준 곳을 더 풍요롭게 하는 일이었습니다. 이 여정을 함께해 준 멘토들과 대표단, 그리고 모든 분께 감사드립니다.',
    ),
    sign: t('Mình là Nguyễn Nhật Minh.', 'I am Nguyen Nhat Minh.', '저는 응우옌 녓 민입니다.'),
    thanks: t('Cảm ơn.', 'Thank you.', '감사합니다.'),
  },
  act: t('Hồi', 'Act', '막'),
  view: t('Bấm vào ảnh bất kỳ để xem toàn màn hình', 'Tap any photograph to view it full screen', '사진을 누르면 전체 화면으로 볼 수 있습니다'),
};
