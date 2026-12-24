// Scenes. `light` is where every value ends up; `path` lists the beats on the way there.
// Positions: the screen is 1 tall, centre is 0,0. `tallScreen` replaces values on a phone held upright.
const WHITE = {cr: .93, cg: .96, cb: 1}, GOLD = {cr: 1, cg: .74, cb: .38}, EMBER = {cr: 1, cg: .74, cb: .55};
window.TOTAL = 14;
window.BASE = {
  rx: 0, ry: 0, rr: .3, rw: .03, ri: 1, rg: 1, disc: 0, stone: 0, roll: 0, door: 0, ds: 1, dx: 0, dy: 0, back: 1,
  bx: 0, by: 0, bs: 1, yaw: 0, pitch: 0, lit: 0, key: 1, warm: 1, lx: .7, ly: .5, lz: .5, fade: .02,
  pic: 0, px: 0, py: 0, ps: 1, cross: 0, tall: 0, wide: 0, cx: 0, cy: 0, ...WHITE
};
const DARK = {lit: 0, back: 0};
window.SCENES = [
  {
    id: 1, name: 'เปิดเรื่อง', place: 'over',
    copy: [{main: 1, head: ['พระเยซู', 'แห่งนาซาเร็ธ']}, {kind: 'side', text: 'ปฏิทินสากลนับปีโดยอ้างอิงการประสูติของพระองค์'}],
    light: {rx: -.02, ry: .10, rr: .30, rw: .030, bx: -.03, by: -.10, bs: 1.06, yaw: .03, lit: 1, key: .62, warm: 1.1, lx: .95, ly: .45, lz: .12, fade: .06},
    tallScreen: {rx: 0, ry: .17, rr: .175, rw: .019, bx: 0, by: .05, bs: .66, fade: .24}
  },
  {
    id: 2, name: 'ประวัติย่อ', place: 'right three',
    copy: [
      {main: 1, head: ['เบธเลเฮม'], text: 'เมืองในแคว้นยูเดีย ที่ประสูติตามพระกิตติคุณมัทธิวและลูกา'},
      {head: ['นาซาเร็ธ'], text: 'หมู่บ้านในแคว้นกาลิลี ที่ทรงเติบโตขึ้น'},
      {head: ['ราว 6–4 ปีก่อน ค.ศ.'], text: 'ปีประสูติโดยประมาณ ปลายรัชกาลกษัตริย์เฮโรดมหาราช'}
    ],
    light: {rx: 1.42, ry: .16, rr: .36, rw: .034, ri: .85, bx: -.40, by: -.17, bs: 1.30, yaw: -.20, pitch: .02, lit: 1, key: 1.2, warm: .45, lx: .55, ly: .75, lz: .35, fade: .02},
    tallScreen: {rx: .62, ry: .30, rr: .2, rw: .02, bx: -.02, by: .13, bs: .70, fade: .40}
  },
  {
    id: 12, name: 'กางเขน', place: 'left',
    copy: [{main: 1, head: ['เที่ยงวัน', 'ที่มืดมิด'], text: 'ความมืดปกคลุมทั่วแผ่นดิน ตั้งแต่เที่ยงจนถึงบ่ายสามโมง', ref: 'มาระโก 15:33'}],
    label: 'การตรึงกางเขนในสมัยปีลาต: นักประวัติศาสตร์เกือบทั้งหมดยอมรับ',
    path: [[1100, {...DARK, ri: .5}], [2300, null]],
    light: {...EMBER, ...DARK, rx: .335, ry: .40, rr: .135, rw: .004, ri: .62, rg: 1.25, disc: 1, pic: 1, px: .30, py: -.02, ps: 1.04, cx: .335, cy: 0},
    tallScreen: {rx: .03, ry: .42, rr: .09, px: 0, py: .10, ps: .82, cx: 0, cy: .16}
  },
  {
    id: 12, name: 'กางเขน', place: 'left',
    copy: [{main: 1, head: ['“สำเร็จแล้ว”'], ref: 'ยอห์น 19:30 ฉบับมาตรฐาน 2011'}],
    label: 'การตรึงกางเขนในสมัยปีลาต: นักประวัติศาสตร์เกือบทั้งหมดยอมรับ',
    path: [[1500, {pic: 0, ri: 0, cross: .85, tall: 1}], [1300, null]],
    light: {...EMBER, ...DARK, rx: .335, ry: .40, rr: .10, rw: .003, ri: 0, disc: 1, cross: 1, tall: 1, wide: 1, cx: .335, cy: 0},
    tallScreen: {rx: .03, ry: .42, rr: .08, cx: 0, cy: .16}
  },
  {
    id: 13, name: 'อุโมงค์ว่าง', place: 'left', textAt: 6200,
    copy: [{main: 1, head: ['หินถูก', 'กลิ้งออกแล้ว'], text: '“พระองค์ไม่ได้อยู่ที่นี่ เพราะทรงเป็นขึ้นมาแล้ว”', ref: 'มัทธิว 28:6 ฉบับมาตรฐาน 2011'}],
    label: 'ที่มา: คำพยานในพระกิตติคุณทั้งสี่เล่ม',
    // light dies, the room holds black, gold leaks round the stone, then it rolls
    path: [[900, {cross: 0}], [2100, {}, {...GOLD, rr: .285, rw: .004, stone: 1, disc: 1, ry: -.02, dy: -.02, ri: 0}, 'cut'], [1700, {ri: .8, stone: 1}], [500, {}], [2600, null, null, 'roll']],
    light: {...GOLD, ...DARK, rx: .78, ry: -.02, rr: .285, rw: .010, ri: .75, rg: .8, disc: 1, stone: 1, roll: 1.72, door: 1, dx: .29, dy: -.02, cx: .335},
    start: {rx: .29, dx: .29, roll: 0},
    tallScreen: {rx: .215, ry: .20, rr: .15, dx: -.03, dy: .20, ds: .52, roll: 1.63}, tallStart: {rx: -.03, dx: -.03, ry: .20, dy: .20, rr: .15, ds: .52}
  },
  {
    id: 14, name: 'ปิดเรื่อง', place: 'left', textAt: 1900,
    copy: [
      {main: 1, head: ['เรื่องที่', 'ยังไม่จบ'], text: '“เราจะอยู่กับท่านทั้งหลายเสมอไป จนกว่าจะสิ้นยุค”', ref: 'มัทธิว 28:20 ฉบับมาตรฐาน 2011'},
      {kind: 'fact', head: ['2.3 พันล้านคน'], text: 'คริสตชนทั่วโลกในปี 2020 (Pew Research Center)'}
    ],
    path: [[1500, {rx: .37, ry: .10, rr: .31, rw: .03, roll: 0, stone: 0, disc: 0, door: 0, ri: 1}], [1500, null]],
    light: {...GOLD, rx: .37, ry: .10, rr: .31, rw: .030, bx: .37, by: -.11, bs: 1.12, yaw: -.12, lit: 1, key: .95, warm: 1.25, lx: .75, ly: .7, lz: .32, fade: .05, dx: .29, dy: -.02},
    tallScreen: {rx: 0, ry: .23, rr: .165, rw: .018, bx: 0, by: .12, bs: .62, fade: .40}
  }
];
