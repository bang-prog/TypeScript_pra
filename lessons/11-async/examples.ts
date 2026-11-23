// 第11回のサンプル。実行:node lessons/11-async/examples.ts
// 同じフォルダの shop.ts(データベースのまね)を使います。

import { getProduct, getProductOrThrow, getStock, wait } from './shop.ts'

// ---------- Promise と await ----------

const promise = getProduct('p1')
console.log('await なし:', promise) // まだ中身が届いていない引換券

const product = await getProduct('p1')
console.log('await あり:', product)

// ---------- 順番 ----------

const log: string[] = []

async function slowSave(): Promise<void> {
  await wait(50)
  log.push('保存が終わった')
}

async function withAwait() {
  log.length = 0
  log.push('保存を始める')
  await slowSave()
  log.push('次の処理')
  console.log('await あり →', log.join(' → '))
}

async function withoutAwait() {
  log.length = 0
  log.push('保存を始める')
  slowSave() // await を書き忘れた
  log.push('次の処理')
  console.log('await なし →', log.join(' → '), '← まだ保存が終わっていないのに先へ進んだ')
  await wait(100) // (表示を分けるために待つだけ)
}

await withAwait()
await withoutAwait()

// ---------- エラーと try / catch ----------

try {
  const p = await getProductOrThrow('zzz')
  console.log(p.name)
} catch (e) {
  console.log('catch で受け止めた:', e instanceof Error ? e.message : e)
}

// ---------- Promise.all ----------

let start = Date.now()
const a = await getStock('v1')
const b = await getStock('v3')
console.log(`1つずつ:${a + b} 個(およそ ${Date.now() - start}ms)`)

start = Date.now()
const [c, d] = await Promise.all([getStock('v1'), getStock('v3')])
console.log(`Promise.all:${c + d} 個(およそ ${Date.now() - start}ms)← 同時に読むので早い`)

const names = await Promise.all(['p1', 'p2'].map((id) => getProduct(id)))
console.log('map と組み合わせる:', names.map((p) => p?.name))
