// 第12回 演習。採点:npm run check 12
// 型を書く問題が多い回です。VS Code で、変数や関数にマウスを乗せて型を確かめながら解いてください。

// 問1:配列の最初の要素を返すジェネリック関数を完成させる。空なら undefined。
//      <T> を使って、どんな配列でも使えるようにすること。
//      例:first(['S', 'M']) → 'S'   first([6980, 990]) → 6980   first([]) → undefined
export function first<T>(list: T[]): T | undefined {
  return list[0] // TODO
}

// 問2:型エラーが出ています。Record<Size, string> なのに、キーが1つ足りないためです。
//      足りないキーを足して、型エラーをなくしてください。F の表示名は 'フリー'、それ以外はそのままの文字です。
export type Size = 'S' | 'M' | 'L' | 'F'

export const SIZE_LABELS: Record<Size, string> = {
  S: 'S',
  M: 'M',
  L: 'L',
  F: 'フリー'
}

// 問3:Settings の項目名のどれか、という型を作る。(keyof を使う)
export type Settings = {
  taxRate: number
  lastBackupAt: string | null
  pinEnabled: boolean
}

export type SettingKey = keyof Settings // TODO

// 問4:設定の値を1つ取り出す関数。戻り値の型を「その項目の型」にする。
//      (unknown のところを、K と Settings を使った型に書き換える。中身はそのままでよい)
//      例:getSetting(s, 'taxRate') の型が number、getSetting(s, 'pinEnabled') の型が boolean になる
//      (問3を解くまでは、return の行にも型エラーが出ます。問3から解いてください)
export function getSetting<K extends SettingKey>(settings: Settings, key: K): Settings[K] {
  return settings[key]
}

// 問5:予想する問題。次のうち、型エラーになるものを全部選んで、記号を配列で書いてください。
//
//      type Counts = Record<'1000' | '500', number>
//      A: const a: Counts = { '1000': 2, '500': 1 }
//      B: const b: Counts = { '1000': 2 }
//      C: const c: Partial<Counts> = { '1000': 2 }
//      D: const d: Partial<Counts> = { '100': 2 }
//      E: const e: Readonly<Counts> = { '1000': 2, '500': 1 }   のあとに   e['1000'] = 3
export const q5: string[] = ['B', 'D', 'E'] // TODO

// 問6(レビュー目線):次の関数は、コメントと型が合っていません。型を直してください。(中身はそのままでよい)
//      仕様:「商品の情報のうち、変えたい項目だけを渡して更新した、新しい商品を返す」
//      例:updateProduct(shirt, { priceIncl: 7980 }) と書けるようにしたい
export type Product = { id: string; name: string; priceIncl: number }

export function updateProduct(product: Product, changes: Partial<Product>): Product {
  return { ...product, ...changes }
}
