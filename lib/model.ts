/**
 * lib/model.ts — Mo hinh dinh gia token (token launch radar, token-radar-01).
 *
 * MODEL_VERSION = "radar-v3". Doc RULES.txt truoc khi viet file nay.
 *
 * Cong thuc duy nhat, dung cho moi dong:
 *
 *   implied_value_usd = tvl_usd x base_multiple(category)
 *                       x growth_multiplier(change_7d)
 *                       x maturity_multiplier(age_days)
 *                       x plausibility (1, tru 3 dong o lop phu phia duoi)
 *
 * - base_multiple(category): KHONG con la hang so 0.25 chung cho moi dong.
 *   Hieu chuan tu chinh snapshot: median mcap_usd/tvl_usd cua cac protocol
 *   live (co mcap) theo tung category; category it mau (n < 5) thi thu nho
 *   ve median toan cuc (5 quan sat ao o median toan cuc); kep multiple
 *   trong [0.02, 1.0]. Category nao khong co protocol live thi dung median
 *   toan cuc lam fallback. Xem calibrateModel() va bang hieu chuan phia
 *   duoi (snapshot 14/11/2026, 144 protocol live, median toan cuc 0.169).
 * - growth_multiplier: tang truong TVL 7 ngay, theo thang log — he so =
 *   1 + ln(1 + g) voi g = change_7d/100, kep trong [0.50, 2.00].
 *   Gan tuyen tinh o vung thuong (|g| nho thi ln(1+g) ~ g) nhung nen duoi
 *   dai: shift-defi +4448.47% chi con he so 2.00 thay vi 45.48 neu tuyen
 *   tinh, va +162.9% cho 1.97, +50% cho 1.41, +10% cho 1.10, -10% cho
 *   0.89, -72.7% (thap nhat snapshot) cham san 0.50. change_7d null thi
 *   he so = 1, khong phat cung khong thuong. Phan bo change_7d cua 340
 *   protocol pre-token co so lieu: p50 -6.8%, p95 +10.3%, chi 6 protocol
 *   tren +50% va 1 tren +500% — cap cu 1.50 lam phang ca 6 protocol do
 *   ve cung mot muc, thang log giu duoc thu tu giua chung.
 * - maturity_multiplier: tuoi doi ke tu listed_at den as_of cua snapshot,
 *   tang tuyen tinh 0.70 (moi listed) len 1.00 o 1095 ngay (3 nam) roi dung
 *   lai — dai phan biet rong gap doi ban cu (0.85–1.00) vi 0.85 gan nhu
 *   khong tach duoc protocol moi voi protocol cu. Protocol chay lau ma van
 *   chua co token thi co lich su de tin hon; protocol chua co listed_at thi
 *   lay tuoi TRUNG VI cua board (418 ngay voi snapshot nay, he so 0.8145)
 *   thay vi lay giua khoang co dinh. 11 protocol cung listed_at 2025-05-20
 *   duoc doi xu nhu binh thuong, khong co ngoai le.
 * - plausibility: lop phu launch-plausibility, tach biet khoi cong thuc
 *   gia tri. Cong thuc tren chi doc cac truong so cua chinh protocol do;
 *   ten protocol khong bao gio anh huong den gia tri. Rieng 3 dong
 *   watchlist ma token cua chung ve ban chat khong the launch moi —
 *   usdd (USDD da giao dich, ban than no la stablecoin),
 *   bittensor-dtao (dTAO da giao dich tren cac subnet Bittensor),
 *   lightning-network (mang thanh toan base-layer cua Bitcoin, khong the
 *   phat hanh token) — nhan them he so 0.001 va ghi ro ly do o
 *   not_farmable_reason, day chung xuong cuoi board. Chung PHAI o lai
 *   trong board vi gate doi bao het 40 slug watchlist; xoa chung la sai
 *   luat, de chung o giua board (rank 4/7/14 o ban cu) thi sai gia tri.
 *   He so 0.001 duoc chon bang so lieu: gia tri chua cat cua usdd la
 *   ~$150.3M, cua bittensor-dtao ~$85.9M, cua lightning-network ~$29.2M,
 *   trong khi dong that thap nhat board la nucleus $162,703 — he so phai
 *   nho hon 162,703 / 150,310,100 = 0.001082 moi day duoc ca 3 xuong
 *   duoi day; 0.01 (de xuat ban dau) van de usdd o rank 158, khong dat.
 *   0.001 la luy thua cua 10 lon nhat dat yeu cau nay.
 *
 * Bang hieu chuan (snapshot 14/11/2026; raw = median mcap/TVL cua protocol
 * live trong category; final = sau thu nho n<5 ve median toan cuc 0.169
 * voi 5 quan sat ao, roi kep [0.02, 1.0]):
 *   AI Agents                 n=2  raw 0.6047  final 0.2934 (shrunk)
 *   Basis Trading             n=8  raw 0.4822  final 0.4822
 *   Bridge                    n=8  raw 0.0884  final 0.0884
 *   Canonical Bridge          n=8  raw 0.7464  final 0.7464
 *   CDP                       n=3  raw 0.1687  final 0.1688 (shrunk)
 *   CEX                       n=11 raw 0.0620  final 0.0620
 *   Chain                     n=1  raw 3.0264  final 0.6452 (shrunk)
 *   Collateral Management     n=1  raw 12.1602 final 1.0000 (shrunk, clamped)
 *   Cross Chain Bridge        n=4  raw 1.2205  final 0.6363 (shrunk)
 *   Decentralized AI          n=1  raw 2.0604  final 0.4842 (shrunk)
 *   Derivatives               n=2  raw 2.1619  final 0.7383 (shrunk)
 *   Dexs                      n=11 raw 0.3424  final 0.3424
 *   DOR                       n=1  raw 0.0898  final 0.1557 (shrunk)
 *   Dual-Token Stablecoin     n=2  raw 0.0158  final 0.1252 (shrunk)
 *   Farm                      n=1  raw 0.0000  final 0.1407 (shrunk)
 *   Governance Incentives     n=1  raw 0.0000  final 0.1407 (shrunk)
 *   Indexes                   n=3  raw 0.1477  final 0.1609 (shrunk)
 *   Launchpad                 n=1  raw 0.1306  final 0.1625 (shrunk)
 *   Lending                   n=15 raw 0.1324  final 0.1324
 *   Leveraged Farming         n=1  raw 0.1725  final 0.1695 (shrunk)
 *   Liquid Restaking          n=2  raw 0.1828  final 0.1729 (shrunk)
 *   Liquid Staking            n=11 raw 0.0343  final 0.0343
 *   Liquidity Manager         n=1  raw 0.0150  final 0.1433 (shrunk)
 *   NFT Marketplace           n=1  raw 2.0017  final 0.4744 (shrunk)
 *   Onchain Capital Allocator n=3  raw 0.0059  final 0.1078 (shrunk)
 *   Options                   n=1  raw 1.5145  final 0.3932 (shrunk)
 *   Payments                  n=2  raw 0.1813  final 0.1724 (shrunk)
 *   Prediction Market         n=1  raw 400.2045 final 1.0000 (shrunk, clamped)
 *   Privacy                   n=3  raw 0.9691  final 0.4690 (shrunk)
 *   Restaking                 n=2  raw 0.0246  final 0.1277 (shrunk)
 *   Risk Curators             n=1  raw 2.9747  final 0.6365 (shrunk)
 *   RWA                       n=9  raw 0.2748  final 0.2748
 *   Staking Pool              n=2  raw 0.0018  final 0.1211 (shrunk)
 *   Token Locker              n=2  raw 9.5204  final 1.0000 (shrunk, clamped)
 *   Yield                     n=13 raw 0.1206  final 0.1206
 *   Yield Aggregator          n=5  raw 0.0504  final 0.0504
 *   (Category khong co trong bang — vi du CDP Manager, OTC Marketplace,
 *   Stablecoin Wrapper — dung median toan cuc 0.169 lam fallback.)
 *   Luu y ve cac raw cuc doan: Prediction Market 400.20 chi tu 1 protocol
 *   live (rain: TVL $6.6M, mcap $2.65B); Token Locker 9.52 tu 2 protocol
 *   (flokifi-locker 18.98, team-finance 0.07); Risk Curators 2.97 chi tu
 *   api3. Thu nho + kep tran la de chan chinh cac truong hop nay.
 *
 * Phan biet "records no token" / "token da giao dich":
 * - isPreToken(p): snapshot khong ghi token nao (gecko_id, symbol va mcap_usd
 *   deu null). Chi noi "records no token", khong bao gio noi "khong co token",
 *   vi DefiLlama co the chua ghi nhan.
 * - buildLiveList(): cac protocol co mcap_usd, xep theo mcap, chi de dashboard
 *   hien thi doi chieu o view "Already has a token"; chung khong vao board
 *   va khong co farm_steps.
 *
 * Chon dong cho board (buildBoard):
 * - Watchlist cua snapshot la danh sach nha lam: moi slug trong do phai co
 *   trong board (RULES: coverage = 1). Tren floor, watchlist van lay du.
 * - Cac protocol pre-token khong thuoc watchlist, ke ca TREN floor, deu
 *   phai qua luat loai tru quan sat duoc trong RULES (category Bridge /
 *   Canonical Bridge / Liquid Staking / Liquid Restaking / Restaked BTC /
 *   CEX; ten ket thuc bang version marker; ten chua whole word wrapped /
 *   staked / staking; ten bat dau bang ten mot san giao dich). Ban cu bo
 *   qua han cac protocol tren floor (`if (tvl_usd >= floor) continue`)
 *   tren gia dinh nha da loai chung vi parentProtocol — gia dinh do sai:
 *   20 protocol tren floor thoa luat deu bi mat, trong do co
 *   sentora-curator (TVL $2.76B, rank 1 o ban nay). Ban nay ap luat cho
 *   ca hai phia floor. Voi snapshot 14/11: 40 watchlist + 158 protocol
 *   thoa luat = 198 dong.
 * - Version marker: regex cu `/\s[vV]?\d+(?:\.\d+)*$/` loai nham
 *   "Project 0" (so 0 dung mot minh o cuoi ten). Regex moi doi hoi hoac
 *   tien to V (V2, v3.1) hoac version co dau cham (2.0) — "Project 0"
 *   khong bi loai nua, "Foo V2" / "Foo 2.0" van bi loai.
 * - Board = watchlist + cac protocol thoa luat, xep theo implied value
 *   giam dan (sau lop phu plausibility). Rank 1..N.
 *
 * Farm steps: lay tu lib/farm-plans.ts cua Ngu Tru (renderFarmSteps theo
 * category DefiLlama, dien {name} / {chain} that, truyen ca slug de
 * template rieng theo protocol neu co). Category nao chua co mau thi dung
 * DEFAULT_TEMPLATE cua file do. Moi buoc deu ghi ro von + gas/phi va thoi
 * gian, 20–600 ky tu; fitFarmSteps dam bao gioi han nay du template co
 * thay doi.
 */

