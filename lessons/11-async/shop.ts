// 第11回の部品:データベースのまね。
// 本物のデータベースのように、少し時間がかかってから結果を返します。

export type Product = { id: string; name: string; priceIncl: number }

/** ms ミリ秒待つ(時間のかかる処理のまね) */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const products: Product[] = [
  { id: 'p1', name: 'シャツ', priceIncl: 6980 },
  { id: 'p2', name: 'デニム', priceIncl: 9800 },
]

const stocks = new Map<string, number>([
  ['v1', 3],
  ['v2', 0],
  ['v3', 5],
])

/** 商品を1つ読む。なければ undefined */
export async function getProduct(id: string): Promise<Product | undefined> {
  await wait(20)
  return products.find((p) => p.id === id)
}

/** 在庫数を読む。なければ 0 */
export async function getStock(variantId: string): Promise<number> {
  await wait(20)
  return stocks.get(variantId) ?? 0
}

/** 商品を1つ読む。なければエラー */
export async function getProductOrThrow(id: string): Promise<Product> {
  const product = await getProduct(id)
  if (!product) throw new Error(`商品が見つかりません: ${id}`)
  return product
}
