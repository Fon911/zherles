import { describe, it, expect } from 'vitest'
import { pickPaths } from '../src/logic/pickPaths.js'

describe('pickPaths: where and when points matter', () => {
  it('when: after11 lifts the path you can study after 11th grade', () => {
    const paths = [
      { id: 'A', order: 1, tags: [], workStyles: [], levels: ['after9'] },
      { id: 'B', order: 2, tags: [], workStyles: [], levels: ['after11'] },
    ]
    const result = pickPaths({ likes: [], when: 'after11' }, paths, new Set())
    expect(result[0].id).toBe('B')
  })

  it('where: computer lifts the path at a computer', () => {
    const paths = [
      { id: 'A', order: 1, tags: [], workStyles: ['people'], levels: [] },
      { id: 'B', order: 2, tags: [], workStyles: ['computer'], levels: [] },
    ]
    const result = pickPaths({ likes: [], where: 'computer' }, paths, new Set())
    expect(result[0].id).toBe('B')
  })
})