import { renderFarmSteps } from "./farm-plans.ts";

/** Mot protocol trong snapshot.json (du 10 truong nhu RULES mo ta). */
export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

/** Toan bo snapshot.json. */
export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

/** Mot dong trong board.json. Them truong phu de dashboard dung (cho phep). */
export interface BoardRow {
  slug: string;
  name: string;
  rank: number;
  implied_value_usd: number;
  farm_steps: string[];
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  listed_at: string | null;
  age_days: number | null;
  growth_multiplier: number;
  maturity_multiplier: number;
  base_multiple: number;
  plausibility: number;
  not_farmable_reason: string | null;
  is_watchlist: boolean;
}

/** Mot dong o view "Already has a token" (doi chieu, khong phai board). */
export interface LiveRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number;
  listed_at: string | null;
  age_days: number | null;
}

/** Du lieu dashboard (window.RADAR trong data.js) — khop app.js cua Quy Phi. */
export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  watchlist: string[];
  watchlist_size: number;
  board_size: number;
  early_size: number;
  model: {
    base_multiple: number;
    category_multiples: Record<string, number>;
    growth_floor: number;
    growth_cap: number;
    maturity_days: number;
    maturity_floor: number;
  };
  model_version: string;
  rows: BoardRow[];
  live: LiveRow[];
}

