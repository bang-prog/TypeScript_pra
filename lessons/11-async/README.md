# 第11回 非同期処理

**この回のゴール:** `db/catalog.ts` の `addCategory`(カテゴリーを追加する関数)と `db/closings.ts` の `dayTotals` を読んで、`async`・`await`・`Promise.all`・`db.transaction` が何をしているかがわかる。

```ts
export async function addCategory(db: AppDB, name: string): Promise<string> {
  const clean = cleanName(name, 'カテゴリー名')
  return db.transaction('rw', db.categories, async () => {
    const all = await db.categories.toArray()
    if (all.some((c) => c.name === clean)) throw new ValidationError(`カテゴリー「${clean}」はすでにあります`)
    const id = newId()
    const sortOrder = Math.max(0, ...all.map((c) => c.sortOrder)) + 1
    await db.categories.add({ id, name: clean, sortOrder, createdAt: nowIso() })
    return id
  })
}
```

tyoubo の `db/` のファイルは、**ほぼ全部の関数が `async`** です。データベースを読み書きするからです。

---

## 1. なぜ「非同期」が必要なのか

データベースの読み書きには、少し時間がかかります(人間には一瞬でも、プログラムにとっては長い時間です)。

JavaScript は、その間ずっと止まって待つことはしません。止まると、画面のボタンも反応しなくなってしまうからです。代わりに、**「あとで結果を渡します」という引換券**をすぐに返します。この引換券が **`Promise`** です。

```
db.categories.toArray() を呼ぶ
  → すぐに Promise(引換券)が返る
  → しばらくして、カテゴリーの配列ができあがる
```

Python の `asyncio` を使ったことがあれば、**書き方はほぼ同じ**です(`async def` / `await`)。

## 2. `Promise<T>`:あとで T が届く

```ts
export async function addCategory(db: AppDB, name: string): Promise<string> {
```

戻り値の型 `Promise<string>` は、「**あとで `string` が届く引換券**」という意味です。`addCategory` は、作ったカテゴリーの `id`(文字列)を、あとで届けます。

| 戻り値の型 | 意味 |
|---|---|
| `Promise<string>` | あとで文字列が届く |
| `Promise<void>` | あとで「終わった」という知らせだけが届く(中身はない) |
| `Promise<Product \| undefined>` | あとで商品か `undefined` が届く |

`<>` の中が、**本当に届くものの型**です。読むときは `Promise< >` を外して考えると、普通の関数と同じように読めます。

## 3. `async` と `await`

```ts
async function 関数名() {
  const all = await db.categories.toArray()   // 届くまで待って、中身を all に入れる
  ...
}
```

- `await` は「**引換券の中身が届くまで待つ**」です。`await` の結果は、`Promise` ではなく中身(ここではカテゴリーの配列)です。
- `await` は、**`async` が付いた関数の中でだけ**使えます。
- `async` が付いた関数は、必ず `Promise` を返します。中で `return id` と書けば、`Promise<string>` になります。

> **読むときのコツ:** `await` は、ほぼ「**ここで結果が出るまで待つ**」と読めば十分です。`async` / `await` があっても、上から順番に読めば、普通の関数と同じように読めます。

### `await` を書き忘れるとどうなるか

```ts
const all = db.categories.toArray()   // ❌ await がない
all.some((c) => ...)                  // 型エラー:all は配列ではなく Promise
```

これは TypeScript が気づいてくれます。困るのは、**結果を使わない呼び出し**で書き忘れたときです。

```ts
db.categories.add({ ... })   // ❌ await がない。でも型エラーにならない
return id
```

追加が終わる前に `return` してしまいます。追加に失敗しても、そのエラーは誰にも受け止められません。

> **レビューで効くポイント:** `db.xxx.add(...)`・`update(...)`・`delete(...)` や、自分で作った `async` 関数の呼び出しの前に、**`await` が付いているか**を見ます。付いていないと、「保存できたつもりで、実は失敗していた」というバグになります。型エラーにならないので、目で見るしかありません。

## 4. エラーと `async`

`async` 関数の中で `throw` すると、そのエラーは `await` した側に届きます。なので、第9回の `try` / `catch` がそのまま使えます。

```ts
// pages/RegisterPage.tsx の confirmSale(第9回で読んだもの)
try {
  const sale = await createSale(db, { ... })   // createSale の中で throw されると…
  dispatch({ type: 'clear' })
} catch (e) {
  setPayError(userMessage(e))                  // …ここで受け止められる
}
```

**ただし、`await` が付いているときだけ**です。`await` がないと、エラーが届く前に `try` を抜けてしまい、`catch` で受け止められません。

## 5. `Promise.all`:まとめて待つ

