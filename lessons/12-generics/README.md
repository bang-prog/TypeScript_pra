# 第12回 ジェネリクスと型の道具

**この回のゴール:** `db/settings.ts`(アプリの設定の読み書き)と、`db/types.ts` の `DenominationCounts`(レジ締めの金種ごとの枚数)の型を読んで、何を表しているかがわかる。

```ts
export type SettingKey = keyof Settings

export async function getSetting<K extends SettingKey>(db: AppDB, key: K): Promise<Settings[K]> { ... }

export type DenominationCounts = Partial<Record<'10000' | '5000' | ... | '1', number>>
```

**型のための書き方が一番たくさん出てくる回です。** 全部を書けるようになる必要はありません。「見たら、何の型かがわかる」を目指します。

---

## 1. `<>` は「型の引数」

もう何度も見ています。

```ts
Promise<string>              // 中身が string の Promise(第11回)
Map<string, number>          // キーが string、値が number の Map(第10回)
EntityTable<Category, 'id'>  // Category を入れるテーブル。主キーは id(db/db.ts)
```

`<>` の中は、「**何を入れる箱なのか**」を指定しています。関数の `( )` に値を渡すのと同じように、`< >` には**型**を渡します。

Python の型ヒントでいう `list[str]` や `dict[str, int]` の `[ ]` と同じです。

`string[]` は `Array<string>` の短い書き方です。

## 2. ジェネリック関数 `<T>`:型を後から決める関数

```ts
// db/history.ts の groupBy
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
```

`<T>` の `T` は、「**呼ぶときに決まる型**」の仮の名前です(Type の T)。

```ts
groupBy(sales, (s) => s.businessDate)     // T は Sale になる → Map<string, Sale[]>
groupBy(refunds, (r) => r.businessDate)   // T は Refund になる → Map<string, Refund[]>
```

売上でも返金でも、同じ関数で「日付ごとにまとめる」ことができます。しかも、結果の型がちゃんと `Sale[]` や `Refund[]` になります。`T` は、渡した配列を見て TypeScript が自動で決めてくれます。

Python の `TypeVar('T')` と同じ考え方です。

> **読むときのコツ:** `<T>` が付いた関数は、「**T のところに、渡したものの型が入る**」と読む。`T` を具体的な型(`Sale` など)に置き換えて読むと、普通の関数と同じです。

## 3. `keyof`:項目名のどれか

```ts
export type Settings = {
  taxRate: number
  lastFloat: number
  lastBackupAt: string | null
  ...
}

export type SettingKey = keyof Settings
```

`keyof Settings` は「**`Settings` の項目名のどれか**」という型です。

```ts
SettingKey  =  'taxRate' | 'lastFloat' | 'lastBackupAt' | ...
```

第7回のリテラル型のユニオンを、項目の一覧から自動で作ってくれます。`Settings` に項目を足すと、`SettingKey` にも自動で増えます。

## 4. `T[K]`:その項目の型

```ts
Settings['taxRate']        // number
Settings['lastBackupAt']   // string | null
```

`型['項目名']` は「**その項目の型**」です。値の `settings['taxRate']`(その項目の値)と同じ書き方を、型でもできます。

## 5. `extends` で「この中から」と制限する

いよいよ `getSetting` です。

```ts
export async function getSetting<K extends SettingKey>(db: AppDB, key: K): Promise<Settings[K]> {
```

分けて読みます。

| 部分 | 意味 |
|---|---|
| `<K extends SettingKey>` | `K` は、`SettingKey`(設定の項目名)のどれか |
| `key: K` | 引数 `key` の型は `K` |
| `Promise<Settings[K]>` | あとで、`K` という項目の型の値が届く |

`extends` は第9回のクラスでも出てきましたが、ここでは「**この中から選ぶ**」という制限の意味です。

使う側ではこうなります。

```ts
const rate = await getSetting(db, 'taxRate')         // K は 'taxRate' → rate は number
const at = await getSetting(db, 'lastBackupAt')      // K は 'lastBackupAt' → at は string | null
await getSetting(db, 'taxrate')                      // ❌ 型エラー(そんな項目はない)
await setSetting(db, 'taxRate', '10')                // ❌ 型エラー(税率は number)
```

**1つの関数なのに、項目ごとに正しい型が返ってきます。** 項目名の打ち間違いや、値の型の間違いを、実行前に見つけてくれます。

## 6. 型の道具:`Record`・`Partial`・`Readonly`

TypeScript には、型から型を作る道具が最初から用意されています。

### `Record<K, V>`:全部のキーに値がある表

```ts
// lib/payment.ts
export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: '現金',
  card: 'クレジットカード',
  emoney: '電子マネー',
  qr: 'QRコード',
}
```

`Record<PaymentMethod, string>` は「**`PaymentMethod` の全部をキーに持ち、値が `string` のオブジェクト**」です。

**キーが1つでも足りないと型エラー**になります。支払い方法を増やしたのに表示名を書き忘れる、というミスを防げます。

### `Partial<T>`:全部の項目を省略できるようにする