/**
 * Mo hinh da hieu chuan tu mot snapshot: median mcap/TVL toan cuc lam
 * fallback + multiples theo category (xem calibrateModel).
 */
export interface CalibratedModel {
  baseMultiple: number;
  categoryMultiples: Record<string, number>;
}

/** Tuoi doi de maturity dat tran: 1095 ngay = 3 nam. */
export const MATURITY_DAYS = 1095;
/** He so maturity cua protocol moi listed (0.70 -> 1.00 trong 1095 ngay). */
export const MATURITY_FLOOR = 0.7;
/**
 * Gioi han he so tang truong (thang log): duoi 0.50 tinh nhu 0.50,
 * tren 2.00 tinh nhu 2.00.
 */
export const GROWTH_FACTOR_FLOOR = 0.5;
export const GROWTH_FACTOR_CAP = 2.0;
/** So dong board muon co; thuc te co the it hon neu khong du protocol du dieu kien. */
export const BOARD_TARGET = 200;
/** So protocol co token hien o view doi chieu. */
export const LIVE_SIZE = 50;
/**
 * So quan sat ao o median toan cuc khi thu nho category it mau (n < 5):
 * multiple = (n * median_category + 5 * median_toan_cuc) / (n + 5).
 */
export const SHRINKAGE_PRIOR = 5;
/** Gioi han multiple theo category sau hieu chuan. */
export const MULTIPLE_MIN = 0.02;
export const MULTIPLE_MAX = 1.0;
/**
 * He so plausibility cho 3 dong khong the launch token (xem NON_LAUNCHABLE).
 * Chon bang so lieu — xem giai thich o header file.
 */
