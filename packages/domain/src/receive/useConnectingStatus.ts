import type { Translate } from '../i18n'
import { useTransferStore } from '../transfer/store'
import { getConnectingStatus, type ConnectStatus } from './pageUi'

export function useConnectingStatus(t: Translate): ConnectStatus {
  const relayBusy = useTransferStore((s) => s.relayBusy)
  const stage = useTransferStore((s) => s.connectStage)
  const reason = useTransferStore((s) => s.connectReason)
  const peerCount = useTransferStore((s) => s.peerCount)

  return getConnectingStatus(t, { relayBusy, stage, reason, peerCount })
}