```ts
// db/closings.ts の dayTotals
const [sales, refunds] = await Promise.all([
  db.sales.where('businessDate').equals(businessDate).toArray(),
  db.refunds.where('businessDate').equals(businessDate).toArray(),
])
```

`Promise.all([A, B])` は、「A と B を**同時に始めて、両方届くまで待つ**」です。結果は `[Aの中身, Bの中身]` の配列なので、第10回の配列の分割代入で取り出しています。Python の `asyncio.gather` です。

1つずつ `await` しても結果は同じですが、`Promise.all` のほうが早く終わります。

```ts
// 1つずつ:売上を読み終わってから、返金を読み始める
const sales = await 売上を読む
const refunds = await 返金を読む
```

## 6. トランザクション:全部やるか、全部やらないか

```ts
return db.transaction('rw', db.categories, async () => {
  // この中の読み書きは、ひとまとまり
})
```

`db.transaction` は、**中の読み書きを「ひとまとまり」にする**仕組みです。Dexie(tyoubo が使っているデータベースのライブラリ)の機能です(第20回で詳しく)。

- `'rw'` は「読み書きする」(`'r'` なら読むだけ)
- 次に、使うテーブル(`db.categories` など)を並べる
- 最後の `async () => { ... }` の中が、ひとまとまりの処理

**途中でエラーになったら、それまでの書き込みが全部取り消されます。**

会計の保存(`db/sales.ts` の `createSale`)で考えてみます。会計を保存するときは、次の3つを書き込みます。

1. 会計(合計・お預かり・お釣り)
2. 明細(どの商品を何点)
3. 在庫を減らす

もし、1と2を書いたあとで3が失敗したらどうなるでしょう。会計は記録されたのに在庫が減っていない、という**食い違ったデータ**が残ってしまいます。トランザクションの中なら、3が失敗すると1と2も取り消されて、「何も起きなかった」状態に戻ります。

もう1つの役目は、**読んでから書くまでの間に、ほかの処理が割り込まない**ようにすることです。`addCategory` は「同じ名前がないか読む → なければ書く」をひとまとまりにしています。

> **レビューで効くポイント:** 「**一緒に成功しないと困る書き込み**」が、同じ `db.transaction` の中に入っているかを見ます。また、トランザクションの最初の `db.categories, db.products` などの一覧に、中で使っているテーブルが全部入っているかも確認します(入っていないとエラーになります)。

## 7. `void` を付けた呼び出し

```ts
// RegisterPage.tsx
onConfirm={() => void confirmSale(0)}
```

`void` を前に付けると、「**この `Promise` は待たない(結果を使わない)と分かってやっている**」という印になります。ボタンを押したときは、画面の処理を止めずに保存を始めたいからです。`confirmSale` の中で `try` / `catch` しているので、エラーはそこで受け止められます。

---

## やってみる

```bash
node lessons/11-async/examples.ts
```

時間のかかる処理を `setTimeout`(第2回で出てきた「あとで実行」)でまねしています。表示される順番に注目してください。

→ [quiz.md](quiz.md) → [exercise.ts](exercise.ts)(採点:`npm run check 11`)

## tyoubo を読む

[../../../tyoubo/src/db/catalog.ts](../../../tyoubo/src/db/catalog.ts) の `addCategory` と `deleteCategory` を開いて答えてください。

1. `addCategory` の戻り値の型 `Promise<string>` は、あとで何が届くという意味ですか?
2. `addCategory` の中で `await` が付いている行はどれですか?それぞれ何を待っていますか?
3. `deleteCategory` のトランザクションには、`db.categories` と `db.products` の2つが並んでいます。なぜ `db.products` も必要なのでしょう?

[../../../tyoubo/src/db/closings.ts](../../../tyoubo/src/db/closings.ts) の `dayTotals` を開いてください。

4. `Promise.all` で、何と何を同時に読んでいますか?
5. 読んだあとの計算(`salesSum` や `filter`)には `await` が付いていません。なぜでしょう?

<details>
<summary>答え</summary>

1. 新しく作ったカテゴリーの `id`(文字列)。関数の最後で `return id` している。
2. `await db.categories.toArray()`(登録済みのカテゴリーを全部読むのを待つ)と、`await db.categories.add(...)`(新しいカテゴリーを書き込むのを待つ)。
3. 削除する前に、そのカテゴリーに商品が登録されていないかを `db.products` で数えているから。数えてから削除するまでの間に、別の処理で商品が追加されないように、両方のテーブルをひとまとまりにしている。
4. その日の売上(`db.sales`)と、その日の返金(`db.refunds`)。
5. もう読み終わった配列を、手元で計算しているだけだから。データベースを読み書きしない処理は時間がかからないので、`await` は要らない(`reduce` や `filter` は第4回の普通の配列メソッド)。

</details>
