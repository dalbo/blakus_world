const GROUND_Y = 448; // y coordinate of ground surface

const LEVEL_DATA = [
  // ── World 1-1: Grassy Meadow ──────────────────────────────────────────
  {
    name: 'WORLD 1-1',
    width: 3200, height: 512,
    bgTop: '#040610', bgBottom: '#080318',
    spawnX: 80, spawnY: 416,

    // [x, y, width, height]
    grounds: [
      [0, GROUND_Y, 1120, 64],
      [1184, GROUND_Y, 640, 64],
      [1888, GROUND_Y, 1312, 64],
    ],

    // [tileX * T, tileY * T]  (T=32)
    bricks: [
      [400, 288], [464, 288], [528, 288],
      [400, 192],
      [800, 288], [832, 288],
      [1280, 288], [1312, 288], [1344, 288],
      [1920, 288], [1984, 288],
      [2240, 288], [2272, 288],
      [2560, 288], [2592, 288], [2624, 288],
      [2880, 288], [2912, 288],
    ],

    // [tileX * T, tileY * T, content]  content: 'coin'|'mushroom'
    questions: [
      [432, 288, 'coin'],
      [496, 288, 'mushroom'],
      [560, 256, 'coin'],
      [816, 288, 'coin'],
      [1056, 288, 'coin'],
      [1296, 288, 'coin'],
      [1952, 288, 'coin'],
      [2256, 256, 'mushroom'],
      [2576, 288, 'coin'],
      [2896, 256, 'coin'],
    ],

    // [x, groundY] — pipe: 2 tiles wide, various heights
    pipes: [
      [640, GROUND_Y, 64],
      [1600, GROUND_Y, 96],
      [2048, GROUND_Y, 64],
      [2752, GROUND_Y, 96],
    ],

    // [x, y] — spawn on top of ground (y = GROUND_Y - enemy height)
    enemies: [
      [480, GROUND_Y - 26],
      [700, GROUND_Y - 26],
      [860, GROUND_Y - 26],
      [1280, GROUND_Y - 26],
      [1420, GROUND_Y - 26],
      [2100, GROUND_Y - 26],
      [2300, GROUND_Y - 26],
      [2680, GROUND_Y - 26],
      [2900, GROUND_Y - 26],
    ],

    // [[x, y], ...] — loose coins in the world
    coins: [
      [320, 320], [352, 320], [384, 320],
      [960, 320], [992, 320],
      [1700, 320], [1732, 320], [1764, 320],
      [2400, 320], [2432, 320],
      [3040, 320], [3072, 320],
    ],

    flagX: 3100,
  },

  // ── World 1-2: Underground Cave ───────────────────────────────────────
  {
    name: 'WORLD 1-2',
    width: 2800, height: 512,
    bgTop: '#020208', bgBottom: '#06040c',
    spawnX: 80, spawnY: 416,

    grounds: [
      [0, GROUND_Y, 800, 64],
      [864, GROUND_Y, 352, 64],
      [1280, GROUND_Y, 320, 64],
      [1664, GROUND_Y, 1136, 64],
    ],

    bricks: [
      [256, 320], [288, 320], [320, 320], [352, 320],
      [256, 256], [352, 256],
      [640, 288], [672, 288],
      [960, 288], [992, 288], [1024, 288],
      [1344, 288], [1376, 288],
      [1760, 288], [1792, 288], [1824, 288],
      [2080, 288],
      [2240, 256], [2272, 256], [2304, 256],
      [2560, 288], [2592, 288],
    ],

    questions: [
      [288, 256, 'mushroom'],
      [320, 256, 'coin'],
      [656, 256, 'coin'],
      [992, 288, 'coin'],
      [1360, 256, 'mushroom'],
      [1792, 288, 'coin'],
      [2272, 224, 'coin'],
      [2576, 256, 'coin'],
    ],

    pipes: [
      [480, GROUND_Y, 96],
      [1120, GROUND_Y, 64],
      [2400, GROUND_Y, 96],
    ],

    enemies: [
      [300, GROUND_Y - 26],
      [440, GROUND_Y - 26],
      [750, GROUND_Y - 26],
      [900, GROUND_Y - 26],
      [1000, GROUND_Y - 26],
      [1300, GROUND_Y - 26],
      [1480, GROUND_Y - 26],
      [1800, GROUND_Y - 26],
      [2000, GROUND_Y - 26],
      [2200, GROUND_Y - 26],
      [2450, GROUND_Y - 26],
      [2650, GROUND_Y - 26],
    ],

    coins: [
      [160, 320], [192, 320],
      [736, 320], [768, 320], [800, 320],
      [1440, 320], [1472, 320],
      [1920, 320], [1952, 320], [1984, 320],
      [2320, 320], [2352, 320],
    ],

    flagX: 2700,
  },

  // ── World 1-3: Sky Kingdom ────────────────────────────────────────────
  {
    name: 'WORLD 1-3',
    width: 3600, height: 512,
    bgTop: '#020010', bgBottom: '#0a0020',
    spawnX: 80, spawnY: 416,

    grounds: [
      [0, GROUND_Y, 400, 64],
      [480, GROUND_Y, 160, 64],
      [720, GROUND_Y, 160, 64],
      [960, GROUND_Y, 320, 64],
      [1360, GROUND_Y, 240, 64],
      [1680, GROUND_Y, 320, 64],
      [2080, GROUND_Y, 160, 64],
      [2320, GROUND_Y, 160, 64],
      [2560, GROUND_Y, 480, 64],
      [3120, GROUND_Y, 480, 64],
    ],

    bricks: [
      [160, 288], [192, 288], [224, 288],
      [544, 288], [576, 288],
      [784, 256], [816, 256],
      [1040, 288], [1072, 288],
      [1120, 256],
      [1440, 288], [1472, 288],
      [1744, 288],
      [1808, 256], [1840, 256], [1872, 256],
      [2144, 288],
      [2384, 256], [2416, 256],
      [2640, 288], [2672, 288],
      [2848, 256],
      [3200, 288], [3232, 288], [3264, 288],
      [3360, 256],
    ],

    questions: [
      [192, 256, 'mushroom'],
      [560, 256, 'coin'],
      [800, 224, 'coin'],
      [1056, 256, 'coin'],
      [1136, 224, 'mushroom'],
      [1456, 256, 'coin'],
      [1760, 256, 'coin'],
      [1824, 224, 'coin'],
      [2160, 256, 'mushroom'],
      [2400, 224, 'coin'],
      [2656, 256, 'coin'],
      [2864, 224, 'coin'],
      [3216, 256, 'coin'],
      [3376, 224, 'mushroom'],
    ],

    pipes: [
      [320, GROUND_Y, 64],
      [1200, GROUND_Y, 96],
      [2000, GROUND_Y, 64],
      [2480, GROUND_Y, 96],
      [3040, GROUND_Y, 64],
    ],

    enemies: [
      [200, GROUND_Y - 26],
      [500, GROUND_Y - 26],
      [740, GROUND_Y - 26],
      [1000, GROUND_Y - 26],
      [1100, GROUND_Y - 26],
      [1400, GROUND_Y - 26],
      [1500, GROUND_Y - 26],
      [1700, GROUND_Y - 26],
      [1900, GROUND_Y - 26],
      [2100, GROUND_Y - 26],
      [2350, GROUND_Y - 26],
      [2600, GROUND_Y - 26],
      [2700, GROUND_Y - 26],
      [2850, GROUND_Y - 26],
      [3150, GROUND_Y - 26],
      [3300, GROUND_Y - 26],
      [3450, GROUND_Y - 26],
    ],

    coins: [
      [480, 320], [512, 320], [544, 320],
      [1040, 320], [1072, 320], [1104, 320],
      [1680, 320], [1712, 320],
      [2240, 320], [2272, 320], [2304, 320],
      [2720, 320], [2752, 320],
      [3120, 320], [3152, 320], [3184, 320],
    ],

    flagX: 3480,
  },
];

