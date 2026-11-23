// 第11回 演習の採点用テスト。このファイルは書き換えなくてよい
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as ex from './exercise.ts'
import { wait } from './shop.ts'

const source = readFileSync(new URL('./exercise.ts', import.meta.url), 'utf8')

/** export function 名前(...) { ... } の中身を取り出す(次の export まで) */
const bodyOf = (name: string) =>
  source.split(new RegExp(`export\\s+(async\\s+)?function\\s+${name}\\b`))[2]?.split(/\nexport /)[0] ?? ''

describe('第11回 演習', () => {
  it('問1:productName(async / await)', async () => {
    expect(await ex.productName('p1')).toBe('シャツ')
    expect(await ex.productName('zzz')).toBe('(なし)')
    expect(source).toMatch(/export\s+async\s+function\s+productName\s*\([^)]*\)\s*:\s*Promise\s*<\s*string\s*>/)
    expect(bodyOf('productName')).toMatch(/await\s+getProduct\s*\(/)
  })

  it('問2:priceOf の戻り値の型', async () => {
    expect(await ex.priceOf('p2')).toBe(9800)
    expect(source).toMatch(/priceOf\s*\([^)]*\)\s*:\s*Promise\s*<\s*number\s*>/)
  })

  it('問3:totalStock(Promise.all)', async () => {
    expect(await ex.totalStock(['v1', 'v3'])).toBe(8)
    expect(await ex.totalStock(['v1', 'v2', 'v3'])).toBe(8)
    expect(await ex.totalStock([])).toBe(0)
    expect(bodyOf('totalStock')).toMatch(/Promise\.all\s*\(/)
  })

  it('問4:safeProductName(try / catch と await)', async () => {
    expect(await ex.safeProductName('p2')).toBe('デニム')
    expect(await ex.safeProductName('zzz')).toBe('(読み込めません)')
    expect(bodyOf('safeProductName')).toMatch(/\btry\s*\{/)
  })

  it('問5:予想する', () => {
    expect(ex.q5_1).toEqual(['A', 'C', 'B', 'D'])
    expect(ex.q5_2).toBe('Promise')
  })

  it('問6:runSave(レビュー目線:保存が終わってから false に戻す)', async () => {
    const state: ex.SaveState = { saving: false }
    let savingAtEnd: boolean | undefined
    await ex.runSave(state, async () => {
      await wait(10)
      savingAtEnd = state.saving
    })
    expect(savingAtEnd, '保存の最後の時点で saving が true のはず').toBe(true)
    expect(state.saving).toBe(false)
  })
})
