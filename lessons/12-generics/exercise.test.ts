// 第12回 演習の採点用テスト。このファイルは書き換えなくてよい
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as ex from './exercise.ts'

const source = readFileSync(new URL('./exercise.ts', import.meta.url), 'utf8')

// 問1が未完成(string[] しか受け取れない)でも型エラーにならないように、型を外して呼ぶ
const firstOf = ex.first as (list: unknown[]) => unknown

describe('第12回 演習', () => {
  it('問1:first(ジェネリック関数)', () => {
    expect(firstOf(['S', 'M'])).toBe('S')
    expect(firstOf([6980, 990])).toBe(6980)
    expect(firstOf([])).toBeUndefined()
    expect(source).toMatch(/function\s+first\s*<\s*T\s*>\s*\(\s*list\s*:\s*(T\s*\[\s*\]|Array\s*<\s*T\s*>)\s*\)\s*:\s*T\s*\|\s*undefined/)
  })

  it('問2:SIZE_LABELS(Record の足りないキー)', () => {
    expect(ex.SIZE_LABELS).toEqual({ S: 'S', M: 'M', L: 'L', F: 'フリー' })
  })

  it('問3:SettingKey(keyof)', () => {
    expect(source).toMatch(/export type SettingKey\s*=\s*keyof\s+Settings\b/)
  })

  it('問4:getSetting の戻り値の型(Settings[K])', () => {
    const s = { taxRate: 10, lastBackupAt: null, pinEnabled: true }
    expect(ex.getSetting(s, 'taxRate')).toBe(10)
    expect(ex.getSetting(s, 'pinEnabled')).toBe(true)
    expect(source).toMatch(/getSetting\s*<[^>]*>\s*\([^)]*\)\s*:\s*Settings\s*\[\s*K\s*\]/)
  })

  it('問5:予想する', () => {
    expect([...ex.q5].sort()).toEqual(['B', 'D', 'E'])
  })

  it('問6:updateProduct(レビュー目線:変えたい項目だけ渡せる型)', () => {
    const shirt = { id: 'p1', name: 'シャツ', priceIncl: 6980 }
    const changes = { priceIncl: 7980 } as Parameters<typeof ex.updateProduct>[1]
    expect(ex.updateProduct(shirt, changes)).toEqual({ id: 'p1', name: 'シャツ', priceIncl: 7980 })
    expect(shirt.priceIncl).toBe(6980)
    expect(source).toMatch(/changes\s*:\s*Partial\s*<\s*Product\s*>/)
  })
})
