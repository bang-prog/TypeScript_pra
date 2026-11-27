# 第12回 クイズ

## 問1 `T` には何の型が入りますか?結果の型は?

```ts
function first<T>(list: T[]): T | undefined {
  return list[0]
}

const a = first(['S', 'M', 'L'])
const b = first([6980, 990])
```

<details><summary>答え</summary>

`a` を作るときは `T` が `string` になり、`a` の型は `string | undefined`。`b` を作るときは `T` が `number` になり、`b` の型は `number | undefined`。

`T` は、渡した配列の中身を見て TypeScript が決める。

</details>

## 問2 `Key` はどんな型?

```ts
type Variant = { id: string; size: string; color: string; stock: number }
type Key = keyof Variant
```

<details><summary>答え</summary>

`'id' | 'size' | 'color' | 'stock'`。

`keyof` は、項目名のどれか、という型を作る。

</details>

## 問3 `A` と `B` はどんな型?

```ts
type Settings = { taxRate: number; lastBackupAt: string | null }
type A = Settings['taxRate']
type B = Settings['lastBackupAt']
```

<details><summary>答え</summary>

`A` は `number`、`B` は `string | null`。

`型['項目名']` で、その項目の型を取り出せる。

</details>

## 問4 型エラーになるのはどれ?

```ts
type Size = 'S' | 'M' | 'L'

const a: Record<Size, number> = { S: 1, M: 2, L: 3 }
const b: Record<Size, number> = { S: 1, M: 2 }
const c: Partial<Record<Size, number>> = { S: 1 }
const d: Partial<Record<Size, number>> = {}
```

<details><summary>答え</summary>

`b` だけ。

`Record` は全部のキーが必要なので、`L` が足りない `b` はエラー。`Partial` を付けると全部省略できるので、`c` も `d`(空)もよい。

</details>

## 問5 tyoubo の `db/settings.ts` の `setSetting` です。次の呼び出しのうち、型エラーになるのはどれ?

```ts
export async function setSetting<K extends SettingKey>(db: AppDB, key: K, value: Settings[K]): Promise<void>
```

(`Settings` は `taxRate: number`・`lastBackupAt: string | null`・`pinEnabled: boolean` などを持ちます)

```ts
await setSetting(db, 'taxRate', 8)              // A
await setSetting(db, 'taxRate', '8')            // B
await setSetting(db, 'lastBackupAt', null)      // C
await setSetting(db, 'pinEnable', true)         // D
```

<details><summary>答え</summary>

B と D。

B は、税率(`number`)に文字列を入れようとしている。D は、項目名の打ち間違い(`pinEnabled` が正しい)。C は、`lastBackupAt` が `string | null` なので `null` を入れてよい。

`key` によって `value` の型が変わるのが、`Settings[K]` の効果。

</details>

## 問6(レビュー目線)商品の情報を部分的に更新する関数が追加されました。気になる点は?

```ts
/** 商品の情報のうち、変えたい項目だけを渡して更新する */
export function updateProduct(product: Product, changes: Product): Product {
  return { ...product, ...changes }
}

// 使う側
updateProduct(shirt, { ...shirt, priceIncl: 7980 })
```

<details><summary>答え</summary>

**コメントは「変えたい項目だけを渡す」なのに、`changes` の型が `Product`(全部の項目が必要)になっている。** そのため使う側は、`{ ...shirt, priceIncl: 7980 }` のように、変えない項目まで全部渡すしかない。

`changes: Partial<Product>` にすれば、`updateProduct(shirt, { priceIncl: 7980 })` と書ける。

**型がコメント(仕様)と合っているか**も、レビューで見るポイント。

</details>