class Level {
  constructor(index) {
    const d = LEVEL_DATA[index];
    this.index   = index;
    this.name    = d.name;
    this.width   = d.width;
    this.height  = d.height;
    this.bgTop   = d.bgTop;
    this.bgBottom = d.bgBottom;
    this.spawnX  = d.spawnX;
    this.spawnY  = d.spawnY;

    this.grounds   = d.grounds.map(g => new Ground(...g));
    this.bricks    = d.bricks.map(b => new BrickBlock(b[0], b[1]));
    this.questions = d.questions.map(q => new QuestionBlock(q[0], q[1], q[2]));
    this.pipes     = d.pipes.map(p => new Pipe(p[0], p[1], p[2]));
    this.enemies   = d.enemies.map(e => new Enemy(e[0], e[1]));
    this.coins     = d.coins.map(c => new Coin(c[0], c[1]));
    this.flag      = new Flag(d.flagX, GROUND_Y);

    this.mushrooms   = [];
    this.particles   = [];
    this.coinFlashes = [];

    this.solids = [
      ...this.grounds,
      ...this.bricks,
      ...this.questions,
      ...this.pipes,
      new Ground(-20, -200, 20, this.height + 400, '#000'),    // left wall
      new Ground(this.width, -200, 20, this.height + 400, '#000'), // right wall
    ];
  }

  get solidList() { return this.solids; }

  static get count() { return LEVEL_DATA.length; }
}
