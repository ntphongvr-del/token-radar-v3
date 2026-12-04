/**
 * farm-plans.ts — Thu vien mau buoc farm cho tung loai protocol (token launch radar).
 *
 * Export chinh: FARM_TEMPLATES — key la category DefiLlama (vd: "Dexs", "Lending"),
 * value la mang buoc mau (3-12 buoc, moi buoc 20-600 ky tu).
 *
 * Placeholder (duoc dien trong renderFarmSteps theo chain that cua tung dong):
 *   {name}    — ten protocol (vd: ten trong snapshot DefiLlama)
 *   {chain}   — ten chain chinh cua protocol
 *   {gas}     — token gas cua chain do (vd: ETH, SOL, TAO, TRX) — KHONG bao gio
 *               cung ETH cho chain khong dung ETH lam gas
 *   {gasfee}  — khoang phi gas hop ly cua chain do (vd: "1–3 đô", "0.01–0.1 đô")
 *   {reserve} — luong nho token gas giu lai de tra phi (vd: "0.01 ETH", "0.1 SOL")
 *
 * Quy tac viet buoc: moi buoc la mot hanh dong cu the tren dung loai protocol do,
 * ghi ro ton bao nhieu tien (von + gas/phi) va mat bao lau, khong khau hieu chung
 * chung. Khong dung buoc dieu kien ("neu ... thi ...") — moi buoc phai la hanh
 * dong doc gia thuc su lam duoc. So tien la co mau (von thuong 10-300 do, chia
 * nho theo dot); gas/phi thay doi theo chain va thoi diem, phai kiem tra thuc te
 * truoc khi lam. Day khong phai loi khuyen tai chinh — chi la mau de main.ts
 * sinh farm_steps.
 *
 * Buoc rieng theo protocol: PROTOCOL_STEPS[slug] la 2-3 buoc dac thu cua dung
 * protocol do, renderFarmSteps se dat len truoc mau theo category. 3 protocol
 * ma mau category khong dung duoc (USDD, Bittensor dTAO, Lightning Network) co
 * toan bo ke hoach rieng trong PROTOCOL_OVERRIDES.
 *
 * Nguon category: trang Categories cua DefiLlama (defillama.com/categories),
 * tra cuu ngay 23/11/2026, bo sung cac category moi xuat hien trong snapshot
 * 14/11/2026 (CDP Manager, OTC Marketplace, Canonical Bridge, CEX, ...).
 * File nay do Ngự Trù tự viet, khong copy starter.
 */

export type FarmTemplate = string[];

/** Token gas + khoang phi gas + luong gas giu lai hop ly cua 1 chain. */
export interface ChainGas {
  token: string;
  fee: string;
  reserve: string;
}

/**
 * Ban do chain -> token gas. Chi ghi chain nao chac chan biet token gas;
 * chain la thi gasInfo() tra ve FALLBACK_GAS (cau chu chung chung, khong bao
 * gio doan sai token). Luu y dac biet:
 *   Arc -> USDC (gas tra bang USDC), Stable -> USDT, Tempo -> ETH (L2 Ethereum),
 *   Corn/BSquared/Mezo/Bitlayer/Merlin -> BTC, RSK -> RBTC, Noble -> USDC,
 *   VeChain -> VTHO (khong phai VET), Robinhood Chain/Strato/Rayls -> chua ro
 *   nen de fallback.
 */
