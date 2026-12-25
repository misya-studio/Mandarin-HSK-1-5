import { CalendarDay, SeedCharacter } from '../types/curriculum';
import { detectTone } from '../utils/tone';
import { getSeedMeaning } from './seedMeanings';

function s(raw: string): SeedCharacter[] {
  return raw
    .split('·')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [char, pinyin = ''] = entry.split(/\s+/);
      return {
        char,
        pinyin,
        tone: detectTone(pinyin),
        meaningId: getSeedMeaning(char),
      };
    });
}

export const CALENDAR_60_DAYS: CalendarDay[] = [
  // Fase 1: Hari 1–20 (Dasar, Radikal Inti & Benchmark Fase 1)
  { day: 1, phase: 1, focus: '氵 · air & cairan', seeds: s('河 hé · 海 hǎi · 洗 xǐ · 渴 kě · 游 yóu · 泳 yǒng · 满 mǎn · 汤 tāng · 泪 lèi · 流 liú') },
  { day: 2, phase: 1, focus: '亻 · orang', seeds: s('你 nǐ · 他 tā · 们 men · 住 zhù · 体 tǐ · 候 hòu · 件 jiàn · 低 dī · 使 shǐ · 便 biàn') },
  { day: 3, phase: 1, focus: '口 · mulut & suara', seeds: s('吃 chī · 喝 hē · 叫 jiào · 听 tīng · 唱 chàng · 吗 ma · 呢 ne · 响 xiǎng · 咳 ké · 嗽 sòu') },
  { day: 4, phase: 1, focus: '扌 · aksi tangan', seeds: s('打 dǎ · 找 zhǎo · 把 bǎ · 接 jiē · 换 huàn · 提 tí · 抱 bào · 推 tuī · 拉 lā · 擦 cā') },
  { day: 5, phase: 1, focus: '讠 · ucapan & bahasa', seeds: s('说 shuō · 话 huà · 请 qǐng · 读 dú · 课 kè · 谁 shuí · 词 cí · 语 yǔ · 试 shì · 译 yì') },
  { day: 6, phase: 1, focus: '心 / 忄 · perasaan & pikiran', seeds: s('想 xiǎng · 急 jí · 忙 máng · 快 kuài · 怕 pà · 情 qíng · 忘 wàng · 意 yì · 惯 guàn · 懂 dǒng') },
  { day: 7, phase: 1, focus: '日 dan 月 · waktu & tubuh', seeds: s('时 shí · 明 míng · 晚 wǎn · 暖 nuǎn · 朋 péng · 脸 liǎn · 腿 tuǐ · 暑 shǔ · 服 fú · 胖 pàng') },
  { day: 8, phase: 1, focus: '木 dan 艹 · kayu & tumbuhan', seeds: s('树 shù · 桌 zhuō · 椅 yǐ · 花 huā · 茶 chá · 菜 cài · 桥 qiáo · 极 jí · 药 yào · 草 cǎo') },
  { day: 9, phase: 1, focus: '辶, 足, 走 · gerakan', seeds: s('过 guò · 近 jìn · 远 yuǎn · 跑 pǎo · 跳 tiào · 起 qǐ · 运 yùn · 送 sòng · 踢 tī · 超 chāo') },
  { day: 10, phase: 1, focus: '女, 子, 父 · keluarga', seeds: s('妈 mā · 姐 jiě · 好 hǎo · 孩 hái · 学 xué · 爸 bà · 妹 mèi · 奶 nǎi · 始 shǐ · 孙 sūn') },
  { day: 11, phase: 1, focus: '钅, 纟, 贝 · logam, benang, uang', seeds: s('钱 qián · 错 cuò · 红 hóng · 给 gěi · 贵 guì · 费 fèi · 银 yín · 绿 lǜ · 练 liàn · 购 gòu') },
  { day: 12, phase: 1, focus: '宀, 广, 户, 口 · bangunan & ruang', seeds: s('家 jiā · 室 shì · 店 diàn · 房 fáng · 园 yuán · 图 tú · 安 ān · 客 kè · 国 guó · 底 dǐ') },
  { day: 13, phase: 1, focus: '疒, 目, 耳 · sakit & indra', seeds: s('病 bìng · 疼 téng · 眼 yǎn · 睛 jīng · 聊 liáo · 聪 cōng · 瘦 shòu · 睡 shuì · 看 kàn · 联 lián') },
  { day: 14, phase: 1, focus: '刂, 力, 页 · pisau, tenaga, kepala', seeds: s('到 dào · 别 bié · 动 dòng · 努 nǔ · 题 tí · 顾 gù · 刚 gāng · 助 zhù · 须 xū · 顺 shùn') },
  { day: 15, phase: 1, focus: 'Fonetik 青 · 包 · 方', seeds: s('请 qǐng · 晴 qíng · 饱 bǎo · 包 bāo · 放 fàng · 访 fǎng · 静 jìng · 精 jīng · 方 fāng · 青 qīng') },
  { day: 16, phase: 1, focus: 'Fonetik 马 · 门 · 也', seeds: s('马 mǎ · 妈 mā · 骂 mà · 门 mén · 问 wèn · 闻 wén · 也 yě · 地 dì · 她 tā · 池 chí') },
  { day: 17, phase: 1, focus: 'Fonetik 占 · 尧 · 仑', seeds: s('占 zhàn · 站 zhàn · 点 diǎn · 烧 shāo · 晓 xiǎo · 绕 rào · 论 lùn · 轮 lún · 饶 ráo · 战 zhàn') },
  { day: 18, phase: 1, focus: 'Unit inti & 多音字', seeds: s('我 wǒ · 是 shì · 再 zài · 乐 lè · 长 cháng · 重 zhòng · 为 wéi · 发 fā · 着 zhe · 还 hái') },
  { day: 19, phase: 1, focus: 'Perbaikan daftar merah (mirip)', seeds: s('己 jǐ · 已 yǐ · 人 rén · 入 rù · 土 tǔ · 士 shì · 天 tiān · 夫 fū · 问 wèn · 间 jiān') },
  { day: 20, phase: 1, isReviewDay: true, focus: 'Tolok ukur Fase 1', seeds: s('买 mǎi · 卖 mài · 喝 hē · 渴 kě · 贝 bèi · 见 jiàn · 干 gān · 千 qiān · 太 tài · 犬 quǎn') },

  // Fase 2: Hari 21–41 (Pengembangan Kosakata berdasarkan Radikal & Bidang Makna)
  { day: 21, phase: 2, focus: '月 tubuh, 扌, 令', seeds: s('腰 yāo · 胃 wèi · 肌 jī · 脑 nǎo · 扶 fú · 摔 shuāi · 摇 yáo · 铃 líng · 领 lǐng · 令 lìng') },
  { day: 22, phase: 2, focus: '扌 aksi tangan I', seeds: s('挡 dǎng · 搞 gǎo · 捡 jiǎn · 挤 jǐ · 抢 qiǎng · 拆 chāi · 插 chā · 抽 chōu · 摸 mō · 握 wò') },
  { day: 23, phase: 2, focus: '扌 aksi tangan II', seeds: s('搜 sōu · 摘 zhāi · 抓 zhuā · 拼 pīn · 挑 tiāo · 拖 tuō · 拥 yōng · 拔 bá · 拍 pāi · 捐 juān') },
  { day: 24, phase: 2, focus: '足 / 辶 gerakan', seeds: s('躲 duǒ · 追 zhuī · 退 tuì · 递 dì · 迎 yíng · 迷 mí · 返 fǎn · 逐 zhú · 避 bì · 跑 pǎo') },
  { day: 25, phase: 2, focus: '讠 ucapan formal', seeds: s('评 píng · 询 xún · 讲 jiǎng · 论 lùn · 诊 zhěn · 证 zhèng · 诗 shī · 议 yì · 谨 jǐn · 谈 tán') },
  { day: 26, phase: 2, focus: '忄 / 心 perasaan', seeds: s('惊 jīng · 悄 qiāo · 愿 yuàn · 忍 rěn · 恋 liàn · 恭 gōng · 念 niàn · 慎 shèn · 忽 hū · 怪 guài') },
  { day: 27, phase: 2, isReviewDay: true, focus: 'Review / uji cepat', seeds: s('腰 yāo · 摔 shuāi · 扶 fú · 铃 líng · 拆 chāi · 抢 qiǎng · 追 zhuī · 评 píng · 愿 yuàn · 慎 shèn') },
  { day: 28, phase: 2, focus: '氵 cairan & kondisi', seeds: s('漏 lòu · 洒 sǎ · 浅 qiǎn · 淡 dàn · 滑 huá · 湿 shī · 沉 chén · 滚 gǔn · 沙 shā · 涨 zhǎng') },
  { day: 29, phase: 2, focus: '火 panas & memasak', seeds: s('炒 chǎo · 煮 zhǔ · 炸 zhá · 烧 shāo · 燃 rán · 灯 dēng · 灰 huī · 烤 kǎo · 热 rè · 暖 nuǎn') },
  { day: 30, phase: 2, focus: '食 · 米 · 酉 makanan', seeds: s('饼 bǐng · 粮 liáng · 醉 zuì · 饮 yǐn · 餐 cān · 酸 suān · 甜 tián · 豆 dòu · 米 mǐ · 蔬 shū') },
  { day: 31, phase: 2, focus: '衤 · 丝 pakaian & benang', seeds: s('裤 kù · 装 zhuāng · 套 tào · 巾 jīn · 纪 jì · 纷 fēn · 绕 rào · 线 xiàn · 结 jié · 紫 zǐ') },
  { day: 32, phase: 2, focus: '钅 logam & alat', seeds: s('锅 guō · 锁 suǒ · 针 zhēn · 铁 tiě · 键 jiàn · 销 xiāo · 钟 zhōng · 剪 jiǎn · 刀 dāo · 尺 chǐ') },
  { day: 33, phase: 2, focus: '宀 · 广 · 门 bangunan', seeds: s('宿 sù · 寓 yù · 室 shì · 宽 kuān · 库 kù · 厦 shà · 床 chuáng · 闭 bì · 闲 xián · 闹 nào') },
  { day: 34, phase: 2, isReviewDay: true, focus: 'Review / uji cepat', seeds: s('漏 lòu · 烧 shāo · 饼 bǐng · 套 tào · 锅 guō · 宿 sù · 湿 shī · 滑 huá · 沉 chén · 宽 kuān') },
  { day: 35, phase: 2, focus: '贝 uang & nilai', seeds: s('赔 péi · 赠 zèng · 费 fèi · 贡 gòng · 贴 tiē · 资 zī · 贵 guì · 赞 zàn · 赛 sài · 货 huò') },
  { day: 36, phase: 2, focus: '禾 panen & pertanian', seeds: s('种 zhòng · 税 shuì · 秘 mì · 稳 wěn · 移 yí · 程 chéng · 称 chēng · 季 jì · 科 kē · 租 zū') },
  { day: 37, phase: 2, focus: '木 kayu & buah', seeds: s('柜 guì · 架 jià · 梨 lí · 桃 táo · 橘 jú · 橙 chéng · 橡 xiàng · 材 cái · 极 jí · 构 gòu') },
  { day: 38, phase: 2, focus: '土 · 石 · 山 bumi', seeds: s('墙 qiáng · 堆 duī · 堵 dǔ · 填 tián · 域 yù · 硬 yìng · 碎 suì · 碰 pèng · 石 shí · 场 chǎng') },
  { day: 39, phase: 2, focus: '虫 · 犭 hewan & serangga', seeds: s('蛇 shé · 蝴 hú · 蝶 dié · 猴 hóu · 猪 zhū · 兔 tù · 鸭 yā · 昆 kūn · 虫 chóng · 翅 chì') },
  { day: 40, phase: 2, focus: '阝 · 车 tempat & kendaraan', seeds: s('阶 jiē · 陆 lù · 陌 mò · 隔 gé · 邮 yóu · 辆 liàng · 轻 qīng · 输 shū · 载 zài · 辑 jí') },
  { day: 41, phase: 2, isReviewDay: true, focus: 'Review / uji cepat', seeds: s('赔 péi · 稳 wěn · 柜 guì · 墙 qiáng · 碎 suì · 蛇 shé · 猴 hóu · 阶 jiē · 辆 liàng · 载 zài') },

  // Fase 3: Hari 42–60 (Keluarga Bunyi, Kata Formal & Ujian Akhir)
  { day: 42, phase: 3, focus: 'Bunyi 仓 · 兆 · 令 · 巴', seeds: s('抢 qiǎng · 创 chuàng · 桃 táo · 挑 tiāo · 跳 tiào · 铃 líng · 领 lǐng · 令 lìng · 把 bǎ · 吧 ba') },
  { day: 43, phase: 3, focus: 'Bunyi 古 · 胡', seeds: s('古 gǔ · 故 gù · 固 gù · 苦 kǔ · 胡 hú · 湖 hú · 蝴 hú · 糊 hú · 鼓 gǔ · 居 jū') },
  { day: 44, phase: 3, focus: 'Bunyi 方 · 分', seeds: s('方 fāng · 房 fáng · 防 fáng · 访 fǎng · 仿 fǎng · 分 fēn · 纷 fēn · 份 fèn · 扮 bàn · 傍 bàng') },
  { day: 45, phase: 3, focus: 'Bunyi 青 · 包', seeds: s('青 qīng · 静 jìng · 情 qíng · 请 qǐng · 精 jīng · 包 bāo · 抱 bào · 跑 pǎo · 争 zhēng · 轻 qīng') },
  { day: 46, phase: 3, focus: 'Bunyi 艮 · 良', seeds: s('根 gēn · 跟 gēn · 很 hěn · 限 xiàn · 艰 jiān · 良 liáng · 粮 liáng · 娘 niáng · 郎 láng · 退 tuì') },
  { day: 47, phase: 3, focus: 'Bunyi 寺 · 其 · 非', seeds: s('诗 shī · 持 chí · 待 dài · 特 tè · 等 děng · 其 qí · 期 qī · 非 fēi · 排 pái · 靠 kào') },
  { day: 48, phase: 3, isReviewDay: true, focus: 'Review / uji cepat', seeds: s('古 gǔ · 胡 hú · 方 fāng · 访 fǎng · 青 qīng · 静 jìng · 根 gēn · 艰 jiān · 诗 shī · 靠 kào') },
  { day: 49, phase: 3, focus: '疒 · 口 kesehatan', seeds: s('疾 jí · 病 bìng · 疼 téng · 痛 tòng · 疗 liáo · 诊 zhěn · 药 yào · 医 yī · 呼 hū · 吸 xī') },
  { day: 50, phase: 3, focus: '礻 · 示 masyarakat', seeds: s('福 fú · 神 shén · 礼 lǐ · 视 shì · 社 shè · 祸 huò · 票 piào · 示 shì · 统 tǒng · 政 zhèng') },
  { day: 51, phase: 3, focus: 'Kata kerja formal abstrak', seeds: s('促 cù · 承 chéng · 担 dān · 概 gài · 括 kuò · 获 huò · 显 xiǎn · 据 jù · 综 zōng · 致 zhì') },
  { day: 52, phase: 3, focus: 'Bunyi 莫 · 曼 · 爱', seeds: s('摸 mō · 模 mó · 漠 mò · 幕 mù · 慕 mù · 莫 mò · 慢 màn · 漫 màn · 缓 huǎn · 暖 nuǎn') },
  { day: 53, phase: 3, focus: 'Bunyi 直 · 至 · 止', seeds: s('直 zhí · 职 zhí · 至 zhì · 室 shì · 屋 wū · 止 zhǐ · 址 zhǐ · 指 zhǐ · 质 zhì · 制 zhì') },
  { day: 54, phase: 3, focus: '亻 peran & karakter orang', seeds: s('代 dài · 伴 bàn · 伙 huǒ · 伤 shāng · 优 yōu · 俗 sú · 倒 dào · 例 lì · 伟 wěi · 佛 fú') },
  { day: 55, phase: 3, isReviewDay: true, focus: 'Review / uji cepat', seeds: s('疾 jí · 疼 téng · 福 fú · 促 cù · 担 dān · 摸 mō · 室 shì · 伴 bàn · 优 yōu · 俗 sú') },
  { day: 56, phase: 3, focus: '日 kata waktu', seeds: s('暗 àn · 晒 shài · 晚 wǎn · 旦 dàn · 曾 céng · 即 jí · 暴 bào · 夜 yè · 阳 yáng · 朝 cháo') },
  { day: 57, phase: 3, focus: '艹 · 竹 tumbuhan', seeds: s('薄 báo · 藏 cáng · 范 fàn · 荣 róng · 繁 fán · 笔 bǐ · 竹 zhú · 笑 xiào · 简 jiǎn · 签 qiān') },
  { day: 58, phase: 3, focus: 'Karakter berbingkai (kurungan)', seeds: s('围 wéi · 圆 yuán · 团 tuán · 图 tú · 国 guó · 回 huí · 因 yīn · 区 qū · 同 tóng · 内 nèi') },
  { day: 59, phase: 3, focus: 'Kata hubung formal', seeds: s('及 jí · 此 cǐ · 而 ér · 于 yú · 将 jiāng · 所 suǒ · 为 wéi · 如 rú · 便 biàn') },
  { day: 60, phase: 3, isReviewDay: true, focus: 'Tolok ukur akhir', seeds: s('摔 shuāi · 搜 sōu · 评 píng · 慎 shèn · 湿 shī · 稳 wěn · 蝴 hú · 辆 liàng · 房 fáng · 福 fú') },
];

export const PHASE_META: Record<1 | 2 | 3, { title: string; subtitle: string; daysLabel: string }> = {
  1: {
    title: 'Fase 1 · Fondasi & Radikal',
    subtitle: 'Karakter dasar frekuensi tinggi untuk membangun refleks struktur dan membedakan pasangan mirip.',
    daysLabel: 'Hari 1–20',
  },
  2: {
    title: 'Fase 2 · Pengembangan Bidang Makna',
    subtitle: 'Karakter lanjutan yang dikelompokkan berdasarkan radikal dan bidang makna sehari-hari.',
    daysLabel: 'Hari 21–41',
  },
  3: {
    title: 'Fase 3 · Keluarga Bunyi & Ujian',
    subtitle: 'Penguatan rumpun bunyi, kata kerja formal, kata hubung abstrak, serta evaluasi akhir.',
    daysLabel: 'Hari 42–60',
  },
};
