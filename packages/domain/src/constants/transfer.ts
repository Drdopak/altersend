import { MAX_FILES_PER_TRANSFER } from '@altersend/core'

export function exceedsFileCountLimit(fileCount: number): boolean {
  return fileCount > MAX_FILES_PER_TRANSFER
}