export const CHAIN_GAS: Record<string, ChainGas> = {
  Ethereum: { token: "ETH", fee: "1–3 đô", reserve: "0.01 ETH" },
  Base: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Arbitrum: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Optimism: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Unichain: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Ink: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Katana: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Tempo: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Linea: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Scroll: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "zkSync Era": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Blast: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Mode: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Zora: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Soneium: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Abstract: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Lisk: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Manta: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  BOB: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Hemi: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Morph: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "World Chain": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  RISE: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "Reya Network": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Fluent: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Taiko: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Zircuit: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "Polygon zkEVM": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "Arbitrum Nova": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "Astar zkEVM": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "Silicon zkEVM": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Fuel: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Eclipse: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  MegaETH: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Ethereal: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Kroma: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Boba: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Aurora: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  "MetalL2": { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Mint: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Swellchain: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  LightLink: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Fraxtal: { token: "frxETH", fee: "0.05–0.3 đô", reserve: "0.002 frxETH" },
  Corn: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  BSquared: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  Mezo: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  Bitlayer: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  Merlin: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  BEVM: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  "BEVM Canary": { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  Botanix: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  Goat: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  Citrea: { token: "BTC", fee: "0.5–2 đô", reserve: "0.0005 BTC" },
  RSK: { token: "RBTC", fee: "0.05–0.3 đô", reserve: "0.0005 RBTC" },
  Arc: { token: "USDC", fee: "0.05–0.3 đô", reserve: "2 USDC" },
  Stable: { token: "USDT", fee: "0.01–0.1 đô", reserve: "2 USDT" },
  Noble: { token: "USDC", fee: "0.01–0.1 đô", reserve: "2 USDC" },
  Zkfair: { token: "USDC", fee: "0.01–0.1 đô", reserve: "2 USDC" },
  Solana: { token: "SOL", fee: "0.01–0.1 đô", reserve: "0.1 SOL" },
  Bitcoin: { token: "BTC", fee: "2–5 đô", reserve: "0.0005 BTC" },
  Tron: { token: "TRX", fee: "0.01–0.1 đô", reserve: "10 TRX" },
  Polygon: { token: "POL", fee: "0.05–0.3 đô", reserve: "1 POL" },
  Binance: { token: "BNB", fee: "0.05–0.5 đô", reserve: "0.02 BNB" },
  Op_Bnb: { token: "BNB", fee: "0.05–0.3 đô", reserve: "0.02 BNB" },
  Avalanche: { token: "AVAX", fee: "0.05–0.5 đô", reserve: "0.2 AVAX" },
  Boba_Avax: { token: "AVAX", fee: "0.05–0.5 đô", reserve: "0.2 AVAX" },
  Boba_Bnb: { token: "BNB", fee: "0.05–0.3 đô", reserve: "0.02 BNB" },
  Sui: { token: "SUI", fee: "0.01–0.1 đô", reserve: "0.5 SUI" },
  Aptos: { token: "APT", fee: "0.01–0.1 đô", reserve: "0.5 APT" },
  Bittensor: { token: "TAO", fee: "0.05–0.5 đô", reserve: "0.05 TAO" },
  Stellar: { token: "XLM", fee: "0.01–0.1 đô", reserve: "2 XLM" },
  Provenance: { token: "HASH", fee: "0.05–0.3 đô", reserve: "5 HASH" },
  "Hyperliquid L1": { token: "HYPE", fee: "0.01–0.1 đô", reserve: "0.5 HYPE" },
  Plasma: { token: "XPL", fee: "0.05–0.3 đô", reserve: "1 XPL" },
  Pharos: { token: "PHRS", fee: "0.01–0.1 đô", reserve: "1 PHRS" },
  Flare: { token: "FLR", fee: "0.01–0.1 đô", reserve: "5 FLR" },
  Berachain: { token: "BERA", fee: "0.01–0.1 đô", reserve: "1 BERA" },
  Sonic: { token: "S", fee: "0.01–0.1 đô", reserve: "2 S" },
  Sei: { token: "SEI", fee: "0.01–0.1 đô", reserve: "2 SEI" },
  Starknet: { token: "STRK", fee: "0.1–0.5 đô", reserve: "1 STRK" },
  Algorand: { token: "ALGO", fee: "0.01–0.1 đô", reserve: "1 ALGO" },
  Ripple: { token: "XRP", fee: "0.01–0.1 đô", reserve: "2 XRP" },
  "XRPL EVM": { token: "XRP", fee: "0.01–0.1 đô", reserve: "2 XRP" },
  Mantle: { token: "MNT", fee: "0.05–0.3 đô", reserve: "1 MNT" },
  Klaytn: { token: "KAIA", fee: "0.05–0.3 đô", reserve: "2 KAIA" },
  Kava: { token: "KAVA", fee: "0.05–0.3 đô", reserve: "1 KAVA" },
  "Plume Mainnet": { token: "PLUME", fee: "0.01–0.1 đô", reserve: "5 PLUME" },
  Plume: { token: "PLUME", fee: "0.01–0.1 đô", reserve: "5 PLUME" },
  Ronin: { token: "RON", fee: "0.01–0.1 đô", reserve: "1 RON" },
  Stacks: { token: "STX", fee: "0.05–0.3 đô", reserve: "2 STX" },
  "Bifrost Network": { token: "BNC", fee: "0.05–0.3 đô", reserve: "1 BNC" },
  Bifrost: { token: "BNC", fee: "0.05–0.3 đô", reserve: "1 BNC" },
  Canton: { token: "CC", fee: "0.05–0.3 đô", reserve: "1 CC" },
  Proton: { token: "XPR", fee: "0.01–0.1 đô", reserve: "10 XPR" },
  XION: { token: "XION", fee: "0.01–0.1 đô", reserve: "1 XION" },
  Qubic: { token: "QUBIC", fee: "0.01–0.1 đô", reserve: "1000 QUBIC" },
  Monad: { token: "MON", fee: "0.01–0.1 đô", reserve: "1 MON" },
  TON: { token: "TON", fee: "0.01–0.1 đô", reserve: "0.5 TON" },
  TAC: { token: "TON", fee: "0.01–0.1 đô", reserve: "0.5 TON" },
  Near: { token: "NEAR", fee: "0.01–0.1 đô", reserve: "0.5 NEAR" },
  Cosmos: { token: "ATOM", fee: "0.01–0.1 đô", reserve: "0.2 ATOM" },
  Osmosis: { token: "OSMO", fee: "0.01–0.1 đô", reserve: "1 OSMO" },
  Injective: { token: "INJ", fee: "0.01–0.1 đô", reserve: "0.2 INJ" },
  Celestia: { token: "TIA", fee: "0.01–0.1 đô", reserve: "0.5 TIA" },
  dYdX: { token: "DYDX", fee: "0.01–0.1 đô", reserve: "0.5 DYDX" },
  Neutron: { token: "NTRN", fee: "0.01–0.1 đô", reserve: "1 NTRN" },
  Thorchain: { token: "RUNE", fee: "0.01–0.1 đô", reserve: "0.5 RUNE" },
  Kujira: { token: "KUJI", fee: "0.01–0.1 đô", reserve: "0.5 KUJI" },
  Polkadot: { token: "DOT", fee: "0.05–0.3 đô", reserve: "0.2 DOT" },
  Kusama: { token: "KSM", fee: "0.05–0.3 đô", reserve: "0.05 KSM" },
  Cardano: { token: "ADA", fee: "0.01–0.1 đô", reserve: "2 ADA" },
  Elrond: { token: "EGLD", fee: "0.05–0.3 đô", reserve: "0.05 EGLD" },
  ICP: { token: "ICP", fee: "0.01–0.1 đô", reserve: "0.2 ICP" },
  Flow: { token: "FLOW", fee: "0.01–0.1 đô", reserve: "1 FLOW" },
  Hedera: { token: "HBAR", fee: "0.01–0.1 đô", reserve: "5 HBAR" },
  Mina: { token: "MINA", fee: "0.01–0.1 đô", reserve: "1 MINA" },
  Tezos: { token: "XTZ", fee: "0.01–0.1 đô", reserve: "1 XTZ" },
  Etherlink: { token: "XTZ", fee: "0.05–0.3 đô", reserve: "1 XTZ" },
  Theta: { token: "TFUEL", fee: "0.01–0.1 đô", reserve: "5 TFUEL" },
  VeChain: { token: "VTHO", fee: "0.01–0.1 đô", reserve: "50 VTHO" },
  Fantom: { token: "FTM", fee: "0.05–0.3 đô", reserve: "2 FTM" },
  Cronos: { token: "CRO", fee: "0.05–0.3 đô", reserve: "5 CRO" },
  "Cronos zkEVM": { token: "zkCRO", fee: "0.05–0.3 đô", reserve: "5 zkCRO" },
  Celo: { token: "CELO", fee: "0.05–0.3 đô", reserve: "1 CELO" },
  xDai: { token: "xDAI", fee: "0.05–0.3 đô", reserve: "1 xDAI" },
  Metis: { token: "METIS", fee: "0.05–0.3 đô", reserve: "0.2 METIS" },
  Moonbeam: { token: "GLMR", fee: "0.05–0.3 đô", reserve: "2 GLMR" },
  Moonriver: { token: "MOVR", fee: "0.05–0.3 đô", reserve: "1 MOVR" },
  Astar: { token: "ASTR", fee: "0.05–0.3 đô", reserve: "2 ASTR" },
  Evmos: { token: "EVMOS", fee: "0.05–0.3 đô", reserve: "1 EVMOS" },
  Harmony: { token: "ONE", fee: "0.01–0.1 đô", reserve: "5 ONE" },
  Canto: { token: "CANTO", fee: "0.05–0.3 đô", reserve: "2 CANTO" },
  Oasis: { token: "ROSE", fee: "0.05–0.3 đô", reserve: "2 ROSE" },
  IoTeX: { token: "IOTX", fee: "0.05–0.3 đô", reserve: "5 IOTX" },
  Chiliz: { token: "CHZ", fee: "0.05–0.3 đô", reserve: "5 CHZ" },
  WEMIX: { token: "WEMIX", fee: "0.05–0.3 đô", reserve: "1 WEMIX" },
  ApeChain: { token: "APE", fee: "0.05–0.3 đô", reserve: "1 APE" },
  "Immutable zkEVM": { token: "IMX", fee: "0.05–0.3 đô", reserve: "1 IMX" },
  Xai: { token: "XAI", fee: "0.05–0.3 đô", reserve: "1 XAI" },
  ZetaChain: { token: "ZETA", fee: "0.05–0.3 đô", reserve: "1 ZETA" },
  Zilliqa: { token: "ZIL", fee: "0.01–0.1 đô", reserve: "5 ZIL" },
  "X Layer": { token: "OKB", fee: "0.05–0.3 đô", reserve: "0.05 OKB" },
  OKExChain: { token: "OKT", fee: "0.05–0.3 đô", reserve: "0.05 OKT" },
  Shibarium: { token: "BONE", fee: "0.05–0.3 đô", reserve: "1 BONE" },
  Mantra: { token: "OM", fee: "0.05–0.3 đô", reserve: "1 OM" },
  Initia: { token: "INIT", fee: "0.01–0.1 đô", reserve: "1 INIT" },
  Secret: { token: "SCRT", fee: "0.01–0.1 đô", reserve: "0.5 SCRT" },
  Stride: { token: "STRD", fee: "0.01–0.1 đô", reserve: "1 STRD" },
  Dymension: { token: "DYM", fee: "0.01–0.1 đô", reserve: "0.5 DYM" },
  Juno: { token: "JUNO", fee: "0.01–0.1 đô", reserve: "1 JUNO" },
  Persistence: { token: "XPRT", fee: "0.01–0.1 đô", reserve: "1 XPRT" },
  Archway: { token: "ARCH", fee: "0.01–0.1 đô", reserve: "1 ARCH" },
  Agoric: { token: "BLD", fee: "0.01–0.1 đô", reserve: "1 BLD" },
  Terra: { token: "LUNA", fee: "0.01–0.1 đô", reserve: "0.5 LUNA" },
  Terra2: { token: "LUNA", fee: "0.01–0.1 đô", reserve: "0.5 LUNA" },
  Kadena: { token: "KDA", fee: "0.01–0.1 đô", reserve: "1 KDA" },
  Waves: { token: "WAVES", fee: "0.01–0.1 đô", reserve: "0.5 WAVES" },
  Ontology: { token: "ONT", fee: "0.05–0.3 đô", reserve: "1 ONT" },
  OntologyEVM: { token: "ONT", fee: "0.05–0.3 đô", reserve: "1 ONT" },
  Nervos: { token: "CKB", fee: "0.01–0.1 đô", reserve: "10 CKB" },
  Neo3: { token: "GAS", fee: "0.01–0.1 đô", reserve: "1 GAS" },
  IOTA: { token: "IOTA", fee: "0.01–0.1 đô", reserve: "2 IOTA" },
  Arweave: { token: "AR", fee: "0.05–0.3 đô", reserve: "0.05 AR" },
  Filecoin: { token: "FIL", fee: "0.05–0.3 đô", reserve: "0.1 FIL" },
  Litecoin: { token: "LTC", fee: "0.01–0.1 đô", reserve: "0.01 LTC" },
  Doge: { token: "DOGE", fee: "0.01–0.1 đô", reserve: "5 DOGE" },
  Dogechain: { token: "DOGE", fee: "0.01–0.1 đô", reserve: "5 DOGE" },
  Zcash: { token: "ZEC", fee: "0.01–0.1 đô", reserve: "0.01 ZEC" },
  Dash: { token: "DASH", fee: "0.01–0.1 đô", reserve: "0.01 DASH" },
  Kaspa: { token: "KAS", fee: "0.01–0.1 đô", reserve: "5 KAS" },
  "EthereumPoW": { token: "ETHW", fee: "0.05–0.3 đô", reserve: "0.01 ETHW" },
  EthereumClassic: { token: "ETC", fee: "0.05–0.3 đô", reserve: "0.05 ETC" },
  Bitcoincash: { token: "BCH", fee: "0.01–0.1 đô", reserve: "0.01 BCH" },
  smartBCH: { token: "BCH", fee: "0.01–0.1 đô", reserve: "0.01 BCH" },
  DFK: { token: "JEWEL", fee: "0.05–0.3 đô", reserve: "1 JEWEL" },
  Coti: { token: "COTI", fee: "0.05–0.3 đô", reserve: "2 COTI" },
  Energi: { token: "NRG", fee: "0.05–0.3 đô", reserve: "1 NRG" },
  Fuse: { token: "FUSE", fee: "0.05–0.3 đô", reserve: "2 FUSE" },
  Heco: { token: "HT", fee: "0.05–0.3 đô", reserve: "0.5 HT" },
  Kardia: { token: "KAI", fee: "0.05–0.3 đô", reserve: "5 KAI" },
  Kucoin: { token: "KCS", fee: "0.05–0.3 đô", reserve: "0.2 KCS" },
  LUKSO: { token: "LYX", fee: "0.05–0.3 đô", reserve: "0.5 LYX" },
  Palm: { token: "PALM", fee: "0.05–0.3 đô", reserve: "1 PALM" },
  Peaq: { token: "PEAQ", fee: "0.05–0.3 đô", reserve: "2 PEAQ" },
  Pulse: { token: "PLS", fee: "0.05–0.3 đô", reserve: "1000 PLS" },
  REI: { token: "REI", fee: "0.05–0.3 đô", reserve: "2 REI" },
  Syscoin: { token: "SYS", fee: "0.05–0.3 đô", reserve: "2 SYS" },
  Telos: { token: "TLOS", fee: "0.05–0.3 đô", reserve: "2 TLOS" },
  TomoChain: { token: "TOMO", fee: "0.05–0.3 đô", reserve: "1 TOMO" },
  Wanchain: { token: "WAN", fee: "0.05–0.3 đô", reserve: "1 WAN" },
  XDC: { token: "XDC", fee: "0.05–0.3 đô", reserve: "5 XDC" },
  XPLA: { token: "XPLA", fee: "0.05–0.3 đô", reserve: "2 XPLA" },
  zkLink: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  Degen: { token: "DEGEN", fee: "0.01–0.1 đô", reserve: "50 DEGEN" },
  Lens: { token: "GHO", fee: "0.05–0.3 đô", reserve: "1 GHO" },
  Sophon: { token: "SOPH", fee: "0.05–0.3 đô", reserve: "1 SOPH" },
  Gravity: { token: "G", fee: "0.05–0.3 đô", reserve: "1 G" },
  Somnia: { token: "SOMI", fee: "0.01–0.1 đô", reserve: "1 SOMI" },
  Story: { token: "IP", fee: "0.05–0.3 đô", reserve: "1 IP" },
  Supra: { token: "SUPRA", fee: "0.01–0.1 đô", reserve: "5 SUPRA" },
  Vana: { token: "VANA", fee: "0.05–0.3 đô", reserve: "1 VANA" },
  Oasys: { token: "OAS", fee: "0.05–0.3 đô", reserve: "2 OAS" },
  HAQQ: { token: "ISLM", fee: "0.05–0.3 đô", reserve: "1 ISLM" },
  FunctionX: { token: "FX", fee: "0.05–0.3 đô", reserve: "1 FX" },
  GateLayer: { token: "GT", fee: "0.05–0.3 đô", reserve: "0.2 GT" },
  "0G": { token: "0G", fee: "0.01–0.1 đô", reserve: "1 0G" },
  Aleo: { token: "ALEO", fee: "0.01–0.1 đô", reserve: "0.5 ALEO" },
  Akash: { token: "AKT", fee: "0.01–0.1 đô", reserve: "0.5 AKT" },
  Acala: { token: "ACA", fee: "0.05–0.3 đô", reserve: "1 ACA" },
  Allora: { token: "ALLO", fee: "0.01–0.1 đô", reserve: "1 ALLO" },
  "Aura Network": { token: "AURA", fee: "0.05–0.3 đô", reserve: "2 AURA" },
  BandChain: { token: "BAND", fee: "0.01–0.1 đô", reserve: "1 BAND" },
  Bitgert: { token: "BRISE", fee: "0.01–0.1 đô", reserve: "1000 BRISE" },
  Bitkub: { token: "KUB", fee: "0.05–0.3 đô", reserve: "0.5 KUB" },
  Bitrock: { token: "BROCK", fee: "0.05–0.3 đô", reserve: "1 BROCK" },
  Bittorrent: { token: "BTT", fee: "0.01–0.1 đô", reserve: "100 BTT" },
  Carbon: { token: "SWTH", fee: "0.01–0.1 đô", reserve: "2 SWTH" },
  Chihuahua: { token: "HUAHUA", fee: "0.01–0.1 đô", reserve: "100 HUAHUA" },
  Conflux: { token: "CFX", fee: "0.05–0.3 đô", reserve: "2 CFX" },
  Constellation: { token: "DAG", fee: "0.01–0.1 đô", reserve: "2 DAG" },
  Cube: { token: "CUBE", fee: "0.05–0.3 đô", reserve: "1 CUBE" },
  Decred: { token: "DCR", fee: "0.01–0.1 đô", reserve: "0.05 DCR" },
  Dexit: { token: "DXT", fee: "0.05–0.3 đô", reserve: "1 DXT" },
  Endurance: { token: "ACE", fee: "0.05–0.3 đô", reserve: "1 ACE" },
  EnergyWeb: { token: "EWT", fee: "0.05–0.3 đô", reserve: "0.5 EWT" },
  Ergo: { token: "ERG", fee: "0.01–0.1 đô", reserve: "0.5 ERG" },
  "Fetch Hub": { token: "FET", fee: "0.01–0.1 đô", reserve: "0.5 FET" },
  Flux: { token: "FLUX", fee: "0.01–0.1 đô", reserve: "0.5 FLUX" },
  GravityBridge: { token: "GRAV", fee: "0.01–0.1 đô", reserve: "1 GRAV" },
  "Horizen EON": { token: "ZEN", fee: "0.05–0.3 đô", reserve: "0.05 ZEN" },
  HydraDX: { token: "HDX", fee: "0.01–0.1 đô", reserve: "2 HDX" },
  "Milkomeda A1": { token: "milkALGO", fee: "0.05–0.3 đô", reserve: "1 milkALGO" },
  Milkomeda: { token: "milkADA", fee: "0.05–0.3 đô", reserve: "1 milkADA" },
  Massa: { token: "MAS", fee: "0.01–0.1 đô", reserve: "1 MAS" },
  MemeCore: { token: "M", fee: "0.01–0.1 đô", reserve: "1 M" },
  Meter: { token: "MTR", fee: "0.05–0.3 đô", reserve: "0.5 MTR" },
  Migaloo: { token: "WHALE", fee: "0.01–0.1 đô", reserve: "1 WHALE" },
  Mixin: { token: "XIN", fee: "0.01–0.1 đô", reserve: "0.05 XIN" },
  Nibiru: { token: "NIBI", fee: "0.01–0.1 đô", reserve: "1 NIBI" },
  Orai: { token: "ORAI", fee: "0.01–0.1 đô", reserve: "0.5 ORAI" },
  PGN: { token: "ETH", fee: "0.05–0.3 đô", reserve: "0.002 ETH" },
  PlatON: { token: "LAT", fee: "0.05–0.3 đô", reserve: "2 LAT" },
  Quai: { token: "QUAI", fee: "0.01–0.1 đô", reserve: "1 QUAI" },
  Radix: { token: "XRD", fee: "0.01–0.1 đô", reserve: "2 XRD" },
  Regen: { token: "REGEN", fee: "0.01–0.1 đô", reserve: "1 REGEN" },
  Saga: { token: "SAGA", fee: "0.01–0.1 đô", reserve: "1 SAGA" },
  Shiden: { token: "SDN", fee: "0.05–0.3 đô", reserve: "0.5 SDN" },
  Songbird: { token: "SGB", fee: "0.05–0.3 đô", reserve: "2 SGB" },
  Stargaze: { token: "STARS", fee: "0.01–0.1 đô", reserve: "5 STARS" },
  Stratis: { token: "STRAX", fee: "0.05–0.3 đô", reserve: "1 STRAX" },
  Taraxa: { token: "TARA", fee: "0.01–0.1 đô", reserve: "5 TARA" },
  ThunderCore: { token: "TT", fee: "0.01–0.1 đô", reserve: "5 TT" },
  Umee: { token: "UMEE", fee: "0.01–0.1 đô", reserve: "2 UMEE" },
  Velas: { token: "VLX", fee: "0.05–0.3 đô", reserve: "2 VLX" },
  ZIGChain: { token: "ZIG", fee: "0.05–0.3 đô", reserve: "2 ZIG" },
  zkVerify: { token: "VFY", fee: "0.05–0.3 đô", reserve: "1 VFY" },
  "GodwokenV1": { token: "CKB", fee: "0.01–0.1 đô", reserve: "10 CKB" },
};

/** Du phong cho chain chua biet token gas: cau chu chung chung, khong doan sai token. */
export const FALLBACK_GAS: ChainGas = {
  token: "token gas của chain đó",
  fee: "0.5–2 đô",
  reserve: "một ít token gas của chain",
};

/** Lay thong tin gas cua 1 chain; chain la thi dung FALLBACK_GAS. */
export function gasInfo(chain: string): ChainGas {
  return CHAIN_GAS[chain] ?? FALLBACK_GAS;
}

/**
 * Mau buoc farm theo category DefiLlama.
 * Key phai khop dung ten category trong snapshot DefiLlama (phân biệt hoa/thường).
 */
export const FARM_TEMPLATES: Record<string, FarmTemplate> = {
  // ---------------------------------------------------------------- Dexs
  // AMM / order-book DEX: swap, them LP, claim phi, xoay vong pool.
  Dexs: [
    "Nạp 100 USDC vào ví trên {chain} (giữ lại {reserve} để trả phí) rồi mở {name}, swap 50 USDC sang token của pool chính; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Thêm thanh khoản 50 USDC + lượng token tương đương vào pool {name} trên {chain}, chọn biên độ giá hẹp (±10%) để phí cao hơn; tốn ~50 đô vốn, mất 10 phút, giữ tối thiểu 7 ngày.",
    "Mỗi tuần vào {name} claim phí giao dịch đã tích lũy rồi gộp lại vào cùng pool; tốn {gasfee} gas mỗi lần, mất 5 phút/lần, làm 4 tuần liên tiếp.",
    "Swap ngược 25 USDC qua một cặp pool khác trên {name} để tạo volume ở 2 pool thay vì 1; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 5 phút.",
    "Swap 20 USDC sang một token khác trong hệ sinh thái {chain} qua {name} rồi swap ngược lại sau 3 ngày để tạo thêm 1 cặp giao dịch; tốn ~20 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Gộp phí đã claim tuần trước vào cùng pool {name} để tăng LP thêm khoảng 10 USDC, giữ nguyên biên độ giá cũ; tốn ~10 đô vốn + {gasfee} gas, mất 5 phút.",
    "Rút một nửa LP sau 14 ngày, swap về USDC rồi nạp lại vào pool mới của {name} để ghi nhận thêm 1 chu kỳ nạp/rút; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Ghi lại toàn bộ hash giao dịch, số tiền và ngày làm trên {name} vào file riêng để đối chiếu khi snapshot/airdrop; tốn 0 đô, mất 5 phút mỗi tuần.",
  ],

  // -------------------------------------------------------------- Lending
  // Money market: supply the chap, vay, loop, tra no, giu health factor.
  Lending: [
    "Nạp 200 USDC vào ví {chain}, supply 100 USDC lên {name} làm tài sản thế chấp, giữ lại 100 USDC dự phòng; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Vay 40 USDC (tối đa 50% giá trị thế chấp) bằng tài sản đã supply trên {name}, giữ health factor trên 2.0 để tránh thanh lý; tốn {gasfee} gas, mất 5 phút.",
    "Dùng 40 USDC vừa vay mua thêm tài sản thế chấp rồi supply lại vào {name} (loop 1 vòng), tăng tổng supply lên ~140 USDC; tốn {gasfee} gas, mất 10 phút.",
    "Mỗi tuần claim lãi supply trên {name} rồi supply lại, lãi kép chạy 4 tuần; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "Trả 20 USDC nợ vay trên {name} sau 14 ngày để health factor lên trên 2.5 rồi vay lại 20 USDC, tạo thêm 1 chu kỳ vay/trả; tốn ~20 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Supply thêm 50 USDC vào một thị trường khác của {name} (ví dụ thị trường {gas} thay vì USDC) để đa dạng tài sản; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Theo dõi health factor trên {name} mỗi 3 ngày, trả nợ hoặc nạp thêm thế chấp ngay khi health factor xuống dưới 1.8; tốn 0 đô khi chỉ kiểm tra, mất 2 phút/lần.",
  ],

  // ----------------------------------------------------------- Derivatives
  // Perp / futures / options: mo lenh long-short, dong lenh, quan ly funding.
  Derivatives: [
    "Nạp 100 USDC làm margin vào {name} trên {chain}, mở 1 lệnh long BTC đòn bẩy 2x trị giá 50 USDC, đặt stop-loss −5%; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mở thêm 1 lệnh short {gas} 25 USDC đòn bẩy 2x trên {name} để có cả 2 chiều long/short; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đóng 1 lệnh trên {name} sau 2–3 ngày khi lãi/lỗ trong ±3%, chốt phí funding đã trả/nhận để ghi nhận volume; tốn {gasfee} gas, mất 5 phút.",
    "Mỗi tuần mở 2 lệnh nhỏ 20–30 USDC trên {name}, mỗi lệnh giữ 2–4 ngày rồi đóng, duy trì đều 4 tuần; tốn ~50 đô vốn luân chuyển/tuần + {gasfee} gas, mất 15 phút/tuần.",
    "Mở 1 lệnh nhỏ 20 USDC trên cặp perp mới của {name} (cặp chưa giao dịch lần nào) để đa dạng cặp giao dịch; tốn ~20 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đặt lệnh stop-loss và take-profit cho mọi lệnh đang mở trên {name} ngay sau khi mở lệnh, kiểm tra lại sau 24 giờ; tốn {gasfee} gas, mất 5 phút.",
    "Kiểm tra funding rate trên {name} trước mỗi lệnh, tránh mở lệnh khi funding trên 0.05%/8h; tốn 0 đô, mất 2 phút/lần kiểm tra.",
  ],

  // ---------------------------------------------------------------- Bridge
  // Bridge mint/burn: bridge 2 chieu, doi chain dich, lap lai theo tuan.
  Bridge: [
    "Chuẩn bị 50 USDC trên {chain} + {reserve} để trả phí, mở {name} và bridge 25 USDC sang chain đích; tốn ~25 đô vốn + 1–3 đô phí bridge, mất 10–20 phút chờ xác nhận.",
    "Bridge ngược 12 USDC từ chain đích về {chain} qua {name} sau 2–3 ngày để tạo giao dịch 2 chiều; tốn ~12 đô vốn luân chuyển + 1–3 đô phí, mất 10–20 phút.",
    "Bridge 25 USDC còn lại sang một chain thứ ba qua {name} để có 3 chain trong lịch sử; tốn ~25 đô vốn + 1–3 đô phí, mất 10–20 phút.",
    "Lặp lại 1 lần bridge 10–20 USDC mỗi tuần qua {name}, làm 4 tuần liên tiếp để volume đều theo thời gian; tốn ~20 đô vốn luân chuyển/tuần + 1–3 đô phí/lần, mất 15 phút/lần.",
    "Dùng {name} bridge một tài sản khác ngoài USDC (ví dụ {reserve}) với giá trị ~20 đô để đa dạng loại tài sản; tốn ~20 đô vốn + 1–3 đô phí, mất 10–20 phút.",
    "Lưu lại hash của từng lần bridge trên {name}, kiểm tra số tiền nhận đủ ở chain đích trước khi làm lần tiếp theo; tốn 0 đô, mất 5 phút/lần kiểm tra.",
  ],

  // -------------------------------------------------------- Liquid Staking
  // Stake nhan LST: stake, dung LST di lending/LP, unstake 1 phan roi stake lai.
  "Liquid Staking": [
    "Stake {gas} trị giá khoảng 300 đô trên {name} ở {chain} để nhận token LST tương ứng, giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mang token LST vừa nhận từ {name} đi supply vào lending trên {chain} để vừa hưởng lãi staking vừa hưởng lãi lending; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
    "Stake thêm {gas} trị giá khoảng 150 đô trên {name} sau 7 ngày để tăng tổng lượng stake theo từng đợt; tốn ~150 đô vốn + {gasfee} gas, mất 5 phút.",
    "Dùng LST của {name} làm LP trong pool LST/{gas} trên DEX của {chain}, cung cấp 50 đô LST + 50 đô {gas}, giữ 14 ngày; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Unstake {gas} trị giá khoảng 60 đô trên {name} rồi stake lại sau 3 ngày để ghi nhận thêm chu kỳ stake/unstake; tốn ~60 đô vốn luân chuyển + {gasfee} gas, mất 10 phút, chờ unstake 1–3 ngày.",
    "Mỗi tuần kiểm tra tỉ giá LST/{gas} trên {name} và cân bằng lại LP hoặc stake thêm khi tỉ giá lệch quá 1%; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
  ],

  // ----------------------------------------------------------------- Yield
  // Vault tra thuong staking/LP: nap vault, claim lai kep, rut/nap lai.
  Yield: [
    "Nạp 100 USDC vào vault {name} trên {chain}, chọn vault có APY hiển thị và thời gian khóa rõ ràng; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ tiền trong vault {name} ít nhất 14 ngày, mỗi tuần claim phần thưởng rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần claim, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào vault thứ hai của {name} (chiến lược khác, ví dụ vault {gas} thay vì USDC) sau 7 ngày; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Rút 50 USDC khỏi vault {name} sau 14 ngày rồi nạp lại sau 2 ngày để ghi nhận 1 chu kỳ rút/nạp; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "So sánh APY thực nhận trên {name} với APY quảng cáo sau 7 ngày, chuyển sang vault khác cùng protocol khi APY thực thấp hơn một nửa; tốn {gasfee} gas, mất 15 phút.",
    "Đọc kỹ phí rút sớm/phí hiệu suất của vault {name} trước khi nạp, tránh vault phí rút trên 1%; tốn 0 đô, mất 10 phút đọc.",
  ],

  // ------------------------------------------------------- Yield Aggregator
  // Tu dong gom lai qua nhieu protocol: nap vault auto-compound, migrate vault.
  "Yield Aggregator": [
    "Nạp 100 USDC vào vault tự động gộp lãi của {name} trên {chain}, bật auto-compound; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Để vault {name} tự gộp lãi 14 ngày, mỗi tuần kiểm tra số dư tăng và ghi lại APY thực; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào vault thứ hai của {name} ở chiến lược khác (ví dụ LP thay vì lending) sau 7 ngày; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Chuyển 50 USDC từ vault này sang vault khác của {name} (migrate) để thử 2 chiến lược trong cùng protocol; tốn {gasfee} gas, mất 10 phút.",
    "Rút toàn bộ khỏi 1 vault {name} sau 21 ngày, giữ lại 1 vault còn chạy để so sánh lợi nhuận; tốn {gasfee} gas, mất 10 phút.",
    "Đọc báo cáo chiến lược của vault {name} (nó đi qua những protocol nào) trước khi nạp tiền lớn; tốn 0 đô, mất 15 phút đọc.",
  ],

  // -------------------------------------------------------------------- CDP
  // The chap mint stablecoin: nap the chap, mint, tra no, giu ti le the chap.
  CDP: [
    "Nạp {gas} trị giá khoảng 300 đô làm tài sản thế chấp lên {name} trên {chain}, mint 100 stablecoin của protocol (tỉ lệ thế chấp 300%); tốn ~300 đô vốn + {gasfee} gas, mất 10 phút.",
    "Dùng 100 stablecoin vừa mint để mua thêm {gas} rồi nạp lại làm thế chấp trên {name}, nâng tổng thế chấp lên khoảng 390 đô; tốn {gasfee} gas, mất 10 phút.",
    "Trả 50 stablecoin trên {name} để giảm nợ sau 7 ngày, giữ tỉ lệ thế chấp trên 250% để tránh thanh lý; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mint thêm 50 stablecoin trên {name} sau 14 ngày khi giá {gas} tăng, dùng để supply vào lending kiếm lãi; tốn {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ lệ thế chấp trên {name}, trả nợ hoặc nạp thêm {gas} ngay khi tỉ lệ xuống dưới 200%; tốn 0 đô khi chỉ kiểm tra, mất 2 phút/lần.",
    "Đóng vị thế CDP trên {name} sau 30 ngày: trả hết nợ, rút toàn bộ {gas} thế chấp về ví; tốn {gasfee} gas, mất 10 phút.",
  ],

  // -------------------------------------------------------------- Restaking
  // Stake lai token goc de bao mat AVS: uy quyen AVS, giu 30 ngay, rut 1 phan.
  Restaking: [
    "Stake {gas} trị giá khoảng 300 đô qua {name} trên {chain} để restake vào dịch vụ AVS, giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 10 phút.",
    "Chọn 2–3 AVS có phần thưởng hiển thị trên {name} và ủy quyền restake cho cả 3 thay vì chỉ 1; tốn {gasfee} gas, mất 15 phút.",
    "Giữ vị thế restake trên {name} ít nhất 30 ngày, mỗi tuần kiểm tra phần thưởng AVS đã tích lũy; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm {gas} trị giá khoảng 150 đô để restake trên {name} sau 14 ngày, tăng lượng stake theo từng đợt; tốn ~150 đô vốn + {gasfee} gas, mất 5 phút.",
    "Rút {gas} trị giá khoảng 60 đô khỏi restake trên {name} sau 21 ngày rồi restake lại sau 3 ngày để ghi nhận chu kỳ rút/nạp; tốn ~60 đô vốn luân chuyển + {gasfee} gas, mất 10 phút, chờ rút 1–7 ngày.",
    "Đọc danh sách AVS và điều kiện slashing của {name} trước khi ủy quyền, tránh AVS không rõ ràng; tốn 0 đô, mất 15 phút đọc.",
  ],

  // -------------------------------------------------------- Liquid Restaking
  // Nhan LRT: mint LRT, dung LRT di lending/LP, doi/mint lai.
  "Liquid Restaking": [
    "Nạp {gas} trị giá khoảng 300 đô lên {name} trên {chain} để nhận token LRT, giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mang LRT vừa nhận từ {name} đi supply vào lending trên {chain} để hưởng thêm lãi ngoài phần thưởng restake; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
    "Cung cấp LP 50 đô LRT của {name} + 50 đô {gas} trên DEX của {chain}, giữ 14 ngày rồi kiểm tra tỉ giá LRT/{gas}; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Nạp thêm {gas} trị giá khoảng 150 đô để mint thêm LRT trên {name} sau 7 ngày, tăng tổng vị thế theo từng đợt; tốn ~150 đô vốn + {gasfee} gas, mất 5 phút.",
    "Đổi một phần LRT sang {gas} trên DEX rồi mint lại LRT trên {name} sau 14 ngày để ghi nhận chu kỳ đổi/mint; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ giá LRT/{gas} và phần thưởng restake trên {name}, cân bằng lại khi tỉ giá lệch quá 1%; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
  ],

  // -------------------------------------------------------------------- RWA
  // Token hoa tai san thuc: mua token RWA, giu qua chu ky tra lai, dung lam the chap.
  RWA: [
    "Nạp 100 USDC vào {name} trên {chain} để mua token đại diện tài sản thực (ví dụ tín phiếu kho bạc token hóa), giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ token RWA của {name} ít nhất 30 ngày để nhận đủ 1 chu kỳ trả lãi (thường trả theo tháng); tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
    "Mua thêm 50 USDC token RWA khác loại trên {name} sau 14 ngày (ví dụ trái phiếu thay vì tín phiếu) để đa dạng tài sản; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Bán một phần 25 USDC token RWA trên {name} sau 30 ngày rồi mua lại sau 3 ngày để ghi nhận chu kỳ mua/bán; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "So sánh lợi suất token RWA của {name} với lợi suất tín phiếu kho bạc Mỹ kỳ hạn tương đương sau 14 ngày, ghi lại chênh lệch; tốn 0 đô, mất 10 phút so sánh.",
    "Đọc kỹ tài liệu pháp lý và đơn vị lưu ký của tài sản trên {name} trước khi nạp tiền lớn; tốn 0 đô, mất 20 phút đọc.",
  ],

  // ----------------------------------------------------------- DEX Aggregator
  // Gom thanh khoan nhieu DEX: swap qua duong re nhat, chia lenh, so sanh gia.
  "DEX Aggregator": [
    "Swap 50 USDC sang {gas} qua {name} trên {chain}, để aggregator tự chọn đường swap rẻ nhất; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mỗi tuần swap 20–30 USDC qua {name} với một cặp token khác nhau, làm 4 tuần để volume đều theo thời gian; tốn ~25 đô vốn luân chuyển/tuần + {gasfee} gas/lần, mất 5 phút/lần.",
    "Thử tính năng chia lệnh (split route) của {name} với 1 lần swap 50 USDC, so sánh giá nhận được với swap 1 đường duy nhất; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Thử swap qua {name} với số tiền lớn hơn 100 USDC một lần để ghi nhận volume lớn, chia 2 lần khi trượt giá cao; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Dùng {name} để swap token ít thanh khoản (ví dụ token mới trên {chain}) trị giá 20 USDC, kiểm tra trượt giá trước khi xác nhận; tốn ~20 đô vốn + {gasfee} gas, mất 10 phút.",
    "So sánh giá nhận được trên {name} với 1 DEX khác trước mỗi lần swap lớn, chụp lại chênh lệch để đối chiếu; tốn 0 đô, mất 5 phút/lần.",
  ],

  // ----------------------------------------------------------------- Options
  // Quyen chon: mua call/put, dong som khi lai, viet option nhan phi.
  Options: [
    "Nạp 50 USDC vào {name} trên {chain}, mua 1 quyền chọn mua (call) {gas} kỳ hạn 7 ngày với phí quyền chọn ~5 USDC; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mua thêm 1 quyền chọn bán (put) {gas} 25 USDC kỳ hạn 14 ngày trên {name} để có cả 2 chiều; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ quyền chọn trên {name} đến đáo hạn hoặc đóng sớm khi lãi 20%, ghi lại phí quyền chọn đã trả; tốn {gasfee} gas khi đóng, mất 5 phút.",
    "Mỗi tuần mua 1 quyền chọn nhỏ 10–20 USDC trên {name} với kỳ hạn 7 ngày, làm 4 tuần liên tiếp; tốn ~15 đô vốn/tuần + {gasfee} gas/lần, mất 10 phút/lần.",
    "Thử bán 1 quyền chọn (viết option) trên {name} với tài sản thế chấp 50 USDC, nhận phí quyền chọn và quản lý rủi ro; tốn ~50 đô vốn + {gasfee} gas, mất 15 phút.",
    "Đọc kỹ giá thực hiện, ngày đáo hạn và phí trên {name} trước khi mua, tránh quyền chọn hết hạn vô giá trị; tốn 0 đô, mất 10 phút đọc.",
  ],

  // ------------------------------------------------------- Cross Chain Bridge
  // Bridge qua pool thanh khoan: bridge, cung cap thanh khoan pool bridge, doi tuyen.
  "Cross Chain Bridge": [
    "Bridge 25 USDC từ {chain} sang chain đích qua pool thanh khoản của {name}, chờ 10–30 phút để nhận đủ tiền; tốn ~25 đô vốn + 1–3 đô phí, mất 10 phút thao tác.",
    "Cung cấp 50 USDC thanh khoản vào pool bridge của {name} trên {chain} để hưởng phí từ người bridge, giữ 14 ngày; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Bridge ngược 12 USDC về {chain} qua {name} sau 3 ngày để tạo giao dịch 2 chiều; tốn ~12 đô vốn luân chuyển + 1–3 đô phí, mất 10–20 phút.",
    "Mỗi tuần bridge 10–20 USDC qua một tuyến khác nhau của {name} (đổi chain đích), làm 4 tuần; tốn ~15 đô vốn luân chuyển/tuần + 1–3 đô phí/lần, mất 15 phút/lần.",
    "Rút một nửa thanh khoản khỏi pool bridge {name} sau 14 ngày rồi nạp lại vào pool tuyến khác; tốn {gasfee} gas, mất 10 phút.",
    "Kiểm tra phí và thời gian chờ của từng tuyến trên {name} trước khi bridge, tránh tuyến phí trên 5 đô; tốn 0 đô, mất 5 phút/lần.",
  ],

  // --------------------------------------------------------------- Launchpad
  // Mo ban token moi: dang ky mua, doc dieu kien phan bo, claim sau mo ban.
  Launchpad: [
    "Nạp 50 USDC vào {name} trên {chain} để đăng ký mua token đợt mở bán, giữ lại {reserve} để trả phí; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đọc điều kiện phân bổ của đợt mở bán tiếp theo trên {name} (mức stake tối thiểu, thời gian khóa) rồi chuẩn bị đủ vốn trước ngày mở bán; tốn 0 đô, mất 15 phút đọc.",
    "Tham gia 2 đợt mở bán khác nhau trên {name} trong 30 ngày, mỗi đợt 30–50 USDC, ghi lại phân bổ nhận được; tốn ~40 đô vốn/đợt + {gasfee} gas, mất 15 phút/đợt.",
    "Claim token đã mua trên {name} sau khi mở bán kết thúc, giữ 7 ngày rồi bán một nửa; tốn {gasfee} gas, mất 5 phút.",
    "Đọc kỹ điều kiện khóa token (vesting) của đợt mở bán trên {name} trước khi nạp tiền; tốn 0 đô, mất 15 phút đọc.",
  ],

  // --------------------------------------------------------------- Insurance
  // Bao hiem DeFi: mua goi bao hiem, cung cap von vao pool bao hiem, gia han.
  Insurance: [
    "Mua bảo hiểm 100 USDC cho vị thế DeFi trên {name} ở {chain}, chọn gói 30 ngày phí ~1–2 USDC; tốn ~2 đô phí + {gasfee} gas, mất 10 phút.",
    "Nạp 50 USDC vào pool bảo hiểm của {name} để cung cấp vốn bảo hiểm và hưởng phí, giữ 30 ngày; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mua thêm 1 gói bảo hiểm khác trên {name} (ví dụ bảo hiểm smart contract thay vì bảo hiểm depeg) trị giá 50 USDC, phí ~1 USDC; tốn ~1 đô phí + {gasfee} gas, mất 10 phút.",
    "Gia hạn gói bảo hiểm trên {name} thêm 30 ngày trước khi hết hạn 3 ngày để không bị gián đoạn; tốn ~1–2 đô phí + {gasfee} gas, mất 5 phút.",
    "Đọc kỹ điều kiện bồi thường và loại trừ của {name} trước khi mua, ghi lại số hợp đồng bảo hiểm; tốn 0 đô, mất 15 phút đọc.",
  ],

  // ---------------------------------------------------------- Prediction Market
  // Thi truong du doan: dat cuoc thi truong, ban vi the som, dung tien nho.
  "Prediction Market": [
    "Nạp 20 USDC vào {name} trên {chain}, đặt cược 10 USDC vào 1 thị trường (ví dụ kết quả sự kiện), giữ lại 10 USDC dự phòng; tốn ~10 đô vốn + {gasfee} gas, mất 5 phút.",
    "Đặt thêm 10 USDC vào 1 thị trường khác trên {name} với hướng ngược lại để có 2 vị thế; tốn ~10 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mỗi tuần tham gia 1 thị trường mới trên {name} với 5–10 USDC, làm 4 tuần để có lịch sử đều; tốn ~8 đô vốn/tuần + {gasfee} gas/lần, mất 10 phút/lần.",
    "Bán vị thế trước khi thị trường đóng trên {name} khi giá đã lãi 20%, chốt lời thay vì chờ kết quả; tốn {gasfee} gas, mất 5 phút.",
    "Chỉ dùng tiền nhỏ (dưới 50 USDC tổng) trên {name} vì thị trường dự đoán biến động mạnh và có thể mất hết; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
  ],

  // ---------------------------------------------------------- Stablecoin Issuer
  // Phat hanh stablecoin: mint, supply stablecoin, doi/mint lai, theo doi du tru.
  "Stablecoin Issuer": [
    "Nạp 100 USDC vào {name} trên {chain} để mint 100 stablecoin của protocol, giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Dùng 50 stablecoin vừa mint từ {name} để supply vào lending trên {chain} kiếm lãi, giữ 50 còn lại trong ví; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
    "Đổi 50 stablecoin của {name} sang USDC trên DEX rồi mint lại 50 stablecoin sau 7 ngày để ghi nhận chu kỳ mint/đổi; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Theo dõi tỉ lệ dự trữ và tài sản đảm bảo của stablecoin {name} trong báo cáo minh bạch hàng tháng của protocol; tốn 0 đô, mất 10 phút đọc.",
    "Mỗi tuần kiểm tra tỉ giá stablecoin của {name} so với 1 đô và cân nhắc đổi sang USDC khi stable lệch quá 0.5%; tốn 0 đô khi chỉ kiểm tra, mất 2 phút/lần.",
  ],

  // ------------------------------------------------------------- Staking Pool
  // Stake khong co receipt token: stake, them dot, kiem tra thuong, unstake.
  "Staking Pool": [
    "Stake {gas} trị giá khoảng 150 đô vào pool staking {name} trên {chain}, giữ lại {reserve} để trả phí; tốn ~150 đô vốn + {gasfee} gas, mất 5 phút.",
    "Giữ vị thế stake trên {name} ít nhất 30 ngày, mỗi tuần kiểm tra phần thưởng staking đã tích lũy; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Stake thêm {gas} trị giá khoảng 60 đô vào {name} sau 14 ngày để tăng tổng lượng stake theo từng đợt; tốn ~60 đô vốn + {gasfee} gas, mất 5 phút.",
    "Kiểm tra tỉ lệ phần thưởng staking thực nhận trên {name} sau 14 ngày, so với APY quảng cáo và ghi lại chênh lệch; tốn 0 đô, mất 5 phút.",
    "Unstake {gas} trị giá khoảng 30 đô trên {name} sau 30 ngày rồi stake lại sau 3 ngày để ghi nhận chu kỳ unstake/stake; tốn ~30 đô vốn luân chuyển + {gasfee} gas, mất 10 phút, chờ unstake 1–3 ngày.",
  ],

  // -------------------------------------------------------- Liquidity Manager
  // Quan ly LP tu dong: nap vault quan ly bien do, de tu can bang, rut/nap lai.
  "Liquidity Manager": [
    "Nạp 100 USDC (50 USDC + 50 USDC token tương đương) vào vault quản lý thanh khoản {name} trên {chain}, chọn biên độ do vault đề xuất; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Để vault {name} tự cân bằng lại biên độ 14 ngày, mỗi tuần kiểm tra vị thế có còn trong biên độ không; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào vault {name} sau 7 ngày khi biên độ đã được cân bằng lại; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Rút một nửa khỏi vault {name} sau 21 ngày rồi nạp lại sau 2 ngày để ghi nhận chu kỳ rút/nạp; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "So sánh phí thu được trên {name} với tự cung cấp LP thủ công sau 14 ngày, ghi lại chênh lệch; tốn 0 đô, mất 10 phút so sánh.",
  ],

  // -------------------------------------------------------------------- Farm
  // Farm phan thuong: nap cap token vao farm, claim gop lai, chuyen farm.
  Farm: [
    "Nạp 50 USDC + token tương đương vào farm {name} trên {chain} để nhận phần thưởng farm, giữ lại {reserve} để trả phí; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần claim phần thưởng farm trên {name} rồi gộp lại vào cùng farm để lãi kép, làm 4 tuần; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào farm thứ hai của {name} (cặp token khác) sau 7 ngày; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Rút khỏi farm {name} sau 21 ngày, bán một nửa phần thưởng rồi nạp lại phần còn lại; tốn {gasfee} gas, mất 15 phút.",
    "Kiểm tra tỉ lệ phần thưởng/APR của farm {name} mỗi tuần, chuyển farm khác khi APR giảm quá một nửa; tốn 0 đô, mất 5 phút/lần.",
  ],

  // ----------------------------------------------------------------- Indexes
  // Chi so ro token: mua chi so, giu 30 ngay, nap them dot, doi chi so.
  Indexes: [
    "Nạp 100 USDC vào chỉ số {name} trên {chain} để mua rổ token theo tỉ trọng chỉ số, giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ vị thế chỉ số {name} ít nhất 30 ngày, mỗi tuần kiểm tra tỉ trọng rổ có thay đổi không; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào {name} sau 14 ngày để tăng vị thế theo từng đợt; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Đổi một phần chỉ số {name} sang chỉ số khác cùng protocol sau 21 ngày để thử 2 rổ khác nhau; tốn {gasfee} gas, mất 10 phút.",
    "Đọc thành phần rổ và phí quản lý của {name} trước khi nạp tiền lớn, tránh chỉ số phí trên 1%/năm; tốn 0 đô, mất 15 phút đọc.",
  ],

  // ----------------------------------------------------------------- Payments
  // Thanh toan: chuyen tien, thanh toan dinh ky, nhan roi chuyen tiep.
  Payments: [
    "Nạp 50 USDC vào {name} trên {chain}, chuyển 20 USDC cho 1 ví khác qua protocol để thử thanh toán; tốn ~20 đô vốn + 0.5–1 đô phí, mất 5 phút.",
    "Thiết lập 1 khoản thanh toán định kỳ 10 USDC/tuần qua {name} trong 4 tuần để có lịch sử đều; tốn ~10 đô vốn/tuần + 0.5–1 đô phí/lần, mất 5 phút thiết lập.",
    "Dùng {name} chuyển 25 USDC cho chính ví phụ của mình để kiểm tra tốc độ xác nhận thanh toán trên {chain}; tốn ~25 đô vốn + 0.5–1 đô phí, mất 10 phút.",
    "Nhận 20 USDC qua {name} từ ví khác rồi chuyển tiếp 10 USDC đi để tạo cả chiều nhận và gửi; tốn 0.5–1 đô phí, mất 10 phút.",
    "Kiểm tra lịch sử giao dịch trên {name} mỗi tuần, đảm bảo mọi khoản thanh toán đều đã xác nhận; tốn 0 đô, mất 5 phút/lần.",
  ],

  // --------------------------------------------------------------- Synthetics
  // Tai san tong hop: the chap mint tai san tong hop, giu, burn/rut, giao dich.
  Synthetics: [
    "Nạp 100 USDC làm thế chấp lên {name} trên {chain} để mint 50 USDC tài sản tổng hợp theo giá tài sản gốc; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ tài sản tổng hợp của {name} ít nhất 14 ngày, mỗi tuần kiểm tra giá có bám sát tài sản gốc không; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Mint thêm 50 USDC tài sản tổng hợp khác loại trên {name} sau 7 ngày để đa dạng; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đốt (burn) một nửa tài sản tổng hợp trên {name} sau 14 ngày để rút thế chấp, rồi mint lại sau 3 ngày; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Dùng tài sản tổng hợp của {name} để giao dịch trên DEX của {chain} với 20 USDC, kiểm tra trượt giá trước; tốn ~20 đô vốn + {gasfee} gas, mất 10 phút.",
  ],

  // ------------------------------------------------------------ Risk Curators
  // Nha quan ly rui ro (curator) quan ly vault cho vay: nap vault cua curator,
  // so sanh curator, chia von giua 2 vault, claim thuong, doi curator.
  "Risk Curators": [
    "Nạp 100 USDC vào vault của {name} trên {chain}, chọn vault do curator quản lý có lịch sử rõ ràng và phí hiệu suất dưới 10%; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Chia 100 USDC còn lại sang vault thứ hai của {name} do một curator khác quản lý để so sánh lợi nhuận 2 curator; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ lệ sử dụng vốn và lợi nhuận thực của từng vault {name}, ghi lại APY tuần; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Chuyển 50 USDC từ vault lợi nhuận thấp sang vault lợi nhuận cao hơn của {name} sau 14 ngày khi chênh lệch APY trên 2%; tốn {gasfee} gas, mất 10 phút.",
    "Rút lãi đã tích lũy khỏi vault {name} sau 14 ngày rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas, mất 5 phút.",
    "Đọc báo cáo rủi ro của curator trên {name} (nó cho vay thị trường nào, tỉ lệ thế chấp bao nhiêu) trước khi nạp thêm tiền lớn; tốn 0 đô, mất 15 phút đọc.",
    "Rút một nửa khỏi vault {name} sau 30 ngày rồi nạp lại sau 3 ngày để ghi nhận 1 chu kỳ rút/nạp; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],

  // ------------------------------------------------- Onchain Capital Allocator
  // Bo phan bo von onchain: nap vault phan bo, chon chien luoc, theo doi phan bo.
  "Onchain Capital Allocator": [
    "Nạp 100 USDC vào vault phân bổ vốn của {name} trên {chain}, chọn chiến lược có mô tả rõ ràng (ví dụ lending, basis hay LP) và thời gian khóa; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra bảng phân bổ của {name} xem vốn đang nằm ở chiến lược nào và lợi nhuận từng phần; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào {name} sau 7 ngày khi đã thấy phân bổ chạy ổn định 1 tuần; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Rút lãi đã tích lũy khỏi vault {name} sau 14 ngày rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas, mất 5 phút.",
    "Chuyển 50 USDC từ chiến lược lợi nhuận thấp sang chiến lược khác của {name} sau 14 ngày khi chênh lệch lợi nhuận rõ rệt; tốn {gasfee} gas, mất 10 phút.",
    "Rút toàn bộ khỏi 1 chiến lược của {name} sau 30 ngày, giữ lại chiến lược còn chạy để so sánh lợi nhuận; tốn {gasfee} gas, mất 10 phút.",
  ],

  // ------------------------------------------------------------ Basis Trading
  // Giao dich basis (mua spot + short perp): nap vault basis, theo doi funding.
  "Basis Trading": [
    "Nạp 100 USDC vào vault basis của {name} trên {chain}, đọc kỹ chiến lược basis (mua spot + short perp) và mức funding kỳ vọng; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ tiền trong vault {name} ít nhất 21 ngày để đi qua đủ chu kỳ funding (thường tính theo 8 giờ); tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
    "Mỗi tuần kiểm tra funding rate thực nhận trên {name}, cân nhắc rút một nửa khi funding âm 2 tuần liên tiếp; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào vault basis thứ hai của {name} (cặp tài sản khác) sau 7 ngày để đa dạng basis; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim lợi nhuận basis trên {name} mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "Rút 50 USDC khỏi vault {name} sau 30 ngày rồi nạp lại sau 3 ngày để ghi nhận 1 chu kỳ rút/nạp; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],

  // --------------------------------------------------------------------- Chain
  // Chuoi L1/L2: bridge sang chain, dung app goc, LP tren DEX goc, bridge ve.
  Chain: [
    "Bridge 50 USDC từ chain khác sang {chain} qua cầu nối chính thức của chain, giữ lại {reserve} để trả phí; tốn ~50 đô vốn + 1–3 đô phí bridge, mất 10–20 phút.",
    "Dùng 25 USDC trên {chain} để thử 1 app gốc của chain qua {name} (ví dụ swap trên DEX gốc hoặc supply lên lending gốc); tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Thử 1 app thứ hai trên {chain} qua {name} (ví dụ lending gốc hoặc bridge gốc) với 25 USDC để có 2 app trong lịch sử; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Cung cấp 25 USDC thanh khoản vào pool chính trên DEX gốc của {chain} qua {name}, giữ 14 ngày rồi kiểm tra phí thu được; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần làm 1 giao dịch nhỏ 10–20 USDC trên {chain} qua {name} (đổi app hoặc đổi cặp), làm 4 tuần để hoạt động đều theo thời gian; tốn ~15 đô vốn luân chuyển/tuần + {gasfee} gas/lần, mất 10 phút/lần.",
    "Rút một nửa tài sản khỏi {chain} về chain ban đầu qua cầu nối sau 30 ngày rồi bridge lại sau 3 ngày để ghi nhận chu kỳ đi/về; tốn ~25 đô vốn luân chuyển + 1–3 đô phí, mất 15 phút.",
  ],

  // -------------------------------------------------------------------- CeDeFi
  // CeFi + DeFi: nap tien huong loi suat CeFi tren onchain, doi san pham.
  CeDeFi: [
    "Nạp 100 USDC vào {name} trên {chain} để hưởng lợi suất kiểu CeFi trên onchain, đọc kỹ đơn vị lưu ký và tài sản đảm bảo trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ tiền trong {name} ít nhất 30 ngày để nhận đủ 1 chu kỳ trả lãi (thường trả theo tháng); tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
    "Nạp thêm 50 USDC vào sản phẩm thứ hai của {name} (ví dụ kỳ hạn khác) sau 14 ngày để đa dạng kỳ hạn; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Rút 50 USDC khỏi {name} sau 30 ngày khi hết 1 kỳ hạn rồi nạp lại sau 3 ngày để ghi nhận 1 chu kỳ rút/nạp; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Claim lãi CeDeFi trên {name} mỗi tháng rồi nạp lại vào cùng sản phẩm để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],

  // ----------------------------------------------------------------- Anchor BTC
  // BTC neo gia: nap BTC, mint san pham BTC neo, dung trong DeFi, doi lai.
  "Anchor BTC": [
    "Nạp 0.005 BTC (khoảng 300 đô) vào {name} trên {chain} để mint token BTC neo giá, giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mang token BTC neo của {name} đi supply vào lending trên {chain} để vừa giữ giá BTC vừa hưởng lãi, giữ ít nhất 14 ngày; tốn {gasfee} gas, mất 10 phút.",
    "Cung cấp 100 đô token BTC neo của {name} + 100 đô BTC vào pool trên DEX của {chain}, giữ 14 ngày rồi kiểm tra phí; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ giá token BTC neo của {name} so với BTC thật và cân nhắc đổi về BTC khi tỉ giá lệch quá 0.5%; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Đổi một nửa token BTC neo về BTC trên {name} sau 30 ngày rồi mint lại sau 3 ngày để ghi nhận 1 chu kỳ đổi/mint; tốn ~150 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],

  // --------------------------------------------------------- Leveraged Farming
  // Farm don bay: nap the chap, mo vi the farm don bay, giu health factor.
  "Leveraged Farming": [
    "Nạp 100 USDC làm thế chấp lên {name} trên {chain}, mở 1 vị thế farm đòn bẩy 2x trị giá 100 USDC (50 USDC vốn + 50 USDC vay), đặt ngưỡng an toàn rõ ràng; tốn ~100 đô vốn + {gasfee} gas, mất 15 phút.",
    "Mỗi 3 ngày kiểm tra health factor của vị thế farm trên {name}, trả nợ hoặc nạp thêm thế chấp ngay khi health factor xuống dưới 1.5; tốn 0 đô khi chỉ kiểm tra, mất 2 phút/lần.",
    "Claim phần thưởng farm trên {name} mỗi tuần rồi bán một nửa, nạp lại một nửa vào cùng vị thế để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "Giảm đòn bẩy xuống 1.5x trên {name} sau 14 ngày bằng cách trả 25 USDC nợ vay, giữ vị thế an toàn hơn; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đóng vị thế farm đòn bẩy trên {name} sau 30 ngày: trả hết nợ vay, rút toàn bộ thế chấp về ví; tốn {gasfee} gas, mất 10 phút.",
    "Mở lại 1 vị thế farm nhỏ hơn (50 USDC, đòn bẩy 2x) trên {name} sau 3 ngày để ghi nhận chu kỳ đóng/mở; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
  ],

  // ------------------------------------------------------ Dual-Token Stablecoin
  // Stablecoin 2 token: mint stable, stake token tiet kiem, doi qua lai 2 token.
  "Dual-Token Stablecoin": [
    "Nạp 100 USDC vào {name} trên {chain} để mint 100 stablecoin của protocol, giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Stake 50 stablecoin vừa mint từ {name} vào token tiết kiệm của protocol để hưởng lãi suất tiết kiệm, giữ 50 còn lại trong ví; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
    "Đổi 25 stablecoin sang token tiết kiệm của {name} rồi đổi ngược lại sau 7 ngày để ghi nhận cả 2 chiều đổi; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ giá stablecoin của {name} so với 1 đô và lãi suất tiết kiệm, đổi sang USDC khi stable lệch quá 0.5%; tốn 0 đô khi chỉ kiểm tra, mất 2 phút/lần.",
    "Rút toàn bộ khỏi {name} sau 30 ngày: unstake token tiết kiệm, đổi hết stablecoin về USDC; tốn {gasfee} gas, mất 10 phút.",
  ],

  // ----------------------------------------------------------- Decentralized BTC
  // BTC phi tap trung: bridge BTC sang dang phi tap trung, dung trong DeFi, doi ve.
  "Decentralized BTC": [
    "Bridge 0.005 BTC (khoảng 300 đô) sang dạng BTC phi tập trung của {name} trên {chain}, giữ lại {reserve} để trả phí; tốn ~300 đô vốn + 1–3 đô phí bridge, mất 15–30 phút.",
    "Mang BTC phi tập trung của {name} đi supply vào lending trên {chain} để hưởng lãi mà vẫn giữ giá BTC, giữ ít nhất 14 ngày; tốn {gasfee} gas, mất 10 phút.",
    "Cung cấp 100 đô BTC phi tập trung của {name} + 100 đô BTC vào pool trên DEX của {chain}, giữ 14 ngày; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ giá BTC phi tập trung của {name} so với BTC thật và cân nhắc đổi về khi tỉ giá lệch quá 0.5%; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Đổi một nửa BTC phi tập trung về BTC gốc qua {name} sau 30 ngày rồi bridge lại sau 3 ngày để ghi nhận chu kỳ đi/về; tốn ~150 đô vốn luân chuyển + 1–3 đô phí, mất 15 phút.",
  ],

  // ---------------------------------------------------------- Collateral Markets
  // Thi truong the chap restaking: nap the chap, chon mang luoi, nhan thuong.
  "Collateral Markets": [
    "Nạp {gas} trị giá khoảng 150 đô làm tài sản thế chấp lên {name} trên {chain}, giữ lại {reserve} để trả phí; tốn ~150 đô vốn + {gasfee} gas, mất 10 phút.",
    "Chọn 2–3 mạng lưới (network) trên {name} để ủy quyền thế chấp cho cả 3 thay vì chỉ 1, đọc kỹ điều kiện slashing của từng mạng; tốn {gasfee} gas, mất 15 phút.",
    "Giữ vị thế thế chấp trên {name} ít nhất 30 ngày, mỗi tuần kiểm tra phần thưởng từng mạng đã tích lũy; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm {gas} trị giá khoảng 60 đô thế chấp trên {name} sau 14 ngày để tăng tổng lượng thế chấp theo từng đợt; tốn ~60 đô vốn + {gasfee} gas, mất 5 phút.",
    "Rút {gas} trị giá khoảng 30 đô khỏi thế chấp trên {name} sau 21 ngày rồi nạp lại sau 3 ngày để ghi nhận chu kỳ rút/nạp; tốn ~30 đô vốn luân chuyển + {gasfee} gas, mất 10 phút, chờ rút 1–7 ngày.",
    "Claim phần thưởng restaking trên {name} mỗi 2 tuần rồi nạp lại vào thế chấp để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],

  // ---------------------------------------------------------- Stablecoin Wrapper
  // Goi stablecoin: wrap stable, dung ban wrap trong DeFi, unwrap/wrap lai.
  "Stablecoin Wrapper": [
    "Nạp 100 USDC vào {name} trên {chain} để wrap thành 100 stablecoin đã gói của protocol, giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mang 50 stablecoin đã gói của {name} đi supply vào lending trên {chain} để hưởng lãi, giữ 50 còn lại trong ví; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
    "Cung cấp 50 USDC stablecoin đã gói của {name} + 50 USDC vào pool trên DEX của {chain}, giữ 14 ngày; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Unwrap 50 stablecoin đã gói về USDC trên {name} sau 14 ngày rồi wrap lại sau 3 ngày để ghi nhận chu kỳ unwrap/wrap; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ giá stablecoin đã gói của {name} so với 1 đô và đổi sang USDC khi tỉ giá lệch quá 0.5%; tốn 0 đô khi chỉ kiểm tra, mất 2 phút/lần.",
  ],

  // ------------------------------------------------------- Governance Incentives
  // Khuyen khich quan tri: mua token quan tri, bau, nhan bribe, bau hang tuan.
  "Governance Incentives": [
    "Mua 50 USDC token quản trị của {name} trên DEX của {chain} để chuẩn bị bỏ phiếu quản trị, giữ lại {reserve} để trả phí; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Bỏ phiếu quản trị 1 lần trên {name} cho đề xuất đang mở, chọn đề xuất có phần thưởng khuyến khích hiển thị; tốn {gasfee} gas, mất 5 phút.",
    "Mỗi tuần bỏ phiếu 1 lần trên {name} cho đề xuất mới (mỗi epoch 7 ngày vote 1 lần) để có lịch sử vote đều 4 tuần; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "Claim phần thưởng khuyến khích (bribe) trên {name} mỗi 2 tuần rồi nạp lại vào vị thế khóa; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "Đổi phiếu bầu sang đề xuất khác của {name} sau 14 ngày để thử 2 hướng khuyến khích khác nhau; tốn {gasfee} gas, mất 5 phút.",
  ],

  // ---------------------------------------------------------- Crypto Card Issuer
  // Phat hanh the crypto: dang ky the, nap tien, chi tieu, nhan hoan tien.
  "Crypto Card Issuer": [
    "Đăng ký thẻ crypto của {name} trên {chain}, nạp 50 USDC vào thẻ để kích hoạt, giữ lại {reserve} để trả phí; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Dùng thẻ {name} chi tiêu 20 USDC cho 1 giao dịch nhỏ (ví dụ mua hàng online) để ghi nhận giao dịch thẻ đầu tiên; tốn ~20 đô vốn + 0 đô phí thẻ, mất 5 phút.",
    "Nạp thêm 30 USDC vào thẻ {name} sau 7 ngày rồi chi tiêu 10 USDC/tuần trong 4 tuần để có lịch sử chi tiêu đều; tốn ~10 đô vốn/tuần, mất 5 phút/lần.",
    "Kiểm tra hoàn tiền (cashback) trên {name} mỗi tuần, rút hoàn tiền về ví rồi nạp lại vào thẻ khi có hoàn tiền; tốn 0 đô, mất 5 phút/lần.",
    "Đổi hạn mức hoặc nâng cấp thẻ {name} sau 30 ngày khi đủ điều kiện chi tiêu, ghi lại lịch sử thẻ đầy đủ; tốn 0–5 đô phí nâng cấp, mất 10 phút.",
  ],

  // ------------------------------------------------------ Uncollateralized Lending
  // Cho vay khong the chap: xac minh tin dung, vay nho, tra dung han, xay lich su.
  "Uncollateralized Lending": [
    "Hoàn tất xác minh tín dụng trên {name} ở {chain} (kết nối ví, xác minh danh tính theo yêu cầu), giữ lại {reserve} để trả phí; tốn 0–2 đô phí xác minh, mất 15 phút.",
    "Vay 50 USDC không thế chấp trên {name} với hạn mức nhỏ nhất được duyệt, đọc kỹ lãi suất và kỳ hạn trước khi vay; tốn {gasfee} gas, mất 10 phút.",
    "Trả đúng hạn 25 USDC nợ vay trên {name} sau 7 ngày để xây lịch sử trả nợ tốt, giữ lại 25 USDC còn nợ; tốn ~25 đô vốn + {gasfee} gas, mất 5 phút.",
    "Trả hết 25 USDC còn lại trên {name} sau 14 ngày, sau đó vay lại 50 USDC để ghi nhận chu kỳ vay/trả thứ hai; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra điểm tín dụng và hạn mức trên {name}, vay thêm 1 khoản nhỏ 20 USDC khi hạn mức tăng; tốn ~20 đô vốn + {gasfee} gas, mất 5 phút/lần.",
  ],

  // ---------------------------------------------------- Interest Rate Derivatives
  // Phai sinh lai suat: mua/ban vi the lai suat, giu den dao han, phong ngua.
  "Interest Rate Derivatives": [
    "Nạp 50 USDC vào {name} trên {chain}, mua 1 vị thế lãi suất (ví dụ lãi cố định) trị giá 50 USDC kỳ hạn 30 ngày, đọc kỹ lãi suất và ngày đáo hạn; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ vị thế lãi suất trên {name} ít nhất 14 ngày, mỗi tuần kiểm tra lãi suất thị trường so với lãi đã khóa; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Mở thêm 1 vị thế lãi suất ngược chiều 25 USDC trên {name} sau 7 ngày để phòng ngừa biến động lãi suất; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đóng sớm 1 vị thế trên {name} sau 21 ngày khi lãi suất thị trường đã lệch quá 1% so với lúc mở, chốt chênh lệch; tốn {gasfee} gas, mất 5 phút.",
    "Giữ vị thế còn lại trên {name} đến đáo hạn 30 ngày rồi nhận lãi và gốc về ví, ghi lại lãi thực nhận; tốn {gasfee} gas, mất 5 phút.",
  ],

  // --------------------------------------------- Cac category moi (snapshot 14/11)

  // --------------------------------------------------------- Canonical Bridge
  // Cau noi chinh thuc cua chain: bridge 2 chieu qua cau goc, cho finality.
  "Canonical Bridge": [
    "Chuẩn bị 50 USDC trên {chain}, mở cầu nối chính thức {name} và bridge 25 USDC sang chain đích; tốn ~25 đô vốn + 1–3 đô phí bridge, mất 10–30 phút chờ xác nhận.",
    "Bridge ngược 12 USDC về {chain} qua {name} sau 2–3 ngày để tạo giao dịch 2 chiều, kiểm tra thời gian chờ rút tiền của cầu chính thức; tốn ~12 đô vốn luân chuyển + 1–3 đô phí, mất 10–30 phút.",
    "Bridge 25 USDC còn lại sang chain đích qua {name} lần thứ hai để ghi nhận 2 lần bridge cùng tuyến; tốn ~25 đô vốn + 1–3 đô phí, mất 10–30 phút.",
    "Mỗi tuần bridge 10–20 USDC qua {name} một lần, làm 4 tuần liên tiếp để volume đều theo thời gian; tốn ~20 đô vốn luân chuyển/tuần + 1–3 đô phí/lần, mất 15 phút/lần.",
    "Lưu lại hash của từng lần bridge trên {name}, kiểm tra số tiền nhận đủ ở chain đích trước khi làm lần tiếp theo; tốn 0 đô, mất 5 phút/lần kiểm tra.",
  ],

  // ------------------------------------------------------------- CDP Manager
  // Quan ly vault CDP: mo vault, bat tu dong bao ve, boost/repay, dong vault.
  "CDP Manager": [
    "Mở ví quản lý của {name} trên {chain}, nạp {gas} trị giá khoảng 300 đô làm thế chấp rồi mở 1 vault CDP và mint 100 stablecoin (tỉ lệ thế chấp 300%); tốn ~300 đô vốn + {gasfee} gas, mất 15 phút.",
    "Bật tính năng tự động bảo vệ vault trên {name} (tự động trả nợ khi tỉ lệ thế chấp xuống thấp) để tránh thanh lý; tốn {gasfee} gas, mất 10 phút.",
    "Dùng tính năng tăng thế chấp (boost) của {name} để nạp thêm {gas} trị giá 50 đô vào vault sau 7 ngày mà không cần đóng vault; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Trả 50 stablecoin trên {name} sau 14 ngày bằng tính năng trả nợ nhanh (repay) để đưa tỉ lệ thế chấp lên trên 250%; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mỗi tuần kiểm tra tỉ lệ thế chấp và trạng thái tự động bảo vệ trên {name}, điều chỉnh ngưỡng tự động khi thị trường biến động mạnh; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Đóng vault CDP qua {name} sau 30 ngày: trả hết nợ, rút toàn bộ {gas} thế chấp về ví; tốn {gasfee} gas, mất 10 phút.",
  ],

  // ---------------------------------------------------------- OTC Marketplace
  // San OTC tai san token hoa: dat lenh mua/ban, thanh toan ky quy, doi chieu.
  "OTC Marketplace": [
    "Nạp 100 USDC vào {name} trên {chain}, đặt 1 lệnh mua tài sản token hóa trên sàn OTC trị giá 50 USDC, đọc kỹ điều kiện thanh toán ký quỹ của lệnh; tốn ~50 đô vốn + {gasfee} gas, mất 15 phút.",
    "Hoàn tất thanh toán ký quỹ cho lệnh đã đặt trên {name} và nhận tài sản về ví, kiểm tra số lượng nhận đủ trước khi xác nhận; tốn {gasfee} gas, mất 10 phút.",
    "Đặt 1 lệnh bán tài sản đã mua trên {name} sau 14 ngày để ghi nhận cả 2 chiều mua/bán trên sàn OTC; tốn {gasfee} gas, mất 10 phút.",
    "Tham gia 1 lệnh OTC thứ hai trên {name} với loại tài sản khác (ví dụ khoản vay token hóa thay vì cổ phần) trị giá 25 USDC; tốn ~25 đô vốn + {gasfee} gas, mất 15 phút.",
    "Ghi lại toàn bộ hash giao dịch, giá khớp lệnh và ngày giao dịch trên {name} vào file riêng để đối chiếu; tốn 0 đô, mất 5 phút mỗi tuần.",
  ],

  // ----------------------------------------------------- Collateral Management
  // Quan ly the chap restaking: nap the chap, phan bo mang luoi, claim thuong.
  "Collateral Management": [
    "Nạp {gas} trị giá khoảng 150 đô làm tài sản thế chấp lên {name} trên {chain}, giữ lại {reserve} để trả phí; tốn ~150 đô vốn + {gasfee} gas, mất 10 phút.",
    "Chọn 2–3 mạng lưới trên {name} để phân bổ thế chấp cho cả 3 thay vì chỉ 1, đọc kỹ điều kiện slashing của từng mạng; tốn {gasfee} gas, mất 15 phút.",
    "Giữ vị thế thế chấp trên {name} ít nhất 30 ngày, mỗi tuần kiểm tra phần thưởng từng mạng đã tích lũy; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Chuyển 50 đô thế chấp từ mạng lợi nhuận thấp sang mạng lợi nhuận cao hơn trên {name} sau 14 ngày khi chênh lệch phần thưởng rõ rệt; tốn {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng trên {name} mỗi 2 tuần rồi nạp lại vào thế chấp để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "Rút một nửa thế chấp khỏi {name} sau 30 ngày rồi nạp lại sau 3 ngày để ghi nhận 1 chu kỳ rút/nạp; tốn ~75 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],

  // ---------------------------------------------------------------------- CEX
  // San tap trung: nap tien, mua/ban spot, limit order, rut ve onchain.
  CEX: [
    "Nạp 100 USDC vào tài khoản {name}, mua 50 USDC token {gas} (token gốc của {chain}) bằng lệnh thị trường; tốn ~50 đô vốn + 0.1–0.5 đô phí giao dịch, mất 5 phút.",
    "Đặt 1 lệnh limit mua {gas} trị giá 25 USDC trên {name} khi giá giảm 3%, để lệnh chạy 3–7 ngày; tốn ~25 đô vốn, mất 5 phút đặt lệnh.",
    "Bán 25 USDC token đã mua trên {name} sau 7 ngày rồi mua lại sau 2 ngày để ghi nhận 1 chu kỳ mua/bán; tốn ~25 đô vốn luân chuyển + 0.1–0.5 đô phí/lần, mất 5 phút/lần.",
    "Mỗi tuần giao dịch 1 cặp token khác nhau trên {name} với 20–30 USDC, làm 4 tuần để volume đều theo thời gian; tốn ~25 đô vốn luân chuyển/tuần + 0.1–0.5 đô phí/lần, mất 10 phút/lần.",
    "Rút 50 USDC từ {name} về ví onchain trên {chain} sau 14 ngày để ghi nhận 1 lần rút tiền, kiểm tra số tiền nhận đủ; tốn 0.5–2 đô phí rút, mất 10 phút.",
  ],

  // ---------------------------------------------------------- NFT Marketplace
  // San NFT: mua NFT gia san, niem yet ban, dat offer, theo doi gia san.
  "NFT Marketplace": [
    "Nạp 100 USDC vào ví trên {chain}, mua 1 NFT giá sàn khoảng 50 USDC trên {name}; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Niêm yết NFT vừa mua trên {name} với giá cao hơn giá mua 20% trong 7 ngày, hạ giá 5% sau 3 ngày chưa bán được; tốn {gasfee} gas, mất 5 phút.",
    "Đặt 1 lệnh mua (offer) 25 USDC cho 1 NFT khác trên {name} với giá thấp hơn giá sàn 10%, để offer chạy 7 ngày; tốn 0 đô khi chỉ đặt offer, mất 5 phút.",
    "Mua 1 NFT thứ hai trị giá 25 USDC trên {name} sau 14 ngày để có 2 NFT trong lịch sử, chọn bộ sưu tập khác với NFT đầu; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Theo dõi giá sàn của 2 bộ sưu tập đã giao dịch trên {name} mỗi tuần, ghi lại biến động giá để đối chiếu; tốn 0 đô, mất 5 phút/lần.",
  ],

  // ------------------------------------------------------------ Decentralized AI
  // AI phi tap trung: gui yeu cau suy luan, tra theo luong tinh toan, so sanh mo hinh.
  "Decentralized AI": [
    "Nạp 50 USDC vào {name} trên {chain}, gửi 1 yêu cầu suy luận AI (ví dụ tạo văn bản hoặc phân tích dữ liệu) trị giá 5 USDC; tốn ~5 đô vốn + {gasfee} gas, mất 10 phút.",
    "Gửi thêm 2 yêu cầu suy luận khác nhau trên {name} trong cùng tuần (mỗi yêu cầu 5 USDC) để thử nhiều mô hình của mạng; tốn ~10 đô vốn + {gasfee} gas, mất 15 phút.",
    "Mỗi tuần gửi 1 yêu cầu suy luận mới trên {name} với 5 USDC, làm 4 tuần để có lịch sử sử dụng đều; tốn ~5 đô vốn/tuần + {gasfee} gas/lần, mất 10 phút/lần.",
    "So sánh chất lượng và thời gian trả kết quả của 2 mô hình trên {name} sau 14 ngày, ghi lại mô hình tốt hơn để dùng tiếp; tốn 0 đô, mất 10 phút so sánh.",
    "Nạp thêm 25 USDC tín dụng vào {name} sau 21 ngày để tiếp tục dùng dịch vụ, kiểm tra số dư tín dụng còn lại trước khi nạp; tốn ~25 đô vốn + {gasfee} gas, mất 5 phút.",
  ],

  // -------------------------------------------------------------- Token Locker
  // Khoa token: khoa token/LP, dat lich mo khoa, nhan lai roi khoa tiep.
  "Token Locker": [
    "Nạp 50 USDC vào {name} trên {chain}, khóa 50 USDC token (hoặc LP token) với thời gian khóa 30 ngày, ghi lại ngày mở khóa; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Tạo thêm 1 khóa token thứ hai trên {name} trị giá 25 USDC với thời gian khóa 60 ngày để có 2 lịch khóa khác nhau; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra lịch mở khóa và trạng thái khóa trên {name}, đảm bảo không có khóa nào sắp hết hạn mà chưa chuẩn bị; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nhận lại token sau khi khóa đầu tiên hết hạn trên {name} (30 ngày) rồi khóa lại 25 USDC trong 30 ngày mới để ghi nhận chu kỳ khóa/mở; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Đọc kỹ điều kiện khóa và phí mở khóa sớm của {name} trước khi khóa số tiền lớn; tốn 0 đô, mất 10 phút đọc.",
  ],

  // --------------------------------------------------------------- Algo-Stables
  // Stablecoin thuat toan: mint, giu kiem tra peg, doi/mint lai, stake.
  "Algo-Stables": [
    "Nạp 100 USDC vào {name} trên {chain} để mint 100 stablecoin thuật toán của protocol, giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Giữ 50 stablecoin thuật toán của {name} trong ví 14 ngày, mỗi tuần kiểm tra tỉ giá so với 1 đô và cơ chế giữ peg; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
    "Đổi 50 stablecoin thuật toán của {name} sang USDC trên DEX rồi mint lại 50 stablecoin sau 7 ngày để ghi nhận chu kỳ mint/đổi; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Stake 50 stablecoin thuật toán của {name} vào vault của protocol để hưởng lãi suất, giữ 30 ngày; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đọc kỹ cơ chế giữ peg và rủi ro mất peg của {name} trước khi nạp tiền lớn, ghi lại mức dự trữ đảm bảo; tốn 0 đô, mất 15 phút đọc.",
  ],

  // -------------------------------------------------------------- Restaked BTC
  // BTC restake: nap BTC nhan LRT, dung LRT di lending, doi/mint lai.
  "Restaked BTC": [
    "Nạp 0.005 BTC (khoảng 300 đô) vào {name} trên {chain} để nhận token BTC restake (LRT), giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mang token BTC restake của {name} đi supply vào lending trên {chain} để hưởng thêm lãi ngoài phần thưởng restake, giữ ít nhất 14 ngày; tốn {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra tỉ giá token BTC restake của {name} so với BTC thật và phần thưởng restake đã tích lũy; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Nạp thêm 0.002 BTC (khoảng 120 đô) để mint thêm token BTC restake trên {name} sau 14 ngày; tốn ~120 đô vốn + {gasfee} gas, mất 5 phút.",
    "Đổi một nửa token BTC restake sang BTC trên DEX rồi mint lại trên {name} sau 21 ngày để ghi nhận chu kỳ đổi/mint; tốn ~150 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],

  // ----------------------------------------------------------------- AI Agents
  // Agent AI: nap tin dung, giao nhiem vu cho agent, danh gia, nap them.
  "AI Agents": [
    "Nạp 50 USDC tín dụng vào {name} trên {chain}, giao cho 1 agent AI thực hiện 1 nhiệm vụ nhỏ (ví dụ phân tích dữ liệu) trị giá 5 USDC; tốn ~5 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giao thêm 1 nhiệm vụ khác cho agent khác trên {name} trong cùng tuần (5 USDC) để thử 2 agent khác nhau; tốn ~5 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần giao 1 nhiệm vụ mới cho agent trên {name} với 5 USDC, làm 4 tuần để có lịch sử sử dụng đều; tốn ~5 đô vốn/tuần + {gasfee} gas/lần, mất 10 phút/lần.",
    "Đánh giá kết quả nhiệm vụ của agent trên {name} sau mỗi lần giao, ghi lại agent làm tốt nhất để dùng tiếp; tốn 0 đô, mất 5 phút/lần.",
    "Nạp thêm 25 USDC tín dụng vào {name} sau 21 ngày để tiếp tục dùng agent, kiểm tra số dư tín dụng còn lại trước khi nạp; tốn ~25 đô vốn + {gasfee} gas, mất 5 phút.",
  ],

  // --------------------------------------------------------------------- Privacy
  // Rieng tu onchain: nap pool rieng tu, rut ve dia chi moi, kiem tra tap an danh.
  Privacy: [
    "Nạp 50 USDC vào pool riêng tư của {name} trên {chain}, chờ đủ số người cùng nạp để tăng tập ẩn danh rồi rút về 1 địa chỉ mới; tốn ~50 đô vốn + {gasfee} gas, mất 15 phút.",
    "Gửi 25 USDC qua {name} tới 1 địa chỉ ví mới do mình kiểm soát, dùng địa chỉ chưa từng liên hệ với ví cũ; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Lặp lại 1 lần nạp/rút riêng tư 25 USDC qua {name} sau 7 ngày để tăng lịch sử sử dụng pool; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 15 phút.",
    "Kiểm tra kích thước tập ẩn danh của pool {name} trước mỗi lần nạp, chỉ nạp khi pool có đủ người tham gia; tốn 0 đô, mất 5 phút/lần.",
    "Ghi lại toàn bộ hash giao dịch riêng tư trên {name} và địa chỉ ví đã dùng vào file riêng, tách biệt với ví chính; tốn 0 đô, mất 5 phút mỗi tuần.",
  ],

  // -------------------------------------------------------------- Options Vault
  // Vault quyen chon: nap vault ban quyen chon, giu qua chu ky dao han, rut/nap lai.
  "Options Vault": [
    "Nạp 100 USDC vào vault quyền chọn của {name} trên {chain}, chọn vault có chiến lược bán quyền chọn và phí hiệu suất hiển thị rõ; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ tiền trong vault quyền chọn {name} ít nhất 21 ngày để đi qua đủ 1 chu kỳ đáo hạn quyền chọn, mỗi tuần kiểm tra phí quyền chọn đã thu; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
    "Nạp thêm 50 USDC vào vault quyền chọn thứ hai của {name} (kỳ hạn khác) sau 7 ngày để đa dạng kỳ hạn; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Rút 50 USDC khỏi vault {name} sau 30 ngày rồi nạp lại sau 3 ngày để ghi nhận 1 chu kỳ rút/nạp; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Đọc kỹ chiến lược bán quyền chọn và rủi ro biến động giá của vault {name} trước khi nạp tiền lớn; tốn 0 đô, mất 15 phút đọc.",
  ],

  // ----------------------------------------------------------- Reserve Currency
  // Tien te du tru: mua token du tru, stake, kiem tra backing, mua/ban xoay vong.
  "Reserve Currency": [
    "Nạp 100 USDC vào {name} trên {chain} để mua token dự trữ của protocol (ví dụ mua trực tiếp hoặc qua bond), giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Stake token dự trữ vừa mua của {name} để nhận phần thưởng staking, giữ ít nhất 30 ngày; tốn {gasfee} gas, mất 5 phút.",
    "Mỗi tuần kiểm tra tỉ lệ dự trữ đảm bảo (backing) của token {name} so với giá thị trường, ghi lại chênh lệch; tốn 0 đô, mất 5 phút/lần.",
    "Mua thêm 50 USDC token dự trữ của {name} sau 14 ngày khi giá thấp hơn giá trị đảm bảo để tăng vị thế theo từng đợt; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Bán một nửa token dự trữ của {name} sau 30 ngày rồi mua lại sau 3 ngày để ghi nhận 1 chu kỳ mua/bán; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],

  // ------------------------------------------------------------------------ DOR
  // Lai suat co dinh phi tap trung (Decentralized Offered Rates): nap vault
  // thu nhap co dinh, khoa lai suat DOR, theo doi lai suat, rut/nap lai.
  DOR: [
    "Nạp 100 USDC vào vault thu nhập cố định của {name} trên {chain} (ví dụ vault tETH), chọn kỳ hạn có lãi suất DOR hiển thị rõ; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ tiền trong vault {name} ít nhất 30 ngày để nhận đủ 1 chu kỳ trả lãi theo lãi suất DOR đã khóa; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
    "Mỗi tuần kiểm tra lãi suất DOR hiện tại trên {name} so với lãi suất đã khóa, ghi lại chênh lệch; tốn 0 đô, mất 5 phút/lần.",
    "Nạp thêm 50 USDC vào vault kỳ hạn khác của {name} sau 14 ngày để đa dạng kỳ hạn lãi suất; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Rút 50 USDC khỏi vault {name} khi hết kỳ hạn rồi nạp lại vào kỳ hạn mới để ghi nhận 1 chu kỳ rút/nạp; tốn ~50 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],
};

/**
 * Mau du phong cho category DefiLlama chua co trong FARM_TEMPLATES.
 * main.ts dung cai nay khi snapshot co category la (vd: category moi, hiem).
 * Van cu the: thu 1 giao dich nho, giu vi the, lap lai theo tuan, kiem tra dinh ky.
 */
export const DEFAULT_TEMPLATE: FarmTemplate = [
  "Mở {name} trên {chain}, nạp 20 USDC thử 1 giao dịch nhỏ nhất mà protocol hỗ trợ (swap/supply/mint tùy loại); tốn ~20 đô vốn + {gasfee} gas, mất 10 phút.",
  "Giữ vị thế trên {name} ít nhất 14 ngày, mỗi tuần kiểm tra số dư và phần thưởng đã tích lũy; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
  "Nạp thêm 30 USDC vào {name} sau 7 ngày để tăng vị thế theo từng đợt thay vì nạp 1 lần; tốn ~30 đô vốn + {gasfee} gas, mất 5 phút.",
  "Thử thêm 1 tính năng khác của {name} (ví dụ thị trường/cặp/vault thứ hai) với 20 USDC sau 14 ngày; tốn ~20 đô vốn + {gasfee} gas, mất 10 phút.",
  "Rút một nửa khỏi {name} sau 21 ngày rồi nạp lại sau 2 ngày để ghi nhận 1 chu kỳ rút/nạp; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  "Ghi lại toàn bộ hash giao dịch, số tiền và ngày làm trên {name} vào file riêng để đối chiếu khi snapshot/airdrop; tốn 0 đô, mất 5 phút mỗi tuần.",
];

/**
 * Buoc dac thu theo tung protocol (2-3 buoc/slug). renderFarmSteps dat cac
 * buoc nay len truoc mau theo category, de ke hoach cua hang top khong con
 * giong het nhau chi khac {name}/{chain}. Chi viet buoc chac chan lam duoc
 * tren san pham that cua protocol do; buoc khong chac thi dung buoc dung
 * voi category+chain cua no.
 */
export const PROTOCOL_STEPS: Record<string, FarmTemplate> = {
  // Galaxy Curation — curator vault Morpho (Galaxy).
  "galaxy-curation": [
    "Nạp 100 USDC vào vault do Galaxy Curation làm curator trên Morpho ở Arc, kiểm tra phí hiệu suất và danh sách thị trường vay của vault; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng MORPHO từ vault Galaxy Curation mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // Armitage by Wintermute — curator vault Morpho cua Wintermute.
  "armitage-by-wintermute": [
    "Nạp 100 USDC vào vault do Armitage (Wintermute) làm curator trên Morpho ở Ethereum, kiểm tra phí hiệu suất và thị trường vay của vault trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng MORPHO từ vault Armitage mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // Noble — appchain Cosmos phat hanh USDC goc, chuyen USDC xuyen chain qua IBC.
  noble: [
    "Nạp 50 USDC vào ví trên Noble, dùng Noble để chuyển 25 USDC sang 1 chain Cosmos khác qua IBC (Noble là nơi phát hành USDC gốc cho hệ Cosmos); tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ 25 USDC gốc trên Noble rồi chuyển tiếp sang 1 app DeFi Cosmos khác qua IBC để ghi nhận thêm 1 tuyến chuyển USDC; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
  ],
  // Steakhouse Financial — curator vault Morpho tren Base.
  "steakhouse-financial": [
    "Nạp 100 USDC vào vault Steakhouse trên Morpho ở Base (vault USDC do Steakhouse làm curator), kiểm tra phí hiệu suất và APY hiển thị trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng MORPHO tích lũy từ vault Steakhouse trên Base mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
    "So sánh APY của 2 vault Steakhouse trên Base sau 14 ngày, chuyển 50 USDC sang vault cao hơn khi chênh lệch APY trên 1%; tốn {gasfee} gas, mất 10 phút.",
  ],
  // Gauntlet — risk manager/curator, vault Morpho + dashboard rui ro.
  gauntlet: [
    "Nạp 100 USDC vào vault do Gauntlet làm curator trên Morpho ở Base, đọc báo cáo rủi ro Gauntlet công bố cho vault đó trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 15 phút.",
    "Theo dõi dashboard rủi ro của Gauntlet cho vault đang gửi mỗi tuần, kiểm tra tỉ lệ sử dụng vốn và sức khỏe thị trường vay; tốn 0 đô, mất 5 phút/lần.",
    "Claim phần thưởng MORPHO từ vault Gauntlet mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // Veda — ha tang vault (BoringVault) cho cac vault doi tac.
  veda: [
    "Nạp 100 USDC vào vault chạy trên hạ tầng Veda (vault đối tác dùng Veda BoringVault) trên Ink, kiểm tra chiến lược phân bổ của vault trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Theo dõi trang tổng quan Veda của vault đang gửi mỗi tuần để xem vốn đang phân bổ vào những thị trường nào; tốn 0 đô, mất 5 phút/lần.",
    "Chuyển 50 USDC từ vault Veda này sang vault Veda khác có chiến lược khác sau 14 ngày để thử 2 chiến lược; tốn {gasfee} gas, mất 10 phút.",
  ],
  // Upshift — vault phan bo von onchain (August).
  upshift: [
    "Nạp 100 USDC vào vault Upshift trên Ethereum, chọn chiến lược có lịch sử lợi nhuận hiển thị rõ ràng; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "So sánh lợi nhuận 2 chiến lược Upshift sau 14 ngày, chuyển 50 USDC sang chiến lược tốt hơn khi chênh lệch APY trên 2%; tốn {gasfee} gas, mất 10 phút.",
  ],
  // Nonce Capital — curator vault Morpho tren Ethereum.
  "nonce-capital": [
    "Nạp 100 USDC vào vault Morpho do Nonce Capital làm curator trên Ethereum, kiểm tra phí hiệu suất và danh sách thị trường vay của vault; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng MORPHO từ vault Nonce Capital mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // OnRe — tai bao hiem token hoa tren Solana.
  onre: [
    "Nạp 100 USDC vào pool tái bảo hiểm OnRe trên Solana để hưởng phí bảo hiểm từ các hợp đồng tái bảo hiểm token hóa; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ vị thế OnRe ít nhất 30 ngày để đi qua đủ 1 chu kỳ tính phí bảo hiểm, mỗi tuần kiểm tra lợi nhuận đã tích lũy; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
  ],
  // RockawayX — curator vault Morpho.
  rockawayx: [
    "Nạp 100 USDC vào vault do RockawayX làm curator trên Morpho ở Ethereum, kiểm tra danh sách thị trường vay và phí hiệu suất trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng MORPHO từ vault RockawayX mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // OpenTrade — vault tin phieu kho bac token hoa.
  opentrade: [
    "Nạp 100 USDC vào vault tín phiếu kho bạc OpenTrade trên Avalanche để nhận lợi suất từ tài sản kho bạc Mỹ token hóa; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ token OpenTrade ít nhất 30 ngày để nhận đủ 1 chu kỳ trả lãi hàng tháng, mỗi tuần kiểm tra lãi đã tích lũy; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
  ],
  // Symbiotic — restaking: vault the chap + uy quyen operator/network.
  symbiotic: [
    "Nạp {gas} trị giá khoảng 150 đô làm tài sản thế chấp vào vault Symbiotic trên Ethereum, chọn vault có mạng lưới (network) và operator hiển thị rõ ràng; tốn ~150 đô vốn + {gasfee} gas, mất 10 phút.",
    "Ủy quyền thế chấp Symbiotic cho 1 operator đang bảo mật mạng lưới trên Symbiotic, đọc kỹ điều kiện slashing của operator đó trước khi ủy quyền; tốn {gasfee} gas, mất 15 phút.",
    "Claim phần thưởng restaking Symbiotic mỗi 2 tuần rồi nạp lại vào vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // Hyperithm — curator vault Morpho (Hàn Quốc).
  hyperithm: [
    "Nạp 100 USDC vào vault do Hyperithm làm curator trên Morpho ở Monad, kiểm tra phí hiệu suất và thị trường vay của vault trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng từ vault Hyperithm mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // Plume Vaults — vault Nest (RWA) cua Plume.
  "plume-vaults": [
    "Nạp 100 USDC vào vault Nest của Plume trên Ethereum để nhận lợi suất từ tài sản thực token hóa (ví dụ tín phiếu kho bạc), kiểm tra tài sản cơ sở của vault trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ token vault Nest của Plume ít nhất 30 ngày để nhận đủ 1 chu kỳ trả lãi, mỗi tuần kiểm tra lãi đã tích lũy; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
  ],
  // K3 Capital — curator vault Morpho.
  "k3-capital": [
    "Nạp 100 USDC vào vault do K3 Capital làm curator trên Morpho ở Monad, kiểm tra phí hiệu suất và danh sách thị trường vay của vault; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng từ vault K3 Capital mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // R25 — vault RWA tren Pharos.
  r25: [
    "Nạp 100 USDC vào vault RWA của R25 trên Pharos để nhận lợi suất từ tài sản thực token hóa, kiểm tra tài sản cơ sở và kỳ hạn trả lãi của vault; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ vị thế R25 ít nhất 30 ngày để nhận đủ 1 chu kỳ trả lãi, mỗi tuần kiểm tra lãi đã tích lũy; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
  ],
  // Hive Protocol — chain tren BSquared: dung app goc + LP pool chinh.
  "hive-protocol": [
    "Nạp 50 USDC vào ví trên BSquared rồi mở Hive Protocol, dùng 25 USDC thử tính năng chính của Hive (ví dụ swap trên DEX gốc của mạng); tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
    "Cung cấp 25 USDC thanh khoản vào pool chính của Hive Protocol trên BSquared, giữ 14 ngày rồi kiểm tra phí thu được; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
  ],
  // Lagoon — vault phan bo von onchain.
  lagoon: [
    "Nạp 100 USDC vào vault Lagoon trên Ethereum, chọn vault có chiến lược phân bổ hiển thị rõ (ví dụ lending hay basis); tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Theo dõi bảng phân bổ của vault Lagoon mỗi tuần để xem vốn đang nằm ở chiến lược nào và lợi nhuận từng phần; tốn 0 đô, mất 5 phút/lần.",
  ],
  // Saturn — wrap stablecoin cua protocol.
  saturn: [
    "Nạp 100 USDC vào Saturn trên Ethereum để wrap thành stablecoin đã gói của protocol, giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mang 50 stablecoin đã gói của Saturn đi supply vào lending trên Ethereum để hưởng lãi, giữ 50 còn lại trong ví; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
  ],
  // Clearstar — curator vault Morpho.
  clearstar: [
    "Nạp 100 USDC vào vault do Clearstar làm curator trên Morpho ở Flare, kiểm tra phí hiệu suất và thị trường vay của vault trước khi nạp; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Claim phần thưởng từ vault Clearstar mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // Sentora Curator — curator vault Morpho (tien than IntoTheBlock) + bao cao rui ro.
  "sentora-curator": [
    "Nạp 100 USDC vào vault do Sentora làm curator trên Morpho ở Ethereum, kiểm tra phí hiệu suất và danh sách thị trường vay của vault; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đọc báo cáo rủi ro Sentora cho vault đang gửi (Sentora là đơn vị phân tích rủi ro DeFi, tiền thân IntoTheBlock) trước khi nạp thêm tiền lớn; tốn 0 đô, mất 15 phút đọc.",
    "Claim phần thưởng MORPHO từ vault Sentora mỗi 2 tuần rồi nạp lại vào cùng vault để lãi kép; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // CIAN Yield Layer — vault yield tu dong chuyen chien luoc.
  "cian-yield-layer": [
    "Nạp 100 USDC vào vault CIAN trên Ethereum, chọn chiến lược yield (ví dụ staking, LP hay restaking) có APY và lịch sử hiển thị rõ; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Để vault CIAN tự động chuyển vốn giữa các chiến lược yield 14 ngày, mỗi tuần kiểm tra APY thực nhận so với APY quảng cáo; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
  ],
  // Polymarket — thi truong du doan, co phieu YES/NO bang USDC tren Polygon.
  "polymarket-international": [
    "Nạp 20 USDC vào Polymarket trên Polygon, mua 10 USDC cổ phiếu YES của 1 thị trường đang mở (ví dụ kết quả bầu cử hay giá tài sản); tốn ~10 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mua 10 USDC cổ phiếu NO của cùng thị trường Polymarket để phòng ngừa, bán 1 trong 2 phe khi giá đã lãi 20% trước ngày đóng; tốn ~10 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mỗi tuần tham gia 1 thị trường mới trên Polymarket với 5–10 USDC, ưu tiên thị trường thanh khoản cao (volume trên 100.000 đô); tốn ~8 đô vốn/tuần + {gasfee} gas/lần, mất 10 phút/lần.",
  ],
  // Mellow Core — vault restaking, mint LRT.
  "mellow-core": [
    "Nạp {gas} trị giá khoảng 150 đô vào vault Mellow trên Ethereum để nhận token LRT (liquid restaking token) của vault đó, giữ lại {reserve} để trả phí; tốn ~150 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mang token LRT của Mellow đi supply vào lending trên Ethereum để hưởng thêm lãi ngoài phần thưởng restake, giữ ít nhất 14 ngày; tốn {gasfee} gas, mất 10 phút.",
  ],
  // DeFi Saver — quan ly vault Maker (CDP) + Automation + Boost/Repay.
  "defi-saver-asset-management": [
    "Mở ví Smart Wallet của DeFi Saver trên Ethereum rồi mở 1 vault Maker (CDP) với {gas} trị giá khoảng 300 đô làm thế chấp, mint 100 DAI; tốn ~300 đô vốn + {gasfee} gas, mất 15 phút.",
    "Bật tính năng Automation của DeFi Saver cho vault vừa mở (tự động trả nợ khi tỉ lệ thế chấp xuống thấp) để tránh thanh lý; tốn {gasfee} gas, mất 10 phút.",
    "Dùng tính năng Boost/Repay của DeFi Saver để tăng thế chấp thêm 50 đô sau 7 ngày mà không cần đóng vault; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
  ],
  // Circle Gateway — so du USDC thong nhat, chuyen USDC xuyen chain tuc thi.
  "circle-gateway": [
    "Nạp 100 USDC vào ví Gateway của Circle trên Ethereum để có số dư USDC thống nhất dùng được trên nhiều chain; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Dùng Circle Gateway chuyển 50 USDC từ Ethereum sang Arc mà không cần bridge thủ công, kiểm tra số dư nhận đủ ở chain đích; tốn ~50 đô vốn + 0.5–1 đô phí, mất 5 phút.",
    "Chuyển 25 USDC qua Gateway sang 1 chain thứ ba rồi chuyển ngược về Ethereum sau 3 ngày để tạo giao dịch 2 chiều; tốn ~25 đô vốn luân chuyển + 0.5–1 đô phí/lần, mất 5 phút/lần.",
  ],
  // BitFi Basis — vault basis (mua spot + short perp) tren Binance Chain.
  "bitfi-basis": [
    "Nạp 100 USDC vào vault basis của BitFi trên Binance Chain, đọc kỹ chiến lược basis (mua spot + short perp) và mức funding kỳ vọng của vault; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra funding rate thực nhận trên vault BitFi, cân nhắc rút một nửa khi funding âm 2 tuần liên tiếp; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
  ],
  // Figure Markets Exchange — san OTC tai san token hoa tren Provenance.
  "figure-markets-exchange": [
    "Nạp 100 USDC vào Figure Markets trên Provenance, đặt 1 lệnh mua tài sản token hóa trên sàn OTC (ví dụ cổ phần tư nhân hay khoản vay token hóa) trị giá 50 USDC; tốn ~50 đô vốn + {gasfee} gas, mất 15 phút.",
    "Đặt 1 lệnh bán tài sản đã mua trên Figure Markets sau 14 ngày để ghi nhận cả 2 chiều mua/bán trên sàn OTC; tốn {gasfee} gas, mất 10 phút.",
  ],
  // Figure Markets Prime — cho vay co the chap crypto tren Provenance.
  "figure-markets-prime": [
    "Nạp 100 USDC tài sản thế chấp lên Figure Markets Prime trên Provenance để vay 50 USDC, giữ tỉ lệ vay dưới 50% để tránh thanh lý; tốn ~100 đô vốn thế chấp + {gasfee} gas, mất 10 phút.",
    "Trả 25 USDC nợ vay trên Figure Prime sau 14 ngày rồi vay lại 25 USDC để ghi nhận 1 chu kỳ vay/trả; tốn ~25 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
  ],
  // IPOR Fusion — vault phan bo von (Fusion) qua Aave/Morpho.
  "ipor-fusion": [
    "Nạp 100 USDC vào vault Fusion của IPOR trên Base, chọn vault có chiến lược phân bổ hiển thị rõ (ví dụ Aave hay Morpho); tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Theo dõi bảng phân bổ của vault IPOR Fusion mỗi tuần để xem vốn đang nằm ở thị trường nào và lợi nhuận từng phần; tốn 0 đô, mất 5 phút/lần.",
  ],
  // Loopscale — lending theo so lenh (order-book) tren Solana.
  "loopscale-lending": [
    "Nạp 100 USDC lên Loopscale trên Solana, đặt 1 lệnh cho vay theo sổ lệnh (order-book lending) với lãi suất tự chọn thay vì lãi suất pool; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Vay 40 USDC trên Loopscale bằng tài sản thế chấp, giữ tỉ lệ vay dưới 50% để tránh thanh lý; tốn {gasfee} gas, mất 5 phút.",
  ],
  // Nado Spot — DEX spot tren Ink.
  "nado-spot": [
    "Nạp 100 USDC vào ví trên Ink rồi mở Nado Spot, swap 50 USDC sang token của pool chính; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Thêm thanh khoản 50 USDC + lượng token tương đương vào pool Nado trên Ink, giữ tối thiểu 7 ngày rồi claim phí đã tích lũy; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
  ],
  // Extended — perps tren Arc (order-book).
  "extended-perps": [
    "Nạp 100 USDC làm margin vào Extended trên {chain}, mở 1 lệnh long BTC đòn bẩy 2x trị giá 50 USDC, đặt stop-loss −5%; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mở thêm 1 lệnh short {gas} 25 USDC đòn bẩy 2x trên Extended để có cả 2 chiều long/short; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
  ],
  // Arcus Perps — perps tren Robinhood Chain.
  "arcus-perps": [
    "Nạp 100 USDC làm margin vào Arcus Perps trên Robinhood Chain, mở 1 lệnh long BTC đòn bẩy 2x trị giá 50 USDC; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Đóng lệnh trên Arcus sau 2–3 ngày khi lãi/lỗ trong ±3% rồi mở lại 1 lệnh mới 25 USDC để duy trì volume đều; tốn {gasfee} gas, mất 5 phút.",
  ],
  // AZverse Perps — perps da chain.
  "azverse-perps": [
    "Nạp 100 USDC làm margin vào AZverse Perps trên {chain}, mở 1 lệnh long BTC đòn bẩy 2x trị giá 50 USDC, đặt stop-loss −5%; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mở 1 lệnh short {gas} 25 USDC đòn bẩy 2x trên AZverse để có cả 2 chiều long/short, đóng sau 2–3 ngày khi lãi/lỗ trong ±3%; tốn ~25 đô vốn + {gasfee} gas, mất 10 phút.",
  ],
  // Avant avUSD — stablecoin trung lap delta, savUSD la ban stake.
  "avant-avusd": [
    "Nạp 100 USDC vào Avant trên Avalanche để mint 100 avUSD (stablecoin trung lập delta của Avant), giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Stake 50 avUSD của Avant thành savUSD để hưởng lợi suất tiết kiệm, giữ 50 avUSD còn lại trong ví; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
  ],
  // Solv Strategies — chien luoc loi suat BTC (SolvBTC).
  "solv-strategies": [
    "Nạp 0.005 BTC (khoảng 300 đô) vào vault Solv Strategies trên Binance Chain để tham gia chiến lược lợi suất BTC (ví dụ SolvBTC), giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ vị thế Solv Strategies ít nhất 30 ngày, mỗi tuần kiểm tra lợi nhuận BTC đã tích lũy và tỉ giá token vault so với BTC; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
  ],
  // Stellar DeFi Hub — farm tren Stellar.
  "stellar-defi-hub": [
    "Nạp 100 USDC vào Stellar DeFi Hub trên Stellar, cung cấp 50 USDC + lượng XLM tương đương vào farm của hub để nhận phần thưởng; tốn ~50 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mỗi tuần claim phần thưởng farm trên Stellar DeFi Hub rồi gộp lại vào cùng farm để lãi kép, làm 4 tuần; tốn {gasfee} gas/lần, mất 5 phút/lần.",
  ],
  // Theo Network thUSD — stablecoin duoc dam bao bang tin phieu kho bac token hoa.
  "theo-network-thusd": [
    "Nạp 100 USDC vào Theo Network trên Ethereum để mint 100 thUSD (stablecoin được bảo đảm bằng tín phiếu kho bạc token hóa), giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giữ thUSD của Theo Network ít nhất 30 ngày để nhận đủ 1 chu kỳ trả lãi từ tài sản kho bạc đảm bảo, mỗi tuần kiểm tra lãi đã tích lũy; tốn 0 đô khi chỉ giữ, mất 5 phút/tuần kiểm tra.",
  ],
  // USDCx — wrap USDC thanh stablecoin da goi.
  usdcx: [
    "Nạp 100 USDC vào USDCx trên Ethereum để wrap thành stablecoin đã gói của protocol, giữ lại {reserve} để trả phí; tốn ~100 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mang 50 stablecoin đã gói của USDCx đi supply vào lending trên Ethereum để hưởng lãi, giữ 50 còn lại trong ví; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
  ],
};

/**
 * Ke hoach day du thay the mau category cho 3 protocol ma mau category
 * khong dung duoc: USDD (mau CDP cung ETH — USDD chay tren Tron, the chap
 * TRX), Bittensor dTAO (mau Dexs dung USDC — dTAO giao dich bang TAO),
 * Lightning Network (mau Payments dung USDC — Lightning la mang thanh toan
 * Bitcoin, chi dung sats, khong giu duoc USDC).
 */
export const PROTOCOL_OVERRIDES: Record<string, FarmTemplate> = {
  // USDD — stablecoin phi tap trung tren Tron, mint bang TRX, supply tren JustLend.
  usdd: [
    "Nạp TRX trị giá khoảng 300 đô làm tài sản thế chấp lên USDD trên Tron, mint 100 USDD (tỉ lệ thế chấp 300%), giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 10 phút.",
    "Mang 50 USDD vừa mint đi supply lên JustLend trên Tron để hưởng lãi, giữ 50 USDD còn lại trong ví; tốn {gasfee} gas, mất 10 phút, giữ ít nhất 14 ngày.",
    "Dùng 50 USDD còn lại mua thêm TRX rồi nạp lại làm thế chấp trên USDD để nâng tổng thế chấp lên khoảng 350 đô; tốn {gasfee} gas, mất 10 phút.",
    "Trả 50 USDD trên USDD sau 7 ngày để giảm nợ, giữ tỉ lệ thế chấp trên 250% để tránh thanh lý; tốn ~50 đô vốn + {gasfee} gas, mất 5 phút.",
    "Mỗi tuần kiểm tra tỉ giá USDD so với 1 đô và tỉ lệ thế chấp trên USDD, trả nợ hoặc nạp thêm TRX ngay khi tỉ lệ xuống dưới 200%; tốn 0 đô khi chỉ kiểm tra, mất 2 phút/lần.",
    "Mint thêm 50 USDD trên USDD sau 14 ngày khi giá TRX tăng, dùng để supply thêm lên JustLend kiếm lãi; tốn {gasfee} gas, mất 10 phút.",
    "Đóng vị thế USDD sau 30 ngày: trả hết nợ USDD, rút toàn bộ TRX thế chấp về ví; tốn {gasfee} gas, mất 10 phút.",
  ],
  // Bittensor dTAO — stake TAO vao subnet nhan dTAO, giao dich dTAO.
  "bittensor-dtao": [
    "Nạp 1 TAO (khoảng 300 đô) vào ví trên Bittensor, stake TAO vào 1 subnet để nhận token dTAO (alpha) của subnet đó, giữ lại {reserve} để trả phí; tốn ~300 đô vốn + {gasfee} gas, mất 10 phút.",
    "Giao dịch dTAO vừa nhận trên sàn subnet của Bittensor: bán một nửa dTAO để lấy lại TAO rồi mua lại sau 3 ngày để ghi nhận chu kỳ mua/bán; tốn ~150 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Stake thêm 0.5 TAO (khoảng 150 đô) vào cùng subnet trên Bittensor sau 7 ngày để tăng lượng dTAO nắm giữ theo từng đợt; tốn ~150 đô vốn + {gasfee} gas, mất 5 phút.",
    "Chuyển 0.5 TAO sang stake ở 1 subnet khác trên Bittensor để đa dạng subnet, so sánh tỉ lệ phát thải (emission) của 2 subnet sau 14 ngày; tốn {gasfee} gas, mất 10 phút.",
    "Mỗi tuần kiểm tra lượng dTAO và phần thưởng phát thải của subnet trên Bittensor, ghi lại tỉ lệ dTAO/TAO; tốn 0 đô khi chỉ kiểm tra, mất 5 phút/lần.",
    "Unstake một nửa dTAO khỏi subnet trên Bittensor sau 21 ngày rồi stake lại sau 3 ngày để ghi nhận chu kỳ unstake/stake; tốn ~150 đô vốn luân chuyển + {gasfee} gas, mất 10 phút.",
    "Ghi lại toàn bộ hash giao dịch, subnet đã stake và ngày làm trên Bittensor vào file riêng để đối chiếu; tốn 0 đô, mất 5 phút mỗi tuần.",
  ],
  // Lightning Network — mang thanh toan Bitcoin: kenh, sats, dinh tuyen.
  "lightning-network": [
    "Mở 1 kênh thanh toán Lightning với 100.000 sats (khoảng 100 đô) tới 1 node uy tín qua ví Lightning, trả phí mở kênh onchain vài đô; tốn ~100 đô vốn + 2–5 đô phí mạng Bitcoin, mất 15 phút.",
    "Gửi 1 khoản thanh toán Lightning 10.000 sats (khoảng 10 đô) qua kênh vừa mở để thử thanh toán tức thì, kiểm tra xác nhận trong vài giây; tốn ~10 đô vốn + vài xu phí routing, mất 2 phút.",
    "Nhận 20.000 sats (khoảng 20 đô) qua Lightning vào ví của mình từ 1 ví khác (ví dụ mua hàng rồi nhận lại tiền thừa) để có cả chiều nhận và gửi; tốn vài xu phí routing, mất 5 phút.",
    "Mở thêm 1 kênh Lightning thứ hai với 50.000 sats (khoảng 50 đô) tới 1 node khác để tăng khả năng định tuyến thanh toán; tốn ~50 đô vốn + 2–5 đô phí mạng Bitcoin, mất 15 phút.",
    "Mỗi tuần gửi 1 khoản thanh toán nhỏ 5.000–10.000 sats qua Lightning, làm 4 tuần để có lịch sử thanh toán đều; tốn ~8 đô vốn/tuần + vài xu phí routing, mất 5 phút/lần.",
    "Kiểm tra số dư và dung lượng 2 kênh Lightning mỗi tuần, cân bằng lại kênh khi 1 chiều cạn sats bằng cách gửi thanh toán vòng; tốn 0 đô khi chỉ kiểm tra, vài xu phí routing khi cân bằng, mất 5 phút/lần.",
    "Đóng 1 kênh Lightning sau 30 ngày để rút sats về ví onchain, ghi lại phí đóng kênh và số sats thu về; tốn 2–5 đô phí mạng Bitcoin, mất 10 phút, chờ xác nhận onchain 10–30 phút.",
  ],
};

/** Danh sach category da co mau (dung de main.ts kiem tra bao phu). */
export const FARM_CATEGORIES: string[] = Object.keys(FARM_TEMPLATES);

/** Lay mau buoc cua 1 category; category la thi dung DEFAULT_TEMPLATE. */
export function getFarmTemplate(category: string): FarmTemplate {
  return FARM_TEMPLATES[category] ?? DEFAULT_TEMPLATE;
}

/**
 * Sinh farm_steps hoan chinh cho 1 protocol: buoc dac thu theo slug (neu co)
 * dat truoc, sau do la mau theo category, roi dien {name}, {chain}, {gas},
 * {gasfee}, {reserve} bang ten/chain/token gas that cua dong do.
 * Vi du: renderFarmSteps("Dexs", "Uniswap", "Ethereum") -> 8 buoc da dien ten.
 * renderFarmSteps("Risk Curators", "Sentora Curator", "Ethereum",
 *   "sentora-curator") -> buoc Sentora + mau Risk Curators.
 * Category la hoac chain la thi dung DEFAULT_TEMPLATE + gas du phong, van tra
 * ve buoc hop le (fitFarmSteps trong model.ts dua vao dieu nay).
 */
export function renderFarmSteps(
  category: string,
  name: string,
  chain: string,
  slug?: string,
): string[] {
  const gas = gasInfo(chain);
  let steps: FarmTemplate;
  if (slug && PROTOCOL_OVERRIDES[slug]) {
    steps = PROTOCOL_OVERRIDES[slug];
  } else {
    const extra = slug ? (PROTOCOL_STEPS[slug] ?? []) : [];
    steps = [...extra, ...getFarmTemplate(category)].slice(0, 12);
  }
  return steps.map((step) =>
    step
      .replaceAll("{name}", name)
      .replaceAll("{chain}", chain)
      .replaceAll("{gas}", gas.token)
      .replaceAll("{gasfee}", gas.fee)
      .replaceAll("{reserve}", gas.reserve),
  );
}
