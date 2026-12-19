import { describe, expect, it } from 'vitest'
import { MAX_FILES_PER_TRANSFER } from '@altersend/core'
import { exceedsFileCountLimit } from './transfer'

describe('file count limit', () => {
  it('allows up to the maximum files per transfer', () => {
    expect(exceedsFileCountLimit(0)).toBe(false)
    expect(exceedsFileCountLimit(MAX_FILES_PER_TRANSFER)).toBe(false)
  })

  it('flags transfers above the maximum files per transfer', () => {
    expect(exceedsFileCountLimit(MAX_FILES_PER_TRANSFER + 1)).toBe(true)
  })
})
