import { Button } from '@altersend/components'
import { DownloadIcon, PlayIcon } from '@altersend/components/icons'
import { useTranslation } from '@altersend/locales'
import { bridgeApi } from '../../api/bridgeApi'
import { useToast } from '../../components/Toast'
import { isAskEveryTime } from '../../lifecycle/downloadLocationStorage'
import { ReceiveFileList } from './ReceiveFileList'
import {
  clearSession,
  getPrimaryDownloadLabel,
  useReceiveActions,
  useReceiveDownloads,
  type ReceiveFileOffer
} from '@altersend/domain'

function toSafeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? ''
  return base.replace(/\0/g, '').trim() || 'file'
}

export function ReceiveConnectedView() {
  const { t } = useTranslation(['receive', 'common', 'errors'])
  const toast = useToast()
  const downloads = useReceiveDownloads()
  const actions = useReceiveActions(downloads)

  const downloadWithDialog = async (offers: ReceiveFileOffer[]) => {
    const isSingleLooseFile =
      offers.length === 1 &&
      downloads.rows.some((row) => row.kind === 'file' && row.offer.id === offers[0].id)

    if (isSingleLooseFile) {
      const selected = await bridgeApi.pickSaveFile(toSafeFileName(offers[0].name))
      if (!selected?.path) return

      await actions.replaceWith(offers[0], selected.path)
      return
    }

    const selectedDirectory = await bridgeApi.pickDirectory()
    if (!selectedDirectory) return

    await actions.downloadInto(selectedDirectory, offers)
  }

  const download = async (offers: ReceiveFileOffer[]) => {
    if (offers.length === 0 || downloads.isDownloading) return

    try {
      if (isAskEveryTime()) {
        await downloadWithDialog(offers)
        return
      }

      const folder = await bridgeApi.getDownloadFolder()
      if (!folder) {
        await downloadWithDialog(offers)
        return
      }

      await actions.downloadInto(folder, offers)
    } catch (error) {
      console.error('ReceiveConnectedView: download failed', error)
      toast.show({ title: t('errors:transfer.downloadFailed'), variant: 'error' })
    }
  }

  const renderPrimary = () => {
    const action = downloads.primaryAction
    if (!action) return null

    return (
      <Button
        disabled={action === 'downloading'}
        icon={action === 'resume-all' ? <PlayIcon size={14} /> : <DownloadIcon size={14} />}
        loading={action === 'downloading'}
        onClick={() =>
          (action === 'resume-all' ? actions.resumeAll() : download(downloads.pendingOffers)).catch(
            console.error
          )
        }
        size='sm'
        variant={action === 'downloading' ? 'secondary' : 'primary'}
      >
        {getPrimaryDownloadLabel(t, action, {
          percent: downloads.totals.percent,
          totalBytes: downloads.totals.totalBytes
        })}
      </Button>
    )
  }

  return (
    <ReceiveFileList
      footer={
        <>
          <Button onClick={clearSession} size='sm' variant='secondary'>
            {t('common:actions.endSession')}
          </Button>
          {renderPrimary()}
        </>
      }
    />
  )
}
