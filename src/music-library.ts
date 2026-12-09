/// <reference types="vite/client" />

export type Metadata = { title: string; artist: string; artwork?: Blob }
export type Track = { id: string; title: string; artist: string; src: string; art?: string }
export type ImportedTrack = Metadata & { id: string; file: File }

const decoder = new TextDecoder()
const latin = new TextDecoder('windows-1252')
const imageTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
const clean = (value: string) => value.replace(/^\uFEFF/, '').split('\0')[0].trim()
const syncSize = (data: Uint8Array) => data.reduce((size, byte) => size * 128 + (byte & 127), 0)
const byteSize = (data: Uint8Array) => data.reduce((size, byte) => size * 256 + byte, 0)

function decodeText(data: Uint8Array, encoding: number) {
  if (encoding === 1 || encoding === 2) {
    const little = encoding === 1 && data[0] === 255 && data[1] === 254
    return clean(new TextDecoder(little ? 'utf-16le' : 'utf-16be').decode(data))
  }
  return clean((encoding === 3 ? decoder : latin).decode(data))
}

function artwork(data: Uint8Array, legacy: boolean) {
  const mimeEnd = legacy ? 4 : data.indexOf(0, 1)
  if (mimeEnd < 0) return
  const format = decoder.decode(data.subarray(1, mimeEnd)).toLowerCase()
  const type = legacy ? (format === 'jpg' ? 'image/jpeg' : 'image/' + format) : format
  if (!imageTypes.has(type)) return
  const double = data[0] === 1 || data[0] === 2
  const width = double ? 2 : 1
  let start = mimeEnd + (legacy ? 1 : 2)
  while (start + width <= data.length) {
    if (data[start] === 0 && (!double || data[start + 1] === 0)) {
      const bytes = data.slice(start + width)
      if (bytes.length) return new Blob([bytes], { type })
      return
    }
    start += width
  }
}

function removeUnsync(bytes: Uint8Array) {
  const restored = new Uint8Array(bytes.length)
  let length = 0
  for (let i = 0; i < bytes.length; i++) {
    restored[length++] = bytes[i]
    if (bytes[i] === 255 && bytes[i + 1] === 0) i++
  }
  return restored.subarray(0, length)
}

export function titleFromFilename(name: string) {
  return name.replace(/\.mp3$/i, '').replace(/[_-]+/g, ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase())
}

export async function readMP3(file: Blob, filename: string): Promise<Metadata> {
  const metadata: Metadata = { title: '', artist: '' }
  const header = new Uint8Array(await file.slice(0, 10).arrayBuffer())
  const version = header[3]
  const size = syncSize(header.subarray(6))
  if (header.length === 10 && decoder.decode(header.subarray(0, 3)) === 'ID3' && version >= 2 && version <= 4 && size <= Math.min(file.size - 10, 16 * 1024 * 1024) && !(version === 2 && (header[5] & 0x40))) {
    let data = new Uint8Array(await file.slice(10, 10 + size).arrayBuffer())
    const unsync = Boolean(header[5] & 0x80)
    if (version < 4 && unsync) data = removeUnsync(data)
    const legacy = version === 2
    const nameLength = legacy ? 3 : 4
    const frameHeader = legacy ? 6 : 10
    const extended = !legacy && Boolean(header[5] & 0x40)
    let offset = extended ? (version === 4 ? syncSize(data.subarray(0, 4)) : 4 + byteSize(data.subarray(0, 4))) : 0
    while (offset + frameHeader <= data.length && data[offset]) {
      const name = decoder.decode(data.subarray(offset, offset + nameLength))
      const sizeBytes = data.subarray(offset + nameLength, offset + (legacy ? 6 : 8))
      const frameSize = version === 4 ? syncSize(sizeBytes) : byteSize(sizeBytes)
      const flags = legacy ? 0 : data[offset + 9]
      const start = offset + frameHeader
      offset = start + frameSize
      if (offset > data.length) break
      if (!frameSize || (flags & (version === 4 ? 0x0c : 0xe0))) continue
      const extra = version === 4 ? Number(Boolean(flags & 0x40)) + (flags & 1 ? 4 : 0) : 0
      let frame = data.subarray(start + extra, offset)
      if (version === 4 && (unsync || (flags & 2))) frame = removeUnsync(frame)
      if (name === 'TIT2' || name === 'TT2') metadata.title ||= decodeText(frame.subarray(1), frame[0])
      if (name === 'TPE1' || name === 'TP1') metadata.artist ||= decodeText(frame.subarray(1), frame[0])
      if ((name === 'APIC' || name === 'PIC') && frame.length > 4) {
        const typeIndex = legacy ? 4 : frame.indexOf(0, 1) + 1
        if (!metadata.artwork || (typeIndex > 0 && frame[typeIndex] === 3)) {
          metadata.artwork = artwork(frame, legacy) ?? metadata.artwork
        }
      }
    }
  }
  if ((!metadata.title || !metadata.artist) && file.size >= 128) {
    const tail = new Uint8Array(await file.slice(-128).arrayBuffer())
    if (decoder.decode(tail.subarray(0, 3)) === 'TAG') {
      metadata.title ||= clean(latin.decode(tail.subarray(3, 33)))
      metadata.artist ||= clean(latin.decode(tail.subarray(33, 63)))
    }
  }
  metadata.title ||= titleFromFilename(filename) || 'Untitled'
  metadata.artist ||= 'Unknown artist'
  return metadata
}

function openLibrary() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('empire-music-library', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('tracks', { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function loadImports() {
  const db = await openLibrary()
  try {
    return await new Promise<ImportedTrack[]>((resolve, reject) => {
      const request = db.transaction('tracks').objectStore('tracks').getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } finally {
    db.close()
  }
}

export async function saveImports(tracks: ImportedTrack[]) {
  const db = await openLibrary()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('tracks', 'readwrite')
      const store = transaction.objectStore('tracks')
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
      for (const track of tracks) store.add(track)
    })
  } finally {
    db.close()
  }
}

const mp3s = import.meta.glob<string>('./music/*.[mM][pP]3', { eager: true, query: '?url', import: 'default' })

export const builtInTracks: Track[] = Object.entries(mp3s).sort(([a], [b]) => a.localeCompare(b)).map(([path, src]) => {
  const filename = path.split('/').at(-1)!
  return { id: filename.replace(/\.mp3$/i, ''), title: titleFromFilename(filename), artist: 'Unknown artist', src }
})
