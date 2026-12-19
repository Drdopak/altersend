import React from 'react'
import { useConnectingStatus } from '@altersend/domain'
import { useTranslation } from '@altersend/locales'
import ConnectingSvg from '../../../../../../assets/connecting.svg'
import { ReceiveStatusView } from './ReceiveStatusView'

export function ReceiveConnectingView() {
  const { t } = useTranslation(['receive'])
  const status = useConnectingStatus(t)

  return (
    <ReceiveStatusView
      status={status}
      illustration={<ConnectingSvg width='100%' height='100%' />}
      aspectRatio={960 / 418.531}
      illustrationWidth='70%'
    />
  )
}
