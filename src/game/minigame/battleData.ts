export interface EnemyDef {
  id: string;
  name: string;
  maxHp: number;
  atk: number;
  exp: number;
  score: number;
  desc: string;
}

export interface SkillDef {
  id: string;
  name: string;
  mpCost: number;
  desc: string;
  kind: "attack" | "heal";
  power: number;
}

export interface ItemDef {
  id: string;
  name: string;
  desc: string;
  kind: "hp" | "mp" | "atk";
  amount: number;
  initialQty: number;
}

export const ENEMIES: EnemyDef[] = [
  {
    id: "blue-slime",
    name: "ブルースライム",
    maxHp: 68,
    atk: 11,
    exp: 35,
    score: 250,
    desc: "草原に暮らすおなじみのモンスター。つぶらな瞳でカメラに興味津々。",
  },
  {
    id: "404-ghost",
    name: "404ゴースト",
    maxHp: 92,
    atk: 15,
    exp: 55,
    score: 480,
    desc: "リンク切れの迷宮から現れたおばけ。素早くデプロイして退治しよう！",
  },
  {
    id: "shutter-bat",
    name: "シャッターバット",
    maxHp: 116,
    atk: 18,
    exp: 75,
    score: 720,
    desc: "夜の路地裏を飛び回るコウモリ。フラッシュを焚かれるのが苦手。",
  },
  {
    id: "legacy-dragon",
    name: "レガシードラゴン",
    maxHp: 165,
    atk: 23,
    exp: 130,
    score: 1250,
    desc: "古い仕様書を守る闘技場のボス。World Creator の創造力で打ち勝とう！",
  },
];

export const HERO_SKILLS: SkillDef[] = [
  {
    id: "shutter-flash",
    name: "シャッターフラッシュ",
    mpCost: 8,
    desc: "閃光で強力なダメージを与え、たまに会心の一撃になる",
    kind: "attack",
    power: 1.55,
  },
  {
    id: "world-create",
    name: "ワールドクリエイト",
    mpCost: 14,
    desc: "世界の理を書き換える最大奥義の大ダメージ攻撃",
    kind: "attack",
    power: 2.25,
  },
  {
    id: "hoimi-coffee",
    name: "ホイミコーヒー",
    mpCost: 6,
    desc: "淹れたての珈琲でHPを大きく回復する",
    kind: "heal",
    power: 0.5,
  },
];

export const HERO_ITEMS: ItemDef[] = [
  {
    id: "herb",
    name: "やくそう",
    desc: "HPを45回復する",
    kind: "hp",
    amount: 45,
    initialQty: 3,
  },
  {
    id: "magic-water",
    name: "まほうの小びん",
    desc: "MPを20回復する",
    kind: "mp",
    amount: 20,
    initialQty: 2,
  },
  {
    id: "film-roll",
    name: "フィルムロール",
    desc: "バトル中の攻撃力が +8 アップ",
    kind: "atk",
    amount: 8,
    initialQty: 1,
  },
];
