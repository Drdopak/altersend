import './sodium-patch'
import b4a from 'b4a'
import crypto from 'hypercore-crypto'
import { connectErrorCode, findPeers, openRelay, relayReady, relayUrls } from './relay'
import { waitForOffers } from './session'
import type { ConnectHandlers, Connection, Peer } from './types'

export { connectErrorCode } from './relay'
export type { ConnectHandlers, Connection } from './types'

async function connectToSender(
  peers: Peer[],
  attempt: (peer: Peer) => Promise<Connection>
): Promise<Connection> {
  let lastError: unknown = new Error('senderNotFound')
  for (const peer of peers) {
    try {
      return await attempt(peer)
    } catch (err) {
      if (connectErrorCode(err) === 'nothingShared') throw err
      lastError = err
    }
  }
  throw lastError
}

export async function connect(
  code: string,
  handlers: ConnectHandlers,
  signal?: AbortSignal
): Promise<Connection> {
  const throwIfAborted = () => {
    if (signal?.aborted) throw new DOMException('Connect cancelled', 'AbortError')
  }
  throwIfAborted()

  const topicHex = code.trim()
  const discovery = crypto.discoveryKey(b4a.from(topicHex, 'hex'))
  const urls = relayUrls()
  const tried = new Set<string>()
  let lastError: unknown = new Error('relayUnreachable')

  while (tried.size < urls.length) {
    throwIfAborted()
    handlers.onStatus?.('relay')
    const remaining = urls.filter((candidate) => !tried.has(candidate))
    const { dht, teardown, url, cid } = await openRelay(remaining)
    tried.add(url)
    const onAbort = () => teardown()
    signal?.addEventListener('abort', onAbort, { once: true })

    try {
      throwIfAborted()
      await relayReady(dht)
      throwIfAborted()

      handlers.onStatus?.('finding')
      const peers = await findPeers(dht, discovery)
      throwIfAborted()

      return await connectToSender(peers, (peer) =>
        waitForOffers(dht, peer, topicHex, teardown, handlers, { cid, host: url })
      )
    } catch (err) {
      teardown()
      if (signal?.aborted) throw err
      lastError = err
      if (tried.size < urls.length) console.warn('Relay attempt failed, trying next', url, err)
    } finally {
      signal?.removeEventListener('abort', onAbort)
    }
  }

  throw lastError
}
