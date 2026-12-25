import { ReadingText } from '../types/curriculum';

export const READING_HSK_12: ReadingText[] = [
  {
    id: '1.1',
    level: 1,
    title: 'Perkenalan Diri',
    sentences: [
      {
        hanzi: '你好！我叫李明，我是中国人。',
        pinyin: 'Nǐ hǎo! Wǒ jiào Lǐ Míng, wǒ shì Zhōngguó rén.',
        indo: 'Halo! Namaku Li Ming, aku orang Tiongkok.',
      },
      {
        hanzi: '我是学生，我的老师是王老师。',
        pinyin: 'Wǒ shì xuésheng, wǒ de lǎoshī shì Wáng lǎoshī.',
        indo: 'Aku seorang pelajar, guruku adalah Guru Wang.',
      },
      {
        hanzi: '我家有四个人：爸爸、妈妈、哥哥和我。',
        pinyin: 'Wǒ jiā yǒu sì ge rén: bàba, māma, gēge hé wǒ.',
        indo: 'Keluargaku ada empat orang: ayah, ibu, kakak laki-laki, dan aku.',
      },
      {
        hanzi: '我喜欢吃米饭，也喜欢喝茶。',
        pinyin: 'Wǒ xǐhuan chī mǐfàn, yě xǐhuan hē chá.',
        indo: 'Aku suka makan nasi, dan juga suka minum teh.',
      },
      {
        hanzi: '你呢？你叫什么名字？你住在哪儿？',
        pinyin: 'Nǐ ne? Nǐ jiào shénme míngzi? Nǐ zhù zài nǎr?',
        indo: 'Kalau kamu? Siapa namamu? Kamu tinggal di mana?',
      },
    ],
    keyWords: [
      { word: '叫', pinyin: 'jiào', meaning: 'dipanggil, bernama' },
      { word: '学生', pinyin: 'xuésheng', meaning: 'pelajar' },
      { word: '老师', pinyin: 'lǎoshī', meaning: 'guru' },
      { word: '家', pinyin: 'jiā', meaning: 'rumah, keluarga' },
      { word: '喜欢', pinyin: 'xǐhuan', meaning: 'suka' },
      { word: '米饭', pinyin: 'mǐfàn', meaning: 'nasi' },
      { word: '名字', pinyin: 'míngzi', meaning: 'nama' },
      { word: '住', pinyin: 'zhù', meaning: 'tinggal' },
    ],
    comprehension: [
      { questionHanzi: '他叫什么名字？', questionIndo: 'Siapa namanya?' },
      { questionHanzi: '他家有几个人？', questionIndo: 'Berapa orang di keluarganya?' },
      { questionHanzi: '他喜欢吃什么，喝什么？', questionIndo: 'Dia suka makan dan minum apa?' },
    ],
    speakingPrompt: 'Perkenalkan dirimu dalam 5 kalimat tanpa melihat teks: nama, pekerjaan, keluarga, makanan kesukaan, tempat tinggal.',
  },
  {
    id: '1.2',
    level: 1,
    title: 'Di Toko',
    sentences: [
      {
        hanzi: '今天天气很好，我和朋友去商店。',
        pinyin: 'Jīntiān tiānqì hěn hǎo, wǒ hé péngyou qù shāngdiàn.',
        indo: 'Hari ini cuacanya sangat bagus, aku dan temanku pergi ke toko.',
      },
      {
        hanzi: '我想买苹果和水。',
        pinyin: 'Wǒ xiǎng mǎi píngguǒ hé shuǐ.',
        indo: 'Aku ingin membeli apel dan air.',
      },
      {
        hanzi: '苹果多少钱？',
        pinyin: 'Píngguǒ duōshao qián?',
        indo: 'Berapa harga apelnya?',
      },
      {
        hanzi: '三块钱一个。',
        pinyin: 'Sān kuài qián yí ge.',
        indo: 'Tiga yuan satu buah.',
      },
      {
        hanzi: '那我买五个。',
        pinyin: 'Nà wǒ mǎi wǔ ge.',
        indo: 'Kalau begitu aku beli lima.',
      },
      {
        hanzi: '谢谢！不客气！再见！',
        pinyin: 'Xièxie! Bú kèqi! Zàijiàn!',
        indo: 'Terima kasih! Sama-sama! Sampai jumpa!',
      },
    ],
    keyWords: [
      { word: '天气', pinyin: 'tiānqì', meaning: 'cuaca' },
      { word: '商店', pinyin: 'shāngdiàn', meaning: 'toko' },
      { word: '买', pinyin: 'mǎi', meaning: 'membeli' },
      { word: '多少钱', pinyin: 'duōshao qián', meaning: 'berapa harganya' },
      { word: '块', pinyin: 'kuài', meaning: 'yuan (bahasa lisan)' },
      { word: '那', pinyin: 'nà', meaning: 'kalau begitu, itu' },
      { word: '不客气', pinyin: 'bú kèqi', meaning: 'sama-sama' },
    ],
    comprehension: [
      { questionHanzi: '他和谁去商店？', questionIndo: 'Dia pergi ke toko dengan siapa?' },
      { questionHanzi: '他买了几个苹果？', questionIndo: 'Berapa apel yang dia beli?' },
    ],
    speakingPrompt: 'Mainkan dialog di toko, tetapi ganti apel dengan barang lain (茶, 水, 书) dan ganti harganya.',
  },
  {
    id: '1.3',
    level: 1,
    title: 'Hari Ini dan Besok',
    sentences: [
      {
        hanzi: '现在是早上七点，我在家吃饭。',
        pinyin: 'Xiànzài shì zǎoshang qī diǎn, wǒ zài jiā chī fàn.',
        indo: 'Sekarang pukul tujuh pagi, aku makan di rumah.',
      },
      {
        hanzi: '八点我去工作。',
        pinyin: 'Bā diǎn wǒ qù gōngzuò.',
        indo: 'Pukul delapan aku pergi bekerja.',
      },
      {
        hanzi: '我在医院工作，我是医生。',
        pinyin: 'Wǒ zài yīyuàn gōngzuò, wǒ shì yīshēng.',
        indo: 'Aku bekerja di rumah sakit, aku seorang dokter.',
      },
      {
        hanzi: '晚上我在家看电影。',
        pinyin: 'Wǎnshang wǒ zài jiā kàn diànyǐng.',
        indo: 'Malam hari aku menonton film di rumah.',
      },
      {
        hanzi: '明天我不工作，我想和朋友去喝茶。',
        pinyin: 'Míngtiān wǒ bù gōngzuò, wǒ xiǎng hé péngyou qù hē chá.',
        indo: 'Besok aku tidak bekerja, aku ingin pergi minum teh dengan teman.',
      },
    ],
    keyWords: [
      { word: '现在', pinyin: 'xiànzài', meaning: 'sekarang' },
      { word: '点', pinyin: 'diǎn', meaning: 'pukul, jam' },
      { word: '早上', pinyin: 'zǎoshang', meaning: 'pagi' },
      { word: '医院', pinyin: 'yīyuàn', meaning: 'rumah sakit' },
      { word: '医生', pinyin: 'yīshēng', meaning: 'dokter' },
      { word: '工作', pinyin: 'gōngzuò', meaning: 'bekerja; pekerjaan' },
      { word: '晚上', pinyin: 'wǎnshang', meaning: 'malam' },
      { word: '电影', pinyin: 'diànyǐng', meaning: 'film' },
      { word: '明天', pinyin: 'míngtiān', meaning: 'besok' },
    ],
    comprehension: [
      { questionHanzi: '他早上几点去工作？', questionIndo: 'Pukul berapa dia berangkat kerja?' },
      { questionHanzi: '他在哪儿工作？', questionIndo: 'Dia bekerja di mana?' },
      { questionHanzi: '明天他想做什么？', questionIndo: 'Besok dia ingin apa?' },
    ],
    speakingPrompt: 'Ceritakan jadwal harianmu memakai pola “我……点……”, minimal 5 kalimat.',
  },
  {
    id: '1.4',
    level: 1,
    title: 'Sakit',
    sentences: [
      {
        hanzi: '昨天我生病了，头很疼。',
        pinyin: 'Zuótiān wǒ shēngbìng le, tóu hěn téng.',
        indo: 'Kemarin aku sakit, kepalaku sangat sakit.',
      },
      {
        hanzi: '我去医院看医生，医生说我要多休息，多喝水。',
        pinyin: 'Wǒ qù yīyuàn kàn yīshēng, yīshēng shuō wǒ yào duō xiūxi, duō hē shuǐ.',
        indo: 'Aku pergi ke rumah sakit menemui dokter; dokter bilang aku harus banyak istirahat dan banyak minum air.',
      },
      {
        hanzi: '他给了我一些药，我一天吃三次。',
        pinyin: 'Tā gěi le wǒ yìxiē yào, wǒ yì tiān chī sān cì.',
        indo: 'Dia memberiku beberapa obat; aku meminumnya tiga kali sehari.',
      },
      {
        hanzi: '因为生病，我今天没有去公司。',
        pinyin: 'Yīnwèi shēngbìng, wǒ jīntiān méiyǒu qù gōngsī.',
        indo: 'Karena sakit, hari ini aku tidak pergi ke kantor.',
      },
      {
        hanzi: '朋友们都给我打电话，问：“你好点儿了吗？”',
        pinyin: 'Péngyoumen dōu gěi wǒ dǎ diànhuà, wèn: “Nǐ hǎo diǎnr le ma?”',
        indo: 'Teman-teman semua meneleponku dan bertanya, “Sudah lebih baik?”',
      },
      {
        hanzi: '我觉得很高兴。',
        pinyin: 'Wǒ juéde hěn gāoxìng.',
        indo: 'Aku merasa sangat senang.',
      },
    ],
    keyWords: [
      { word: '生病', pinyin: 'shēngbìng', meaning: 'sakit, jatuh sakit' },
      { word: '疼', pinyin: 'téng', meaning: 'sakit, nyeri' },
      { word: '休息', pinyin: 'xiūxi', meaning: 'istirahat' },
      { word: '药', pinyin: 'yào', meaning: 'obat' },
      { word: '一些', pinyin: 'yìxiē', meaning: 'beberapa' },
      { word: '因为', pinyin: 'yīnwèi', meaning: 'karena' },
      { word: '公司', pinyin: 'gōngsī', meaning: 'perusahaan, kantor' },
      { word: '觉得', pinyin: 'juéde', meaning: 'merasa' },
    ],
    comprehension: [
      { questionHanzi: '他为什么没有去公司？', questionIndo: 'Mengapa dia tidak ke kantor?' },
      { questionHanzi: '医生说了什么？', questionIndo: 'Apa kata dokter?' },
      { questionHanzi: '药一天吃几次？', questionIndo: 'Obat diminum berapa kali sehari?' },
    ],
    speakingPrompt: 'Ceritakan pengalaman terakhir kamu sakit: apa yang sakit, kamu ke mana, dan apa kata dokter.',
  },
  {
    id: '1.5',
    level: 1,
    title: 'Rumah dan Keluargaku',
    sentences: [
      {
        hanzi: '今年我三十岁，我有一个儿子和一个女儿。',
        pinyin: 'Jīnnián wǒ sānshí suì, wǒ yǒu yí ge érzi hé yí ge nǚ’ér.',
        indo: 'Tahun ini aku berusia tiga puluh tahun; aku punya seorang putra dan seorang putri.',
      },
      {
        hanzi: '儿子九岁，女儿六岁，他们都在学校学习。',
        pinyin: 'Érzi jiǔ suì, nǚ’ér liù suì, tāmen dōu zài xuéxiào xuéxí.',
        indo: 'Putraku sembilan tahun, putriku enam tahun; mereka belajar di sekolah.',
      },
      {
        hanzi: '他们的同学很多，大家都很喜欢他们。',
        pinyin: 'Tāmen de tóngxué hěn duō, dàjiā dōu hěn xǐhuan tāmen.',
        indo: 'Teman sekelas mereka banyak, dan semua orang menyukai mereka.',
      },
      {
        hanzi: '我家还有一只狗和一只猫，它们很可爱。',
        pinyin: 'Wǒ jiā hái yǒu yì zhī gǒu hé yì zhī māo, tāmen hěn kě’ài.',
        indo: 'Di rumahku juga ada seekor anjing dan seekor kucing; mereka sangat lucu.',
      },
      {
        hanzi: '我的房间里有桌子、椅子、电脑和电视。',
        pinyin: 'Wǒ de fángjiān lǐ yǒu zhuōzi, yǐzi, diànnǎo hé diànshì.',
        indo: 'Di kamarku ada meja, kursi, komputer, dan televisi.',
      },
      {
        hanzi: '桌子上有很多书，我最喜欢这本书。',
        pinyin: 'Zhuōzi shang yǒu hěn duō shū, wǒ zuì xǐhuan zhè běn shū.',
        indo: 'Di atas meja ada banyak buku; aku paling suka buku ini.',
      },
      {
        hanzi: '我喜欢读书，也喜欢写字。',
        pinyin: 'Wǒ xǐhuan dúshū, yě xǐhuan xiě zì.',
        indo: 'Aku suka membaca buku dan juga suka menulis aksara.',
      },
      {
        hanzi: '上午我工作，中午吃饭，下午在家听音乐。',
        pinyin: 'Shàngwǔ wǒ gōngzuò, zhōngwǔ chī fàn, xiàwǔ zài jiā tīng yīnyuè.',
        indo: 'Pagi aku bekerja, siang makan, dan sore mendengarkan musik di rumah.',
      },
      {
        hanzi: '我爱我的家。',
        pinyin: 'Wǒ ài wǒ de jiā.',
        indo: 'Aku cinta rumahku.',
      },
    ],
    keyWords: [],
    comprehension: [],
    speakingPrompt: 'Tutup teks, ceritakan ulang isinya dengan kata-katamu sendiri (3–5 kalimat).',
  },
  {
    id: '1.6',
    level: 1,
    title: 'Hari Hujan di Restoran',
    sentences: [
      {
        hanzi: '今天是九月九日，星期日，下午三点零五分。',
        pinyin: 'Jīntiān shì jiǔ yuè jiǔ rì, xīngqīrì, xiàwǔ sān diǎn líng wǔ fēn.',
        indo: 'Hari ini tanggal sembilan September, hari Minggu, pukul tiga lewat lima menit sore.',
      },
      {
        hanzi: '天气不好，下雨了，我坐出租车去饭馆。',
        pinyin: 'Tiānqì bù hǎo, xiàyǔ le, wǒ zuò chūzūchē qù fànguǎn.',
        indo: 'Cuaca buruk, hujan turun, jadi aku naik taksi ke restoran.',
      },
      {
        hanzi: '饭馆前面有很多人，后面有一家商店。',
        pinyin: 'Fànguǎn qiánmiàn yǒu hěn duō rén, hòumiàn yǒu yì jiā shāngdiàn.',
        indo: 'Di depan restoran ada banyak orang, di belakangnya ada sebuah toko.',
      },
      {
        hanzi: '我打电话给朋友：“喂，你在哪儿？”他说：“对不起，我来晚了。”我说：“没关系。”',
        pinyin: 'Wǒ dǎ diànhuà gěi péngyou: “Wèi, nǐ zài nǎr?” Tā shuō: “Duìbuqǐ, wǒ lái wǎn le.” Wǒ shuō: “Méi guānxi.”',
        indo: 'Aku menelepon temanku, “Halo, kamu di mana?” Dia bilang, “Maaf, aku datang terlambat.” Aku bilang, “Tidak apa-apa.”',
      },
      {
        hanzi: '我看见一位漂亮的小姐，问朋友：“她是谁？”他说：“她是李先生的女儿。”',
        pinyin: 'Wǒ kànjiàn yí wèi piàoliang de xiǎojiě, wèn péngyou: “Tā shì shéi?” Tā shuō: “Tā shì Lǐ xiānsheng de nǚ’ér.”',
        indo: 'Aku melihat seorang nona cantik dan bertanya pada temanku, “Siapa dia?” Dia menjawab, “Dia putri Tuan Li.”',
      },
      {
        hanzi: '我们一边吃饭，一边说话。这个菜怎么样？很好吃！你怎么不吃水果？',
        pinyin: 'Wǒmen yìbiān chī fàn, yìbiān shuōhuà. Zhège cài zěnmeyàng? Hěn hǎochī! Nǐ zěnme bù chī shuǐguǒ?',
        indo: 'Kami makan sambil mengobrol. Bagaimana hidangan ini? Enak sekali! Kenapa kamu tidak makan buah?',
      },
      {
        hanzi: '吃完饭，我去商店买东西，买了一件衣服。',
        pinyin: 'Chī wán fàn, wǒ qù shāngdiàn mǎi dōngxi, mǎi le yí jiàn yīfu.',
        indo: 'Selesai makan, aku pergi ke toko berbelanja dan membeli sepotong pakaian.',
      },
    ],
    keyWords: [],
    comprehension: [],
    speakingPrompt: 'Tutup teks, ceritakan ulang isinya dengan kata-katamu sendiri (3–5 kalimat).',
  },
  {
    id: '1.7',
    level: 1,
    title: 'Keluarga dan Makanan Sehari-hari',
    sentences: [
      {
        hanzi: '我家有六个人：男的有爸爸、哥哥和弟弟，女的有妈妈、妹妹和我。',
        pinyin: 'Wǒ jiā yǒu liù ge rén: nán de yǒu bàba, gēge hé dìdi, nǚ de yǒu māma, mèimei hé wǒ.',
        indo: 'Keluargaku ada enam orang: yang laki-laki ayah, kakak, dan adik; yang perempuan ibu, adik perempuan, dan aku.',
      },
      {
        hanzi: '哥哥是大学生，弟弟是中学生，妹妹是小学生，他们每天都去上学。',
        pinyin: 'Gēge shì dàxuéshēng, dìdi shì zhōngxuéshēng, mèimei shì xiǎoxuéshēng, tāmen měitiān dōu qù shàngxué.',
        indo: 'Kakak mahasiswa, adik laki-laki siswa SMP, adik perempuan siswa SD; mereka tiap hari pergi sekolah.',
      },
      {
        hanzi: '弟弟的中学离家很近，我小时候的小学也在那儿。',
        pinyin: 'Dìdi de zhōngxué lí jiā hěn jìn, wǒ xiǎo shíhou de xiǎoxué yě zài nàr.',
        indo: 'SMP adikku dekat rumah, dan SD-ku waktu kecil juga ada di sana.',
      },
      {
        hanzi: '妈妈和妹妹喜欢做饭，她们每天早上做早饭。',
        pinyin: 'Māma hé mèimei xǐhuan zuòfàn, tāmen měitiān zǎoshang zuò zǎofàn.',
        indo: 'Ibu dan adik perempuan suka memasak; tiap pagi mereka membuat sarapan.',
      },
      {
        hanzi: '早饭有包子和面条儿，午饭我们常常在学校吃。',
        pinyin: 'Zǎofàn yǒu bāozi hé miàntiáor, wǔfàn wǒmen chángcháng zài xuéxiào chī.',
        indo: 'Sarapan ada bakpao dan mi; makan siang kami sering di sekolah.',
      },
      {
        hanzi: '那些包子很好吃，一半是我的，一半是弟弟的。',
        pinyin: 'Nàxiē bāozi hěn hǎochī, yíbàn shì wǒ de, yíbàn shì dìdi de.',
        indo: 'Bakpao-bakpao itu enak; separuh untukku, separuh untuk adik.',
      },
      {
        hanzi: '白天我们都去上学或者上班，晚上才回家。',
        pinyin: 'Báitiān wǒmen dōu qù shàngxué huòzhě shàngbān, wǎnshang cái huíjiā.',
        indo: 'Siang hari kami semua sekolah atau bekerja, malam baru pulang.',
      },
      {
        hanzi: '上星期我病了，去看病，医生说没事，休息一下就好。',
        pinyin: 'Shàng xīngqī wǒ bìng le, qù kànbìng, yīshēng shuō méishì, xiūxi yíxià jiù hǎo.',
        indo: 'Minggu lalu aku sakit dan ke dokter; dokter bilang tidak apa-apa, istirahat sebentar akan sembuh.',
      },
      {
        hanzi: '我的同事小红有一个男朋友，他们常常去电影院，那儿的电影很好看。',
        pinyin: 'Wǒ de tóngshì Xiǎo Hóng yǒu yí ge nánpéngyou, tāmen chángcháng qù diànyǐngyuàn, nàr de diànyǐng hěn hǎokàn.',
        indo: 'Rekan kerjaku Xiao Hong punya pacar; mereka sering ke bioskop dan film di sana bagus.',
      },
      {
        hanzi: '电影院旁边有书店，书店里有些人在看书，书店外边是饭店。',
        pinyin: 'Diànyǐngyuàn pángbiān yǒu shūdiàn, shūdiàn lǐ yǒu yìxiē rén zài kàn shū, shūdiàn wàibian shì fàndiàn.',
        indo: 'Di samping bioskop ada toko buku, di dalamnya banyak orang membaca, dan di luarnya ada restoran.',
      },
      {
        hanzi: '饭店里的歌很好听，有些地方很好玩儿。',
        pinyin: 'Fàndiàn lǐ de gē hěn hǎotīng, yǒuxiē dìfang hěn hǎowánr.',
        indo: 'Lagu di restoran itu enak didengar dan beberapa tempatnya seru.',
      },
      {
        hanzi: '一位女士问我：“请问，哪个是书店？”我说：“那个，就在那儿。”',
        pinyin: 'Yí wèi nǚshì wèn wǒ: “Qǐngwèn, nǎge shì shūdiàn?” Wǒ shuō: “Nàge, jiù zài nàr.”',
        indo: 'Seorang nyonya bertanya, “Permisi, yang mana toko buku?” Kujawab, “Yang itu, tepat di sana.”',
      },
      {
        hanzi: '小朋友问我：“你家在哪里？”我说：“就在书店后面。”',
        pinyin: 'Xiǎopéngyou wèn wǒ: “Nǐ jiā zài nǎlǐ?” Wǒ shuō: “Jiù zài shūdiàn hòumiàn.”',
        indo: 'Seorang anak kecil bertanya, “Rumahmu di mana?” Kujawab, “Tepat di belakang toko buku.”',
      },
    ],
    keyWords: [],
    comprehension: [],
    speakingPrompt: 'Tutup teks, ceritakan ulang isinya dengan kata-katamu sendiri (3–5 kalimat).',
  },
  {
    id: '2.1',
    level: 2,
    title: 'Ulang Tahun Adikku',
    sentences: [
      {
        hanzi: '今天是妹妹的生日，我和姐姐、弟弟都准备了礼物。',
        pinyin: 'Jīntiān shì mèimei de shēngrì, wǒ hé jiějie, dìdi dōu zhǔnbèi le lǐwù.',
        indo: 'Hari ini ulang tahun adik perempuanku; aku, kakak perempuan, dan adik laki-laki semua menyiapkan hadiah.',
      },
      {
        hanzi: '我送她一块手表，姐姐送她一件衣服，她最喜欢的颜色是红色和黑色。',
        pinyin: 'Wǒ sòng tā yí kuài shǒubiǎo, jiějie sòng tā yí jiàn yīfu, tā zuì xǐhuan de yánsè shì hóngsè hé hēisè.',
        indo: 'Aku memberinya sebuah jam tangan, kakak memberinya pakaian; warna kesukaannya adalah merah dan hitam.',
      },
      {
        hanzi: '妹妹今天穿着红色的新衣服，真漂亮。',
        pinyin: 'Mèimei jīntiān chuānzhe hóngsè de xīn yīfu, zhēn piàoliang.',
        indo: 'Hari ini adikku memakai baju baru berwarna merah, cantik sekali.',
      },
      {
        hanzi: '桌子上有鱼、鸡蛋和西瓜，还有牛奶和咖啡。',
        pinyin: 'Zhuōzi shang yǒu yú, jīdàn hé xīguā, hái yǒu niúnǎi hé kāfēi.',
        indo: 'Di atas meja ada ikan, telur, dan semangka, juga susu dan kopi.',
      },
      {
        hanzi: '客人们进来，大家一起说：“生日快乐！”',
        pinyin: 'Kèrénmen jìnlái, dàjiā yìqǐ shuō: “Shēngrì kuàilè!”',
        indo: 'Para tamu masuk dan semua serempak berkata, “Selamat ulang tahun!”',
      },
      {
        hanzi: '妹妹笑着说：“欢迎，欢迎！您请坐。”',
        pinyin: 'Mèimei xiàozhe shuō: “Huānyíng, huānyíng! Nín qǐng zuò.”',
        indo: 'Adikku tersenyum dan berkata, “Selamat datang! Silakan duduk.”',
      },
      {
        hanzi: '孩子们正在房间里唱歌、跳舞，大家都很快乐。',
        pinyin: 'Háizimen zhèngzài fángjiān lǐ chànggē, tiàowǔ, dàjiā dōu hěn kuàilè.',
        indo: 'Anak-anak sedang bernyanyi dan menari di dalam kamar; semua orang sangat gembira.',
      },
      {
        hanzi: '我坐在妹妹旁边，姐姐在左边，弟弟在右边。',
        pinyin: 'Wǒ zuò zài mèimei pángbiān, jiějie zài zuǒbiān, dìdi zài yòubiān.',
        indo: 'Aku duduk di samping adikku, kakak di sebelah kiri, adik laki-laki di sebelah kanan.',
      },
      {
        hanzi: '唱完歌，我们说：“开始吃蛋糕吧！”然后又玩儿了很多游戏。',
        pinyin: 'Chàng wán gē, wǒmen shuō: “Kāishǐ chī dàngāo ba!” Ránhòu yòu wánr le hěn duō yóuxì.',
        indo: 'Selesai bernyanyi, kami berkata, “Ayo mulai makan kue!” Lalu kami bermain banyak permainan.',
      },
    ],
    keyWords: [],
    comprehension: [],
    speakingPrompt: 'Tutup teks, ceritakan ulang isinya dengan kata-katamu sendiri (3–5 kalimat).',
  },
  {
    id: '2.2',
    level: 2,
    title: 'Sehari di Sekolah',
    sentences: [
      {
        hanzi: '我们的教室在三楼，是三零五号房间。',
        pinyin: 'Wǒmen de jiàoshì zài sān lóu, shì sān líng wǔ hào fángjiān.',
        indo: 'Kelas kami ada di lantai tiga, yaitu ruang nomor 305.',
      },
      {
        hanzi: '每天从八点开始上课，今天的课是汉语课。',
        pinyin: 'Měitiān cóng bā diǎn kāishǐ shàngkè, jīntiān de kè shì Hànyǔ kè.',
        indo: 'Setiap hari pelajaran dimulai pukul delapan; hari ini pelajarannya bahasa Mandarin.',
      },
      {
        hanzi: '老师姓李，她让我们多说话，多练习。',
        pinyin: 'Lǎoshī xìng Lǐ, tā ràng wǒmen duō shuōhuà, duō liànxí.',
        indo: 'Guru kami bermarga Li; dia meminta kami banyak berbicara dan berlatih.',
      },
      {
        hanzi: '老师讲得很快，有的同学听不懂，老师就讲得慢一点儿。',
        pinyin: 'Lǎoshī jiǎng de hěn kuài, yǒude tóngxué tīng bù dǒng, lǎoshī jiù jiǎng de màn yìdiǎnr.',
        indo: 'Guru menjelaskan sangat cepat; ada murid yang tidak paham, jadi guru menjelaskan lebih pelan.',
      },
      {
        hanzi: '下个星期有考试，我要好好准备，因为去年我做错了很多题。',
        pinyin: 'Xià ge xīngqī yǒu kǎoshì, wǒ yào hǎohāo zhǔnbèi, yīnwèi qùnián wǒ zuò cuò le hěn duō tí.',
        indo: 'Minggu depan ada ujian; aku harus bersiap dengan baik karena tahun lalu aku salah mengerjakan banyak soal.',
      },
      {
        hanzi: '下课以后，我们去运动：我喜欢游泳，他喜欢打篮球，同学们喜欢踢足球。',
        pinyin: 'Xiàkè yǐhòu, wǒmen qù yùndòng: wǒ xǐhuan yóuyǒng, tā xǐhuan dǎ lánqiú, tóngxuémen xǐhuan tī zúqiú.',
        indo: 'Setelah pelajaran, kami berolahraga: aku suka berenang, dia suka basket, teman-teman suka sepak bola.',
      },
      {
        hanzi: '他很胖，有九十公斤，所以跑得很慢，一会儿就累了。',
        pinyin: 'Tā hěn pàng, yǒu jiǔshí gōngjīn, suǒyǐ pǎo de hěn màn, yíhuìr jiù lèi le.',
        indo: 'Dia gemuk, beratnya sembilan puluh kilo, jadi larinya lambat dan sebentar saja sudah capek.',
      },
      {
        hanzi: '运动以后，我们去洗手，洗脸。',
        pinyin: 'Yùndòng yǐhòu, wǒmen qù xǐ shǒu, xǐ liǎn.',
        indo: 'Setelah berolahraga, kami pergi mencuci tangan dan muka.',
      },
      {
        hanzi: '你们知道吗？学习汉语很快乐。',
        pinyin: 'Nǐmen zhīdào ma? Xuéxí Hànyǔ hěn kuàilè.',
        indo: 'Tahukah kalian? Belajar bahasa Mandarin itu menyenangkan.',
      },
    ],
    keyWords: [],
    comprehension: [],
    speakingPrompt: 'Tutup teks, ceritakan ulang isinya dengan kata-katamu sendiri (3–5 kalimat).',
  },
  {
    id: '2.3',
    level: 2,
    title: 'Menjelang Tahun Baru: Pergi ke Luar Negeri',
    sentences: [
      {
        hanzi: '快要过年了，我想和家人出国旅游，去一个外国城市。',
        pinyin: 'Kuàiyào guònián le, wǒ xiǎng hé jiārén chūguó lǚyóu, qù yí ge wàiguó chéngshì.',
        indo: 'Sebentar lagi Tahun Baru; aku ingin berwisata ke luar negeri bersama keluarga, ke sebuah kota asing.',
      },
      {
        hanzi: '出去以前，我在本子上写下姓名和电话，还带了一支笔。',
        pinyin: 'Chūqù yǐqián, wǒ zài běnzi shang xiě xià xìngmíng hé diànhuà, hái dài le yì zhī bǐ.',
        indo: 'Sebelum berangkat, aku menulis nama dan telepon di buku catatan dan membawa sebatang pena.',
      },
      {
        hanzi: '我们坐公交车去机场，没有打车，因为打车太贵了。',
        pinyin: 'Wǒmen zuò gōngjiāochē qù jīchǎng, méiyǒu dǎchē, yīnwèi dǎchē tài guì le.',
        indo: 'Kami naik bus ke bandara, tidak naik taksi karena taksi terlalu mahal.',
      },
      {
        hanzi: '到了酒店，我打开门，走了进去，放下行李。',
        pinyin: 'Dào le jiǔdiàn, wǒ dǎkāi mén, zǒu le jìnqù, fàngxià xíngli.',
        indo: 'Sampai di hotel, aku membuka pintu, masuk ke dalam, dan menurunkan bagasi.',
      },
      {
        hanzi: '往左走是药店，往右走是商场，我们不好意思问路，就看了地图。',
        pinyin: 'Wǎng zuǒ zǒu shì yàodiàn, wǎng yòu zǒu shì shāngchǎng, wǒmen bù hǎo yìsi wèn lù, jiù kàn le dìtú.',
        indo: 'Ke kiri ada apotek, ke kanan ada pusat belanja; kami segan bertanya jalan, jadi melihat peta.',
      },
      {
        hanzi: '商场里有一个男孩儿和一个女孩儿，听说他们从小就学汉语。',
        pinyin: 'Shāngchǎng lǐ yǒu yí ge nánháir hé yí ge nǚháir, tīngshuō tāmen cóngxiǎo jiù xué Hànyǔ.',
        indo: 'Di pusat belanja ada seorang anak laki-laki dan seorang anak perempuan; katanya mereka belajar Mandarin sejak kecil.',
      },
      {
        hanzi: '两个小孩儿这么小，汉语说得那么好，让我很吃惊。',
        pinyin: 'Liǎng ge xiǎoháir zhème xiǎo, Hànyǔ shuō de nàme hǎo, ràng wǒ hěn chījīng.',
        indo: 'Dua anak itu masih sangat kecil tetapi bahasa Mandarinnya begitu bagus; aku terkejut.',
      },
      {
        hanzi: '我点了红茶，朋友点了绿茶，孩子要奶茶，他们用的是白色和绿色的杯子。',
        pinyin: 'Wǒ diǎn le hóngchá, péngyou diǎn le lǜchá, háizi yào nǎichá, tāmen yòng de shì báisè hé lǜsè de bēizi.',
        indo: 'Aku memesan teh hitam, temanku teh hijau, anak minta teh susu; mereka memakai gelas putih dan hijau.',
      },
      {
        hanzi: '男孩儿说他明年上高中，开学以后会很忙，但他很高兴。',
        pinyin: 'Nánháir shuō tā míngnián shàng gāozhōng, kāixué yǐhòu huì hěn máng, dàn tā hěn gāoxìng.',
        indo: 'Anak laki-laki itu bilang tahun depan dia masuk SMA dan setelah masuk sekolah akan sibuk, tetapi dia senang.',
      },
      {
        hanzi: '下午我们买了门票去玩儿，还在河里游了一会儿。',
        pinyin: 'Xiàwǔ wǒmen mǎi le ménpiào qù wánr, hái zài hé lǐ yóu le yíhuìr.',
        indo: 'Sore hari kami membeli tiket masuk dan bermain, bahkan berenang sebentar di sungai.',
      },
      {
        hanzi: '我们住一间大房间，床下面有一个小箱子。',
        pinyin: 'Wǒmen zhù yì jiān dà fángjiān, chuáng xiàmiàn yǒu yí ge xiǎo xiāngzi.',
        indo: 'Kami menginap di satu kamar besar; di bawah tempat tidur ada sebuah koper kecil.',
      },
      {
        hanzi: '晚上没意思，我们走上来又走下去，然后回去睡觉了。',
        pinyin: 'Wǎnshang méi yìsi, wǒmen zǒu shànglái yòu zǒu xiàqù, ránhòu huíqù shuìjiào le.',
        indo: 'Malamnya membosankan; kami naik turun tangga lalu kembali tidur.',
      },
      {
        hanzi: '我正看着电视，朋友说：“不要那样，早点儿睡吧。”',
        pinyin: 'Wǒ zhèng kànzhe diànshì, péngyou shuō: “Búyào nàyàng, zǎodiǎnr shuì ba.”',
        indo: 'Aku sedang menonton televisi ketika temanku berkata, “Jangan begitu, tidurlah lebih awal.”',
      },
    ],
    keyWords: [],
    comprehension: [],
    speakingPrompt: 'Tutup teks, ceritakan ulang isinya dengan kata-katamu sendiri (3–5 kalimat).',
  },
];
