// Scenes. `light` is where every value ends up; `path` lists the beats on the way there, in milliseconds.
// Positions: the screen is 1 tall, centre is 0,0. `tallScreen` replaces values on a phone held upright.
const WHITE = {cr: 1, cg: 1, cb: 1.02}, GOLD = {cr: 1, cg: .82, cb: .55}, EMBER = {cr: 1, cg: .74, cb: .48};
window.TOTAL = 14;
window.BASE = {
  rx: 0, ry: 0, rr: .29, rw: .021, ri: 1, rp: 1, hollow: 0,                              // ring
  wx: 0, wy: .1, wr: .58, wk: 0,                                                         // light on the wall
  bx: 0, by: 0, bs: 1, yaw: 0, pitch: 0, lit: 0, fade: 0,                                // bust
  lr: 2, lk: 4, ll: .5, lt: .2, rim: 0, cool: 1,                                         // its four lights and the rim
  pic: 0, px: .4167, py: -.0889, ps: 1.222, wood: 0, ox: 0, oy: 0, os: 1,                // photograph, cross
  tomb: 0, leak: 0, dawn: 0, roll: 0, tx: 0, ty: 0, ts: 1, ...WHITE                      // tomb
};
const DARK = {lit: 0, wk: 0};
window.SCENES = [
  {
    id: 1, name: 'เปิดเรื่อง', place: 'over',
    copy: [{main: 1, head: ['พระเยซู', 'แห่งนาซาเร็ธ']}, {kind: 'side', text: 'ปฏิทินสากลนับปีโดยอ้างอิงการประสูติของพระองค์'}],
    light: {rx: .022, ry: .064, rr: .291, rw: .021, wx: .11, wy: .10, wk: .0062, bx: .025, by: -.084, bs: .956, yaw: .02, lit: 1, lr: 2.2, lk: 5.2, ll: .55, lt: .18, rim: .20},
    tallScreen: {rx: 0, ry: .19, rr: .165, rw: .013, wx: 0, wy: .2, wr: .34, bx: 0, by: .09, bs: .58, fade: .24}
  },
  {
    id: 2, name: 'ประวัติย่อ', place: 'right three',
    copy: [
      {main: 1, head: ['เบธเลเฮม'], text: 'เมืองในแคว้นยูเดีย ที่ประสูติตามพระกิตติคุณมัทธิวและลูกา'},
      {head: ['นาซาเร็ธ'], text: 'หมู่บ้านในแคว้นกาลิลี ที่ทรงเติบโตขึ้น'},
      {head: ['ราว 6–4 ปีก่อน ค.ศ.'], text: 'ปีประสูติโดยประมาณ ปลายรัชกาลกษัตริย์เฮโรดมหาราช'}
    ],
    light: {rx: 1.46, ry: .20, rr: .36, rw: .026, wx: .23, wy: .12, wr: .62, wk: .0085, bx: -.330, by: -.089, bs: 1.2, yaw: -.17, pitch: .01, lit: 1, lr: .3, lk: 9.5, ll: .35, lt: .3},
    tallScreen: {rx: .72, ry: .30, rr: .2, wx: .1, wy: .25, wr: .34, bx: 0, by: .15, bs: .62, fade: .42}
  },
  {
    id: 12, name: 'กางเขน', place: 'left',
    copy: [{main: 1, head: ['เที่ยงวัน', 'ที่มืดมิด'], text: 'ความมืดปกคลุมทั่วแผ่นดิน ตั้งแต่เที่ยงจนถึงบ่ายสามโมง', ref: 'มาระโก 15:33'}],
    label: 'การตรึงกางเขนในสมัยปีลาต: นักประวัติศาสตร์เกือบทั้งหมดยอมรับ',
    path: [[2000, {lit: 0, wk: .0006, ri: 0}], [3200, null]], textAt: 2800,
    light: {...EMBER, ...DARK, rx: .4167, ry: .72, rr: .10, rw: .004, ri: 0, pic: 1},
    tallScreen: {rx: 0, px: 0, py: .13, ps: .78, fade: .34}
  },
  {
    id: 12, name: 'กางเขน', place: 'left low',
    copy: [{main: 1, head: ['“สำเร็จแล้ว”'], ref: 'ยอห์น 19:30 ฉบับมาตรฐาน 2011'}],
    label: 'การตรึงกางเขนในสมัยปีลาต: นักประวัติศาสตร์เกือบทั้งหมดยอมรับ',
    path: [[2200, {pic: 0, ri: .35}], [3800, null]], textAt: 3400,
    light: {...EMBER, ...DARK, rx: .4555, ry: .171, rr: .189, rw: .0056, ri: 1, rp: 1.25, hollow: .55, wx: .43, wy: .13, wr: .48, wk: .0040, wood: 1},
    tallScreen: {rx: 0, ry: .262, rr: .113, rw: .004, wx: 0, wy: .24, wr: .3, os: .6, ox: -.273, oy: .16}
  },
  {
    id: 13, name: 'อุโมงค์ว่าง', place: 'left', textAt: 8600,
    copy: [{main: 1, head: ['หินถูก', 'กลิ้งออกแล้ว'], text: '“พระองค์ไม่ได้อยู่ที่นี่ เพราะทรงเป็นขึ้นมาแล้ว”', ref: 'มัทธิว 28:6 ฉบับมาตรฐาน 2011'}],
    label: 'ที่มา: คำพยานในพระกิตติคุณทั้งสี่เล่ม',
    // the cross goes dark, the ring settles round the stone, becomes the light behind it, day breaks, the stone rolls
    path: [
      [2600, {wood: 0, wk: 0, ri: .55, rx: .272, ry: -.125, rr: .272, rw: .003, hollow: .9, ...GOLD}],
      [1700, {ri: 0, tomb: 1, leak: 1}], [500, {}], [1800, {dawn: 1}], [4600, null, null, 'roll']
    ],
    light: {...GOLD, ...DARK, rx: .272, ry: -.125, rr: .272, rw: .003, ri: 0, hollow: .9, tomb: 1, leak: 1, dawn: 1, roll: 1},
    tallScreen: {rx: 0, ry: .125, rr: .163, tx: -.163, ty: .2, ts: .6}
  },
  {
    id: 14, name: 'ปิดเรื่อง', place: 'left', textAt: 3400,
    copy: [
      {main: 1, head: ['เรื่องที่', 'ยังไม่จบ'], text: '“เราจะอยู่กับท่านทั้งหลายเสมอไป จนกว่าจะสิ้นยุค”', ref: 'มัทธิว 28:20 ฉบับมาตรฐาน 2011'},
      {kind: 'fact', head: ['2.3 พันล้านคน'], text: 'คริสตชนทั่วโลกในปี 2020 (Pew Research Center)'}
    ],
    path: [[2400, {tomb: 0, ri: .9, rx: .125, ry: -.14, rr: .10, rw: .010, hollow: 0, bx: .40, by: -.084, bs: .93, yaw: -.32, cool: 0}], [3800, null]],
    light: {...GOLD, rp: 1.1, rx: .367, ry: .087, rr: .278, rw: .019, wx: .33, wy: .1, wr: .62, wk: .0055, bx: .375, by: -.084, bs: .956, yaw: -.05, lit: 1, lr: 3, lk: 4, ll: 3.2, lt: 1.6, rim: .22, cool: 0},
    tallScreen: {rx: 0, ry: .25, rr: .152, rw: .011, wx: 0, wy: .25, wr: .34, bx: 0, by: .155, bs: .53, fade: .44}
  }
];
