import { StatusState } from '@altersend/components'
import { useConnectingStatus } from '@altersend/domain'
import { useTranslation } from '@altersend/locales'

export function ReceiveConnectingView() {
  const { t } = useTranslation(['receive'])
  const status = useConnectingStatus(t)

  return (
    <div className='flex h-full items-center justify-center'>
      <StatusState {...status} />
    </div>
  )
}
