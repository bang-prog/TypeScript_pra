// 第12回のサンプル。実行:node lessons/12-generics/examples.ts
// 型は実行すると消えるので、VS Code で変数にマウスを乗せて型も確かめてください。

// ---------- ジェネリック関数 ----------

function groupBy<T>(list: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const item of list) {
    const k = key(item)
    const group = map.get(k)
    if (group) group.push(item)
    else map.set(k, [item])
  }
  return map
}

type Sale = { saleNo: string; businessDate: string; totalIncl: number }
type Refund = { id: string; businessDate: string; amountIncl: number }

const sales: Sale[] = [
  { saleNo: '20261124-001', businessDate: '2026-11-24', totalIncl: 6980 },
  { saleNo: '20261124-002', businessDate: '2026-11-24', totalIncl: 990 },
  { saleNo: '20261125-001', businessDate: '2026-11-25', totalIncl: 9800 },
]
const refunds: Refund[] = [{ id: 'r1', businessDate: '2026-11-25', amountIncl: 990 }]

const salesByDate = groupBy(sales, (s) => s.businessDate) // Map<string, Sale[]>
const refundsByDate = groupBy(refunds, (r) => r.businessDate) // Map<string, Refund[]>
console.log('売上を日付ごとに:', salesByDate)
console.log('返金を日付ごとに:', refundsByDate)

// ---------- keyof と T[K] ----------

type Settings = {
  taxRate: number
  lastFloat: number
  lastBackupAt: string | null
  pinEnabled: boolean
}
type SettingKey = keyof Settings // 'taxRate' | 'lastFloat' | 'lastBackupAt' | 'pinEnabled'

const DEFAULT_SETTINGS: Readonly<Settings> = {
  taxRate: 10,
  lastFloat: 0,
  lastBackupAt: null,
  pinEnabled: false,
}

function getSetting<K extends SettingKey>(settings: Settings, key: K): Settings[K] {
  return settings[key]
}

const current: Settings = { ...DEFAULT_SETTINGS, lastBackupAt: '2026-11-20T18:00:00+09:00' }
const rate = getSetting(current, 'taxRate') // number
const at = getSetting(current, 'lastBackupAt') // string | null
const pin = getSetting(current, 'pinEnabled') // boolean
console.log('getSetting:', rate + 1, at, pin)

// getSetting(current, 'taxrate')  // ← コメントを外すと型エラー(そんな項目はない)
// DEFAULT_SETTINGS.taxRate = 8    // ← コメントを外すと型エラー(Readonly)

// ---------- Record ----------

const PAYMENT_METHODS = ['cash', 'card', 'emoney', 'qr'] as const
type PaymentMethod = (typeof PAYMENT_METHODS)[number]

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: '現金',
  card: 'クレジットカード',
  emoney: '電子マネー',
  qr: 'QRコード', // ← この行を消すと型エラー
}
for (const m of PAYMENT_METHODS) console.log(`  ${m} → ${PAYMENT_LABELS[m]}`)

// ---------- Partial ----------

type DenominationCounts = Partial<Record<'10000' | '5000' | '1000' | '500' | '100', number>>

const counts: DenominationCounts = { '10000': 2, '1000': 5 } // 書いていない金種があってもよい
const KEYS = ['10000', '5000', '1000', '500', '100'] as const
const total = KEYS.reduce((sum, k) => sum + Number(k) * (counts[k] ?? 0), 0) // 書いていない金種は 0 枚
console.log('数えた現金:', total)