```ts
// db/types.ts
export type DenominationCounts = Partial<Record<'10000' | '5000' | ... | '1', number>>
```

内側から読みます。

1. `Record<'10000' | ... | '1', number>` … 金種ごとに枚数(数値)がある表
2. `Partial< >` … その項目を全部、省略できるようにする(全部に `?` を付けるのと同じ)

つまり「**金種ごとの枚数。入力していない金種は書かなくてよい**」です。第5回で読んだ `counts[d.key] ?? 0` は、書いていない金種を 0 枚として扱うためでした。

### `Readonly<T>`:書き換えられないようにする

```ts
// db/settings.ts
export const DEFAULT_SETTINGS: Readonly<Settings> = { taxRate: 10, ... }
```

全部の項目を書き換え禁止にします。「まだ保存していない設定の値」は、うっかり書き換えると困るからです。

| 道具 | 意味 |
|---|---|
| `Record<K, V>` | K の全部をキーに持ち、値が V |
| `Partial<T>` | T の全部の項目を省略可能に |
| `Readonly<T>` | T の全部の項目を書き換え禁止に |

### 第7回の宿題:`(typeof X)[number]`

```ts
export const PAYMENT_METHODS = ['cash', 'card', 'emoney', 'qr'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]
```

- `typeof PAYMENT_METHODS` … **値**(配列)から、その**型**を取り出す(`readonly ['cash', 'card', 'emoney', 'qr']`)
- `[number]` … 「何番目でもいいから、中身1つの型」(4節の `T[K]` の、番号版)

合わせて、「配列の中身のどれか」= `'cash' | 'card' | 'emoney' | 'qr'` になります。

## 7. マップ型(読めればよい)

```ts
// db/settings.ts
export type SettingRow = { [K in SettingKey]: { key: K; value: Settings[K] } }[SettingKey]
```

`[K in SettingKey]` は、「**`SettingKey` の1つ1つについて**」という、型の `for` のようなものです。全体で、次のユニオン型を作っています。

```ts
| { key: 'taxRate'; value: number }
| { key: 'lastFloat'; value: number }
| { key: 'lastBackupAt'; value: string | null }
| ...
```

「**キーと値の型が必ず対応している1行**」という型です(コメントにもそう書いてあります)。データベースに `{ key: 'taxRate', value: 'abc' }` のような行を書けないようにしています。

ここは**書けなくて大丈夫**です。コメントを読んで「何のための型か」がわかれば十分です。

> **レビューで効くポイント:** 型の道具を使った差分では、**型が守ってくれる範囲と、守ってくれない範囲**を意識します。たとえば `getSetting` の中には `row.value as Settings[K]`(第10回の `as`)があります。データベースに古い形のデータが残っていても、TypeScript は気づけません。`as` があるところは、型の安全が途切れているところです。

---

## やってみる

```bash
node lessons/12-generics/examples.ts
```

型の多くは、実行すると消えます(第1回)。`examples.ts` では、VS Code で変数にマウスを乗せて、**どんな型になっているか**も確かめてください。

→ [quiz.md](quiz.md) → [exercise.ts](exercise.ts)(採点:`npm run check 12`)

## tyoubo を読む

[../../../tyoubo/src/db/settings.ts](../../../tyoubo/src/db/settings.ts) を開いて答えてください。

1. `SettingKey` は、どんな文字列のユニオン型になりますか?3つ挙げてください。
2. `getSetting(db, 'pinEnabled')` は、あとで何の型の値を届けますか?
3. `markExported` の中で、`getSetting(db, 'exportedMonths')` の結果 `current` の型は何ですか?なぜ `[...current, ...months]` と書けるのでしょう?

[../../../tyoubo/src/lib/payment.ts](../../../tyoubo/src/lib/payment.ts) を開いてください。

4. `PAYMENT_LABELS` と `PAYMENT_SHORT_LABELS` から `qr: ...` の行を消すと、どうなりますか?
5. `PAYMENT_METHODS` に `'giftcard'` を足したら、ほかにどこを直す必要がありますか?(TypeScript がエラーで教えてくれるところ)

<details>
<summary>答え</summary>

1. `'taxRate'`・`'lastFloat'`・`'lastBackupAt'`・`'exportedMonths'`・`'purgedMonths'`・`'pinEnabled'`・`'pinHash'`・`'pinSalt'`・`'recoveryHash'` のどれか。
2. `boolean`(`Settings['pinEnabled']` が `boolean` だから)。
3. `string[]`(`Settings['exportedMonths']` が `string[]` だから)。配列なので、第10回の `...` で広げられる。
4. 型エラーになる。`Record<PaymentMethod, string>` は `PaymentMethod` の全部のキーが必要なので、`qr` が足りないと教えてくれる。
5. `PAYMENT_LABELS` と `PAYMENT_SHORT_LABELS` に `giftcard: ...` を足す必要がある(足さないと型エラー)。`PaymentMethod` は `PAYMENT_METHODS` から自動で作られるので、型の側は直さなくてよい。

</details>
