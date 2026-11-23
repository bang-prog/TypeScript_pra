// 第11回 演習。採点:npm run check 11
// 同じフォルダの shop.ts(データベースのまね)を開いて、どんな関数があるか確かめてから解いてください。

import { names } from '../04-arrays/exercise.ts'
import { getProduct, getProductOrThrow, getStock } from './shop.ts'

// 問1:商品の id を受け取り、商品名を返す。見つからなければ '(なし)'。
//      getProduct を await して使うこと。
//      (関数に async を付けて、戻り値の型を Promise<string> にする必要があります)
export async function productName(id: string): Promise<string> {
  const product = await getProduct(id)
  return product?.name ?? '(なし)' // TODO
}

// 問2:戻り値の型を書く問題。この関数は「あとで数値(税込価格)が届く」関数です。
//      : のあとに、正しい戻り値の型を書いてください。(中身はそのままでよい)
export async function priceOf(id: string): Promise<number> {
  const product = await getProductOrThrow(id)
  return product.priceIncl
}

// 問3:いくつかのバリエーションの在庫数の合計を返す。
//      Promise.all を使って、全部の在庫を同時に読むこと。(getStock を使う)
//      例:['v1', 'v3'] → 3 + 5 = 8
export async function totalStock(variantIds: string[]): Promise<number> {
  const stocks = await Promise.all(variantIds.map((id) =>  getStock(id)))
   return stocks.reduce((sum, n) => sum + n, 0) // TODO
}

// 問4:商品名を返す。getProductOrThrow がエラーを投げたら、'(読み込めません)' を返す。
//      (try / catch と await を使う)
export async function safeProductName(id: string): Promise<string> {
  try {
  // getProductOrThrow を await して、名前を返す
  const p = await getProductOrThrow(id)
  return p.name
} catch (e) {
  // '(読み込めません)' を返す
  return "(読み込めません)"
} // TODO
}

// 問5:予想する問題。
//
//      async function main(): Promise<string[]> {
//        const log: string[] = []
//        const slow = async () => {
//          await wait(10)
//          log.push('B')
//        }
//        log.push('A')
//        const p = slow()      // ← await がない
//        log.push('C')
//        await p
//        log.push('D')
//        return log
//      }

// (1) main() で、最後に届く log の中身を、順番どおりに配列で書いてください。例:['A', 'B']
export const q5_1: string[] = ['A', 'C', 'B', 'D'] // TODO

// (2) 上の const p に入っているのは、次のどちら?  'Promise' か 'undefined' の文字列で答えてください。
export const q5_2 = 'Promise' // TODO

// 問6(レビュー目線):次の関数にはバグがあります。見つけて直してください。
//      仕様:「保存を始めたら saving を true にし、保存が『終わってから』 saving を false に戻す」
export type SaveState = { saving: boolean }

export async function runSave(state: SaveState, save: () => Promise<void>): Promise<void> {
  state.saving = true
  try {
    await save()
  } finally {
    state.saving = false
  }
}