export const PLAUSIBILITY_HAIRCUT = 0.001;

export const MODEL_VERSION = "radar-v3";

/**
 * Category ma luat watchlist loai (RULES, phan snapshot): san pham wrapped,
 * staked, bridged hoac san giao dich — khong phai protocol doc lap can farm.
 */
export const EXCLUDED_CATEGORIES: ReadonlySet<string> = new Set([
  "Bridge",
  "Canonical Bridge",
  "Liquid Staking",
  "Liquid Restaking",
  "Restaked BTC",
  "CEX",
]);

/** Ten cac san giao dich ma luat watchlist loai khi ten protocol bat dau bang chung. */
export const EXCHANGE_NAMES: readonly string[] = [
  "Binance",
  "Coinbase",
  "Bybit",
  "Kraken",
  "Bitget",
  "OKX",
  "Bitfinex",
  "Gemini",
];

/**
 * Lop phu launch-plausibility: cac slug watchlist ma token cua chung ve
 * ban chat khong the launch moi (token da giao dich, hoac mang khong the
 * phat hanh token). Day KHONG phai mot phan cua cong thuc gia tri — cong
 * thuc chi doc cac truong so va khong bao gio doc ten — ma la lop hien
 * thi rieng, ap sau khi dinh gia, de cac dong bat buoc co mat theo gate
 * khong dung giua board nhu mot co hoi launch that. Ly do ghi ro tung
 * dong de dashboard hien thi.
 */
export interface NonLaunchableInfo {
  factor: number;
  reason: string;
}

export const NON_LAUNCHABLE: Readonly<Record<string, NonLaunchableInfo>> = {
  "usdd": {
    factor: PLAUSIBILITY_HAIRCUT,
    // USDD da giao dich — ban than no la mot stablecoin, khong phai mot
    // protocol pre-token dang cho token moi.
    reason:
      "USDD already trades — it is a stablecoin, not a pre-token protocol; there is no new token to launch or farm.",
  },
  "bittensor-dtao": {
    factor: PLAUSIBILITY_HAIRCUT,
    // dTAO da giao dich tren cac subnet cua Bittensor.
    reason:
      "dTAO already trades on Bittensor subnets; there is no new token launch to farm.",
  },
  "lightning-network": {
    factor: PLAUSIBILITY_HAIRCUT,
    // Lightning Network la mang thanh toan base-layer cua Bitcoin; mot
    // mang nhu vay khong the phat hanh token.
    reason:
      "Lightning Network is a base-layer Bitcoin payment network; it cannot issue a token.",
  },
};

