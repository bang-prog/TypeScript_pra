# 第11回 クイズ

## 問1 次の関数は、あとで何を届けますか?

```ts
async function loadCatalog(db: AppDB): Promise<Catalog> { ... }
async function deleteProduct(db: AppDB, id: string): Promise<void> { ... }
async function getProduct(id: string): Promise<Product | undefined> { ... }
```

<details><summary>答え</summary>

- `loadCatalog`:`Catalog`(カテゴリーと商品の一覧)
- `deleteProduct`:何も届かない。「終わった」という知らせだけ
- `getProduct`:商品か、見つからなければ `undefined`

`Promise< >` を外すと、届くものの型になる。

</details>

## 問2 `x` と `y` の型は?

```ts
async function getStock(id: string): Promise<number> { ... }

async function main() {
  const x = getStock('v1')
  const y = await getStock('v1')
}
```

<details><summary>答え</summary>

`x` は `Promise<number>`(引換券)、`y` は `number`(中身)。

`await` を付けないと、中身ではなく引換券が入る。`x + 1` と書くと型エラーになる。

</details>

## 問3 表示される順番は?

```ts
async function save() {
  await wait(100)            // 100ミリ秒待つ
  console.log('保存した')
}

async function main() {
  console.log('A')
  save()
  console.log('B')
}
```

<details><summary>答え</summary>

`A` → `B` → `保存した`。

`save()` に `await` が付いていないので、保存が終わるのを待たずに `B` に進む。`await save()` なら `A` → `保存した` → `B`。

</details>

## 問4 次の2つは、結果は同じです。何が違いますか?

```ts
// ①
const sales = await db.sales.toArray()
const refunds = await db.refunds.toArray()

// ②
const [sales, refunds] = await Promise.all([db.sales.toArray(), db.refunds.toArray()])
```

<details><summary>答え</summary>

①は、売上を読み終わってから返金を読み始める(順番に待つ)。②は、2つを同時に読み始めて、両方届くまで待つ。②のほうが早く終わる。

</details>

## 問5 tyoubo の `db/catalog.ts` の `moveCategory`(カテゴリーの並び順を入れ替える)です。なぜトランザクションが必要なのでしょう?

```ts
await db.transaction('rw', db.categories, async () => {
  const list = await db.categories.orderBy('sortOrder').toArray()
  const i = list.findIndex((c) => c.id === id)
  const j = i + direction
  if (i < 0 || j < 0 || j >= list.length) return
  await db.categories.update(list[i].id, { sortOrder: list[j].sortOrder })
  await db.categories.update(list[j].id, { sortOrder: list[i].sortOrder })
})
```

<details><summary>答え</summary>

2つのカテゴリーの並び順を**入れ替える**ために、`update` を2回している。1回目だけ成功して2回目が失敗すると、**2つのカテゴリーが同じ並び順**になってしまう。トランザクションの中なら、2回目が失敗したら1回目も取り消される。

(`if (...) return` は、一番上をさらに上に動かすような「端」のときに何もしない、という意味。)

</details>

## 問6(レビュー目線)返品を保存する処理に、次の変更がありました。気になる点は?

```ts
export async function recordRefund(db: AppDB, input: RefundInput): Promise<void> {
  await db.refunds.add({ ... })              // 返品を記録する
  for (const item of input.items) {
    db.variants.update(item.variantId, { stock: ... })   // 在庫を戻す
  }
}
```

<details><summary>答え</summary>

気になる点は2つ。

1. **在庫を戻す `update` に `await` がない。** 在庫を戻し終わる前に関数が終わる。失敗しても、エラーは呼び出した側に届かない(画面には「返品しました」と出てしまう)。
2. **トランザクションの中に入っていない。** 返品の記録だけ成功して在庫を戻すのに失敗すると、帳簿と在庫が食い違う。返品の記録と在庫を戻す処理は、同じ `db.transaction` の中に入れるべき。

tyoubo の `db/refunds.ts` は、返品の記録と在庫を戻す処理を、1つのトランザクションの中で行っている。

</details>
