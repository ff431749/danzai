import baby01 from '@/assets/photos/baby-01.jpg'
import baby02 from '@/assets/photos/baby-02.jpg'
import baby03 from '@/assets/photos/baby-03.jpg'
import baby04 from '@/assets/photos/baby-04.jpg'
import baby05 from '@/assets/photos/baby-05.jpg'
import baby06 from '@/assets/photos/baby-06.jpg'
import baby07 from '@/assets/photos/baby-07.jpg'
import baby08 from '@/assets/photos/baby-08.jpg'
import baby09 from '@/assets/photos/baby-09.jpg'
import baby10 from '@/assets/photos/baby-10.jpg'
import baby11 from '@/assets/photos/baby-11.jpg'
import baby12 from '@/assets/photos/baby-12.jpg'
import baby13 from '@/assets/photos/baby-13.jpg'
import baby14 from '@/assets/photos/baby-14.jpg'
import baby15 from '@/assets/photos/baby-15.jpg'
import baby16 from '@/assets/photos/baby-16.jpg'
import baby17 from '@/assets/photos/baby-17.jpg'
import baby18 from '@/assets/photos/baby-18.jpg'
import baby19 from '@/assets/photos/baby-19.jpg'
import baby20 from '@/assets/photos/baby-20.jpg'
import baby21 from '@/assets/photos/baby-21.jpg'
import baby22 from '@/assets/photos/baby-22.jpg'
import baby23 from '@/assets/photos/baby-23.jpg'
import baby24 from '@/assets/photos/baby-24.jpg'
import baby25 from '@/assets/photos/baby-25.jpg'
import baby26 from '@/assets/photos/baby-26.jpg'
import baby27 from '@/assets/photos/baby-27.jpg'
import baby28 from '@/assets/photos/baby-28.jpg'
import baby29 from '@/assets/photos/baby-29.jpg'
import baby30 from '@/assets/photos/baby-30.jpg'
import baby31 from '@/assets/photos/baby-31.jpg'
import musicSrc from '@/assets/music/lullaby.wav'

export interface ShowcasePhoto {
  src: string
  caption: string
}

export interface ShowcaseConfig {
  kicker: string
  greeting: string
  babyName: string
  heroName: string
  title: string
  quote: string
  dateText: string
  photos: ShowcasePhoto[]
  photoIntervalMs: number
  music: {
    title: string
    src: string
    volume: number
  }
}

export const showcaseConfig: ShowcaseConfig = {
  kicker: '100 DAYS CELEBRATION',
  greeting: '你好呀，',
  babyName: '小蛋仔',
  heroName: '曹夏霖',
  title: '百天快乐',
  quote: '一百个日夜的陪伴，感谢每一次温暖的相遇',
  dateText: '2026 · 冬 · 百天宴',
  photos: [
    { src: baby01, caption: '一手一个红番茄，笑成小月牙' },
    { src: baby02, caption: '被薯片包围的小馋猫' },
    { src: baby03, caption: '奇异果碰个杯，酸酸甜甜' },
    { src: baby04, caption: '西瓜味的小甜心' },
    { src: baby05, caption: '草莓味的甜甜笑' },
    { src: baby06, caption: '云朵下雨啦，我有小红帽' },
    { src: baby07, caption: '举手报告：可爱已送达' },
    { src: baby08, caption: '小雨滴落下来，宝宝笑开怀' },
    { src: baby09, caption: '抱紧小星星，做个甜甜梦' },
    { src: baby10, caption: '红斗篷小精灵出没' },
    { src: baby11, caption: '星光落在我的小帽子上' },
    { src: baby12, caption: '苹果堆里的小团子' },
    { src: baby13, caption: '苹果红彤彤，宝宝软乎乎' },
    { src: baby14, caption: '笑一个，甜到心里去' },
    { src: baby15, caption: '咦，这颗苹果能吃吗' },
    { src: baby16, caption: '蓝头巾一戴，我是小小画家' },
    { src: baby17, caption: '托着小脸，在想什么呢' },
    { src: baby18, caption: '小拳头一举，宣布我最可爱' },
    { src: baby19, caption: '打个盹儿，也不忘举手' },
    { src: baby20, caption: '珍珠旁的小睡美人' },
    { src: baby21, caption: '嘘，小蛋仔睡着啦' },
    { src: baby22, caption: '潜入水底，和小鱼握个手' },
    { src: baby23, caption: '嘘——轻轻碰一碰小金鱼' },
    { src: baby24, caption: '草莓头巾的小美人鱼' },
    { src: baby25, caption: '和汤姆猫一起听歌的小老鼠' },
    { src: baby26, caption: '躺进音符里，做个甜甜的梦' },
    { src: baby27, caption: '嗨，我是戴耳机的小杰瑞' },
    { src: baby28, caption: '花丛里的小花仙子，躺在蕾丝小窝里' },
    { src: baby29, caption: '蕾丝小帽一戴，眼睛亮晶晶' },
    { src: baby30, caption: '花香里的小公主，甜甜地看着你' },
    { src: baby31, caption: '闭上眼睛，梦里也是花香' }
  ],
  photoIntervalMs: 6500,
  music: {
    title: '摇篮曲 · 音乐盒（占位音乐）',
    src: musicSrc,
    volume: 0.55
  }
}

export interface LotteryConfig {
  title: string
  kicker: string
  defaultMin: number
  defaultMax: number
  minAllowed: number
  maxAllowed: number
  defaultDrawCount: number
  minDrawCount: number
  maxDrawCount: number
  storageKey: string
  spinDurationMs: number
}

export const lotteryConfig: LotteryConfig = {
  title: '幸运号码抽奖',
  kicker: 'LUCKY DRAW · 100 DAYS',
  defaultMin: 1,
  defaultMax: 100,
  minAllowed: 1,
  maxAllowed: 999,
  defaultDrawCount: 1,
  minDrawCount: 1,
  maxDrawCount: 10,
  storageKey: 'baby-100-lottery-v1',
  spinDurationMs: 2600
}