/**
 * He so plausibility + ly do "not farmable" cho mot slug: 1 / null voi
 * moi protocol binh thuong; he so cat + ly do voi 3 slug o NON_LAUNCHABLE.
 */
export function plausibilityFor(slug: string): {
  factor: number;
  reason: string | null;
} {
  const entry = NON_LAUNCHABLE[slug];
  if (!entry) return { factor: 1, reason: null };
  return { factor: entry.factor, reason: entry.reason };
}

/** Cat mot so vao khoang [lo, hi]. */
export function clamp(value: number, lo: number, hi: number): number {
  return value < lo ? lo : value > hi ? hi : value;
}

/**
 * Median thong thuong cua mot mang so: gia tri giua khi le, trung binh hai
 * gia tri giua khi chan. Tra null khi mang rong.
 */
export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  if (n % 2 === 1) return sorted[(n - 1) / 2];
  return (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
}

/**
 * So ngay tu listed_at den as_of (ca hai deu ngay UTC, dang YYYY-MM-DD).
 * Tra null khi listed_at null hoac khong doc duoc; 0 khi listed sau as_of.
 */
export function ageDays(listedAt: string | null, asOf: string): number | null {
  if (!listedAt) return null;
  const start = Date.parse(`${listedAt}T00:00:00Z`);
  const end = Date.parse(`${asOf}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  const days = Math.floor((end - start) / 86_400_000);
  return days < 0 ? 0 : days;
}

/**
 * Hieu chuan multiples tu chinh snapshot: median mcap_usd/tvl_usd cua cac
 * protocol live (co mcap_usd, TVL > 0) theo tung category. Category it mau
 * (n < 5) thi thu nho ve median toan cuc voi SHRINKAGE_PRIOR quan sat ao;
 * tat ca multiple kep trong [MULTIPLE_MIN, MULTIPLE_MAX]. Median toan cuc
 * la base multiple — fallback cho category khong co protocol live nao.
 * Tinh toan hoan toan tu snapshot dau vao nen deterministic theo snapshot.
 */
export function calibrateModel(snapshot: Snapshot): CalibratedModel {
  const live = snapshot.protocols.filter(
    (p) =>
      p.mcap_usd !== null &&
      Number.isFinite(p.mcap_usd) &&
      p.tvl_usd > 0,
  );
  // Phong thu: snapshot khong co protocol live nao thi dung gia tri hieu
  // chuan cua snapshot 14/11/2026; khong xay ra voi snapshot that.
  const baseMultiple =
    median(live.map((p) => (p.mcap_usd as number) / p.tvl_usd)) ?? 0.169;

  const byCategory = new Map<string, number[]>();
  for (const protocol of live) {
    const key = protocol.category ?? "";
    const ratios = byCategory.get(key);
    if (ratios) ratios.push((protocol.mcap_usd as number) / protocol.tvl_usd);
    else byCategory.set(key, [(protocol.mcap_usd as number) / protocol.tvl_usd]);
  }

  const categoryMultiples: Record<string, number> = {};
  for (const category of [...byCategory.keys()].sort()) {
    const ratios = byCategory.get(category) as number[];
    const raw = median(ratios) ?? baseMultiple;
    const n = ratios.length;
    const shrunk =
      n < SHRINKAGE_PRIOR
        ? (n * raw + SHRINKAGE_PRIOR * baseMultiple) / (n + SHRINKAGE_PRIOR)
        : raw;
    categoryMultiples[category] = clamp(shrunk, MULTIPLE_MIN, MULTIPLE_MAX);
  }
  return { baseMultiple, categoryMultiples };
}

/**
 * Multiple thuc ap cho mot protocol: multiple cua category no neu co
 * trong bang hieu chuan, khong thi median toan cuc (base multiple).
 */
export function categoryMultipleFor(
  category: string | null,
  model: CalibratedModel,
): number {
  if (
    category !== null &&
    Object.prototype.hasOwnProperty.call(model.categoryMultiples, category)
  ) {
    return model.categoryMultiples[category];
  }
  return model.baseMultiple;
}

/**
 * He so tang truong tu change_7d (phan tram). Null thi 1.0.
 * Thang log: 1 + ln(1 + g), g = change_7d/100, kep trong
 * [GROWTH_FACTOR_FLOOR, GROWTH_FACTOR_CAP] = [0.50, 2.00]. Gan tuyen
 * tinh o vung thuong, nen duoi dai o hai dau: +4448.47% -> 2.00,
 * +162.9% -> 1.97, +50% -> 1.41, +10% -> 1.10, 0% -> 1.00,
 * -10% -> 0.89, -28.5% -> 0.66, -72.7% -> 0.50 (san duoi).
 */
export function growthMultiplier(change7d: number | null): number {
  if (change7d === null || !Number.isFinite(change7d)) return 1;
  const g = change7d / 100;
  if (g <= -1) return GROWTH_FACTOR_FLOOR;
  return clamp(1 + Math.log(1 + g), GROWTH_FACTOR_FLOOR, GROWTH_FACTOR_CAP);
}

/**
 * He so truong thanh tu tuoi doi (ngay). Tang tuyen tinh MATURITY_FLOOR
 * (0.70) -> 1.00 trong MATURITY_DAYS (1095) ngay dau. Khong biet tuoi thi
 * dung fallbackAge (tuoi trung vi cua board) neu co; ca hai deu khong co
 * thi lay giua khoang 0.85, khong doan.
 */
export function maturityMultiplier(
  age: number | null,
  fallbackAge: number | null = null,
): number {
  const effective = age ?? fallbackAge;
  if (effective === null || !Number.isFinite(effective)) {
    return (MATURITY_FLOOR + 1) / 2;
  }
  return (
    MATURITY_FLOOR +
    (1 - MATURITY_FLOOR) * (clamp(effective, 0, MATURITY_DAYS) / MATURITY_DAYS)
  );
}

/**
 * Gia tri am chi (implied value) cua mot protocol, so nguyen duong (USD).
 * Cong thuc thuan so lieu: TVL x multiple(category) x growth x maturity.
 * KHONG ap lop phu plausibility o day — lop do ap o buildBoard sau khi
 * dinh gia (xem NON_LAUNCHABLE), de cong thuc nay khong bao gio doc ten.
 */
export function impliedValueUsd(
  protocol: SnapshotProtocol,
  asOf: string,
  model: CalibratedModel,
  fallbackAge: number | null = null,
): number {
  const age = ageDays(protocol.listed_at, asOf);
  const value =
    protocol.tvl_usd *
    categoryMultipleFor(protocol.category, model) *
    growthMultiplier(protocol.change_7d) *
    maturityMultiplier(age, fallbackAge);
  return Math.max(1, Math.round(value));
}

/** Snapshot co ghi token cho protocol nay khong (gecko_id / symbol / mcap). */
export function hasRecordedToken(protocol: SnapshotProtocol): boolean {
  return (
    protocol.gecko_id !== null ||
    protocol.symbol !== null ||
    protocol.mcap_usd !== null
  );
}

/** Protocol "records no token": snapshot khong ghi token nao cho no. */
export function isPreToken(protocol: SnapshotProtocol): boolean {
  return !hasRecordedToken(protocol);
}

/**
 * Luat loai tru quan sat duoc cua watchlist (RULES, phan snapshot), ap cho
 * moi protocol pre-token khong thuoc watchlist, ke ca tren floor:
 * category bi loai; ten ket thuc bang version marker (khoang trang +
 * V2/v2/2.0... — doi hoi tien to V hoac version co dau cham, nen "Project 0"
 * khong bi loai); ten chua whole word wrapped/staked/staking; ten bat dau
 * bang ten mot san giao dich. Tra true khi protocol BI loai.
 */
export function isExcludedByWatchlistRule(protocol: SnapshotProtocol): boolean {
  if (protocol.category !== null && EXCLUDED_CATEGORIES.has(protocol.category)) {
    return true;
  }
  const name = protocol.name ?? "";
  if (/\s(?:[vV]\d+(?:\.\d+)*|\d+\.\d+(?:\.\d+)*)$/.test(name)) return true;
  if (/\b(?:wrapped|staked|staking)\b/i.test(name)) return true;
  const firstWord = name.split(/\s+/)[0] ?? "";
  if (
    EXCHANGE_NAMES.some(
      (exchange) => firstWord.toLowerCase() === exchange.toLowerCase(),
    )
  ) {
    return true;
  }
  return false;
}

/**
 * Dam bao farm_steps hop le gate: 3–12 buoc, moi buoc 20–600 ky tu sau trim.
 * Buoc qua dai thi cat ngan (giu 597 ky tu + "…"); buoc qua ngan thi bo.
 * Neu con duoi 3 buoc thi dung lai mau mac dinh cua farm-plans.ts.
 */
export function fitFarmSteps(steps: string[]): string[] {
  const kept: string[] = [];
  for (const step of steps) {
    const text = step.trim();
    if (text.length < 20) continue;
    kept.push(text.length > 600 ? `${text.slice(0, 597)}…` : text);
    if (kept.length === 12) break;
  }
  if (kept.length >= 3) return kept;
  // Du phong: khong bao gio tra ve duoi 3 buoc hop le.
  return renderFarmSteps("", "this protocol", "its main chain")
    .map((s) => s.trim())
    .filter((s) => s.length >= 20 && s.length <= 600)
    .slice(0, 6);
}

/** Sinh farm_steps cho mot protocol tu mau theo category cua no. */
export function farmStepsFor(protocol: SnapshotProtocol): string[] {
  const chain = protocol.chains?.[0] ?? "Ethereum";
  const steps = renderFarmSteps(
    protocol.category ?? "",
    protocol.name,
    chain,
    protocol.slug,
  );
  return fitFarmSteps(steps);
}

interface ScoredProtocol {
  protocol: SnapshotProtocol;
  value: number;
  plausibility: { factor: number; reason: string | null };
}

/**
 * Dinh gia mot protocol ung vien: gia tri thuan so lieu nhan them he so
 * plausibility (1 voi moi protocol binh thuong). Dung chung cho ca danh
 * sach chinh va phan bu watchlist, de 2 duong di cho cung mot so.
 */
function scoreProtocol(
  protocol: SnapshotProtocol,
  snapshot: Snapshot,
  model: CalibratedModel,
  medianAge: number | null,
): ScoredProtocol {
  const plausibility = plausibilityFor(protocol.slug);
  const value = Math.max(
    1,
    Math.round(
      impliedValueUsd(protocol, snapshot.as_of, model, medianAge) *
        plausibility.factor,
    ),
  );
  return { protocol, value, plausibility };
}

function sortScored(a: ScoredProtocol, b: ScoredProtocol): number {
  if (b.value !== a.value) return b.value - a.value;
  if (b.protocol.tvl_usd !== a.protocol.tvl_usd) {
    return b.protocol.tvl_usd - a.protocol.tvl_usd;
  }
  return a.protocol.slug < b.protocol.slug
    ? -1
    : a.protocol.slug > b.protocol.slug
      ? 1
      : 0;
}

/**
 * Xay board: watchlist (du, bat buoc) + cac protocol pre-token thoa luat
 * loai tru — ca tren floor lan duoi floor — xep theo implied value giam
 * dan, rank 1..N. Implied value duoc ep giam chat (it nhat 1 do giua 2
 * hang lien ke) de rank luon khop thu tu gia tri va khong co 2 hang bang
 * nhau lien tiep. Voi snapshot 14/11: 40 watchlist + 158 thoa luat =
 * 198 dong.
 */
export function buildBoard(
  snapshot: Snapshot,
  model?: CalibratedModel,
): BoardRow[] {
  const calibrated = model ?? calibrateModel(snapshot);
  const watchlist = new Set(snapshot.watchlist);
  const bySlug = new Map(snapshot.protocols.map((p) => [p.slug, p]));

  const candidates: SnapshotProtocol[] = [];
  for (const protocol of snapshot.protocols) {
    if (!isPreToken(protocol)) continue;
    if (watchlist.has(protocol.slug)) {
      candidates.push(protocol);
      continue;
    }
    // Tren floor hay duoi floor deu ap chung mot luat loai tru quan sat
    // duoc — khong bo qua protocol tren floor nua (loi cua ban cu).
    if (isExcludedByWatchlistRule(protocol)) continue;
    candidates.push(protocol);
  }

  // Tuoi trung vi cua board, dung cho protocol khong co listed_at.
  const knownAges = candidates
    .map((p) => ageDays(p.listed_at, snapshot.as_of))
    .filter((age): age is number => age !== null);
  const medianAge = median(knownAges);

  const scored = candidates.map((protocol) =>
    scoreProtocol(protocol, snapshot, calibrated, medianAge),
  );
  scored.sort(sortScored);

  const chosen = scored.slice(0, BOARD_TARGET);
  // Watchlist phai du: neu cat o BOARD_TARGET lam mat watchlist (khong xay
  // ra voi snapshot nay vi watchlist TVL cao, nhung cu dam bao), them lai.
  const chosenSlugs = new Set(chosen.map((c) => c.protocol.slug));
  for (const slug of snapshot.watchlist) {
    if (!chosenSlugs.has(slug)) {
      const protocol = bySlug.get(slug);
      if (protocol) {
        chosen.push(scoreProtocol(protocol, snapshot, calibrated, medianAge));
        chosenSlugs.add(slug);
      }
    }
  }
  chosen.sort(sortScored);

  const rows: BoardRow[] = [];
  let previousValue = Number.POSITIVE_INFINITY;
  chosen.forEach((entry, index) => {
    const protocol = entry.protocol;
    const age = ageDays(protocol.listed_at, snapshot.as_of);
    let value = entry.value;
    if (value >= previousValue) value = previousValue - 1;
    if (value < 1) value = 1;
    previousValue = value;
    rows.push({
      slug: protocol.slug,
      name: protocol.name,
      rank: index + 1,
      implied_value_usd: value,
      farm_steps: farmStepsFor(protocol),
      category: protocol.category,
      chains: protocol.chains,
      tvl_usd: protocol.tvl_usd,
      change_7d: protocol.change_7d,
      listed_at: protocol.listed_at,
      age_days: age,
      growth_multiplier: growthMultiplier(protocol.change_7d),
      maturity_multiplier: maturityMultiplier(age, medianAge),
      base_multiple: categoryMultipleFor(protocol.category, calibrated),
      plausibility: entry.plausibility.factor,
      not_farmable_reason: entry.plausibility.reason,
      is_watchlist: watchlist.has(protocol.slug),
    });
  });
  return rows;
}

/**
 * Cac protocol co token dang giao dich, xep theo mcap giam dan — chi de
 * dashboard hien thi doi chieu. Khong vao board, khong co farm plan.
 */
export function buildLiveList(snapshot: Snapshot): LiveRow[] {
  return snapshot.protocols
    .filter((p) => p.mcap_usd !== null && Number.isFinite(p.mcap_usd))
    .sort((a, b) => (b.mcap_usd as number) - (a.mcap_usd as number))
    .slice(0, LIVE_SIZE)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      change_7d: p.change_7d,
      mcap_usd: p.mcap_usd as number,
      listed_at: p.listed_at,
      age_days: ageDays(p.listed_at, snapshot.as_of),
    }));
}

/** Toan bo du lieu dashboard: board + watchlist + live + mo hinh. */
export function buildRadarData(snapshot: Snapshot): RadarData {
  const calibrated = calibrateModel(snapshot);
  const rows = buildBoard(snapshot, calibrated);
  return {
    as_of: snapshot.as_of,
    source: snapshot.source,
    floor_usd: snapshot.floor_usd,
    watchlist: [...snapshot.watchlist].sort(),
    watchlist_size: snapshot.watchlist.length,
    board_size: rows.length,
    early_size: rows.filter((r) => r.tvl_usd < snapshot.floor_usd).length,
    model: {
      base_multiple: calibrated.baseMultiple,
      category_multiples: calibrated.categoryMultiples,
      growth_floor: GROWTH_FACTOR_FLOOR,
      growth_cap: GROWTH_FACTOR_CAP,
      maturity_days: MATURITY_DAYS,
      maturity_floor: MATURITY_FLOOR,
    },
    model_version: MODEL_VERSION,
    rows,
    live: buildLiveList(snapshot),
  };
}
