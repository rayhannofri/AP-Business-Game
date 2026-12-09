import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { setInternalMusicPlaying } from './audio'
import { builtInTracks, loadImports, readMP3, saveImports, type ImportedTrack, type Track } from './music-library'
import './music-player.css'

type Playlist = { id: string; name: string; tracks: string[] }
type Preferences = {
 volume: number; expanded: boolean; track: string; position: number
 shuffle: boolean; repeat: 'off' | 'all' | 'one'; playlist: string; playlists: Playlist[]
}
const key = 'empire-music-player-v1'
const defaults: Preferences = {
 volume: .62, expanded: false, track: builtInTracks[0]?.id ?? '', position: 0,
 shuffle: false, repeat: 'off', playlist: 'all', playlists: [],
}

function loadPreferences(): Preferences {
 try {
  const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Preferences> | null
  if (!saved) return defaults
  const playlists = Array.isArray(saved.playlists) ? saved.playlists.filter(
   list => list && typeof list.id === 'string' && typeof list.name === 'string' && Array.isArray(list.tracks),
  ) : []
  return {
   volume: typeof saved.volume === 'number' ? Math.max(0, Math.min(1, saved.volume)) : defaults.volume,
   expanded: saved.expanded === true,
   track: typeof saved.track === 'string' ? saved.track : defaults.track,
   position: typeof saved.position === 'number' ? Math.max(0, saved.position) : 0,
   shuffle: saved.shuffle === true,
   repeat: saved.repeat === 'one' || saved.repeat === 'all' ? saved.repeat : 'off',
   playlist: saved.playlist && (['all', 'built-in', 'imported'].includes(saved.playlist) || playlists.some(p => p.id === saved.playlist)) ? saved.playlist : 'all',
   playlists,
  }
 } catch {
  return defaults
 }
}

function toLocalTrack(record: ImportedTrack, createUrl: (blob: Blob) => string): Track {
 return {
  id: record.id, title: record.title, artist: record.artist, src: createUrl(record.file),
  art: record.artwork && createUrl(record.artwork),
 }
}

function artworkColor(image: HTMLImageElement) {
 const canvas = document.createElement('canvas')
 canvas.width = canvas.height = 12
 const context = canvas.getContext('2d')
 if (!context) return
 context.drawImage(image, 0, 0, 12, 12)
 const { data } = context.getImageData(0, 0, 12, 12)
 let red = 0, green = 0, blue = 0, weight = 0
 for (let i = 0; i < data.length; i += 4) {
  const saturation = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2])
  const prominence = (data[i + 3] / 255) * (1 + saturation / 45)
  red += data[i] * prominence
  green += data[i + 1] * prominence
  blue += data[i + 2] * prominence
  weight += prominence
 }
 if (weight) return `rgb(${Math.round(red / weight)} ${Math.round(green / weight)} ${Math.round(blue / weight)})`
}

function shuffleRank(id: string, seed: number) {
 let hash = seed
 for (const letter of id) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619)
 hash ^= hash >>> 16
 return Math.imul(hash, 0x45d9f3b) >>> 0
}

function timestamp(seconds:number){
 if(!Number.isFinite(seconds)||seconds<0)return '0:00'
 const whole=Math.floor(seconds)
 return `${Math.floor(whole/60)}:${String(whole%60).padStart(2,'0')}`
}

const symbols={
 previous:'M7 4v16M19 4 9 12l10 8Z',
 next:'M17 4v16M5 4l10 8-10 8Z',
 play:'M8 4l12 8-12 8Z',
 pause:'M9 5v14m6-14v14',
 volume:'M3 9v6h4l5 4V5L7 9Zm13 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',
 vinyl:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 7a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM5.5 11a7 7 0 0 1 5.5-5.5',
 collapse:'m6 15 6-6 6 6',
}
function Icon({name}:{name:keyof typeof symbols}){
 return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={symbols[name]}/></svg>
}

export function MusicDock(){
 return <div data-music-dock="true"/>
}

export function MusicPlayer() {
 const [prefs, setPrefs] = useState(loadPreferences)
 const [builtIn, setBuiltIn] = useState(builtInTracks)
 const [local, setLocal] = useState<Track[]>([])
 const [importsReady, setImportsReady] = useState(false)
 const [playing, setPlaying] = useState(false)
 const [duration, setDuration] = useState(0)
 const [position, setPosition] = useState(prefs.position)
 const [dock, setDock] = useState<HTMLElement | null>(null)
 const [status, setStatus] = useState('')
 const [libraryOpen, setLibraryOpen] = useState(false)
 const [playlistName, setPlaylistName] = useState('')
 const [playlistDestination, setPlaylistDestination] = useState('')
 const [importing, setImporting] = useState(false)
 const [dragging, setDragging] = useState(false)
 const [palette, setPalette] = useState<{ art: string; color: string }>()
 const [shuffleSeed, setShuffleSeed] = useState(() => Math.floor(Math.random() * 2 ** 32))
 const concertAudio = useRef(false)
 const resumeAfterConcert = useRef(false)
 const audio = useRef<HTMLAudioElement>(null)
 const positionRef = useRef(prefs.position)
 const resumePosition = useRef(prefs.position)
 const localUrls = useRef(new Set<string>())
 const library = [...builtIn, ...local]
 const track = library.find(item => item.id === prefs.track) ?? (importsReady ? library[0] : undefined)
 const playlist = prefs.playlists.find(item => item.id === prefs.playlist)
 const visibleTracks = playlist
  ? playlist.tracks.flatMap(id => library.filter(item => item.id === id))
  : prefs.playlist === 'built-in' ? builtIn : prefs.playlist === 'imported' ? local : library
 const queue = prefs.shuffle
  ? [...visibleTracks].sort((a, b) => shuffleRank(a.id, shuffleSeed) - shuffleRank(b.id, shuffleSeed))
  : visibleTracks
 const destination = prefs.playlists.find(item => item.id === playlistDestination) ?? prefs.playlists[0]
 const accent = palette && palette.art === track?.art ? palette.color : '#b7a588'

 useEffect(()=>{
  const open=()=>{setPrefs(current=>({...current,expanded:true}));setLibraryOpen(true)}
  window.addEventListener('empire-open-music-library',open)
  return ()=>window.removeEventListener('empire-open-music-library',open)
 },[])

 useEffect(() => {
  const update = () => setDock(document.querySelector<HTMLElement>('dialog[open] [data-music-dock]') ?? document.querySelector<HTMLElement>('header [data-music-dock]'))
  const observer = new MutationObserver(update)
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] })
  update()
  return () => observer.disconnect()
 }, [])

 function createUrl(blob: Blob) {
  const url = URL.createObjectURL(blob)
  localUrls.current.add(url)
  return url
 }

 useEffect(() => {
  let active = true
  const urls = localUrls.current
  const controller = new AbortController()
  void loadImports().then(records => {
   if (active) setLocal(tracks => [...records.filter(record => !tracks.some(track => track.id === record.id)).map(record => toLocalTrack(record, createUrl)), ...tracks])
  }).catch(() => {
   if (active) setStatus('This browser could not open your local music library.')
  }).finally(() => {
   if (active) setImportsReady(true)
  })
  for (const item of builtInTracks) {
   void fetch(item.src, { signal: controller.signal }).then(response => {
    if (!response.ok) throw new Error('MP3 could not load')
    return response.blob()
   }).then(blob => readMP3(blob, item.id)).then(metadata => {
    if (!active) return
    const art = metadata.artwork && createUrl(metadata.artwork)
    setBuiltIn(tracks => tracks.map(track => track.id === item.id
     ? { ...track, title: metadata.title, artist: metadata.artist, art }
     : track))
   }).catch(() => { /* The filename remains available if tags cannot be read. */ })
  }
  return () => {
   active = false
   controller.abort()
   for (const url of urls) URL.revokeObjectURL(url)
   urls.clear()
   setInternalMusicPlaying(false)
  }
 }, [])

 useEffect(() => {
  if (audio.current) audio.current.volume = prefs.volume
 }, [prefs.volume])

 useEffect(() => {
  const save = () => {
   try {
    localStorage.setItem(key, JSON.stringify({ ...prefs, position: positionRef.current }))
   } catch { /* Playback remains available when preferences cannot be saved. */ }
  }
  save()
  window.addEventListener('pagehide', save)
  const timer = window.setInterval(save, 3000)
  return () => {
   window.removeEventListener('pagehide', save)
   window.clearInterval(timer)
  }
 }, [prefs])

 useEffect(() => {
  const media = audio.current
  if (!media || !track || media.getAttribute('src') === track.src) return
  if (track.id !== prefs.track) {
   resumePosition.current = 0
   positionRef.current = 0
   setPosition(0)
  }
  media.src = track.src
 }, [track, prefs.track])

 useEffect(() => {
  const sync = (event: Event) => {
   const active = (event as CustomEvent<boolean>).detail
   const media = audio.current
   if (!media || concertAudio.current === active) return
   concertAudio.current = active
   if (active) {
    resumeAfterConcert.current = !media.paused
    media.pause()
   } else if (resumeAfterConcert.current) {
    resumeAfterConcert.current = false
    play(media)
   }
  }
  window.addEventListener('empire-concert-audio', sync)
  return () => window.removeEventListener('empire-concert-audio', sync)
 }, [])

 function play(media: HTMLAudioElement) {
  if (concertAudio.current) return
  void media.play().catch(error => {
   if (error.name !== 'AbortError') setStatus('This MP3 could not play. Try another track.')
  })
 }

 function switchTrack(next: Track, shouldPlay: boolean) {
  const media = audio.current
  if (!media) return
  setStatus('')
  resumePosition.current = 0
  positionRef.current = 0
  setPosition(0)
  setPrefs(current => ({ ...current, track: next.id }))
  if (media.getAttribute('src') !== next.src) {
   setDuration(0)
   media.src = next.src
   if (!shouldPlay) media.pause()
  } else {
   media.currentTime = 0
  }
  if (shouldPlay) play(media)
 }

 function step(direction: number, ended = false) {
  if (ended && prefs.repeat === 'one' && track) {
   switchTrack(track, true)
   return
  }
  const index = queue.findIndex(item => item.id === track?.id)
  const target = index === -1 ? (direction > 0 ? 0 : queue.length - 1) : index + direction
  const next = queue[target] ?? ((!ended || prefs.repeat === 'all') && queue[(target + queue.length) % queue.length])
  if (next) switchTrack(next, ended || playing)
 }

 async function importFiles(files: FileList | File[]) {
  const mp3s = Array.from(files).filter(file => file.size > 0 && /\.mp3$/i.test(file.name))
  if (!mp3s.length) {
   setStatus('Choose a non-empty .mp3 file.')
   return
  }
  if (importing) return
  setImporting(true)
  setStatus('Importing MP3 files…')
  try {
   const records = await Promise.all(mp3s.map(async file => ({
    ...await readMP3(file, file.name), file, id: `local-${crypto.randomUUID()}`,
   })))
   await saveImports(records)
   const added = records.map(record => toLocalTrack(record, createUrl))
   setLocal(tracks => [...tracks, ...added])
   setPrefs(current => ({ ...current, playlist: 'imported' }))
   setStatus(`${added.length} ${added.length === 1 ? 'track' : 'tracks'} saved on this device.`)
  } catch {
   setStatus('The import could not be saved. Check available browser storage and try again.')
  } finally {
   setImporting(false)
  }
 }

 function setMembership(id: string, trackId: string, add: boolean) {
  setPrefs(current => ({
   ...current,
   playlists: current.playlists.map(item => item.id === id
    ? { ...item, tracks: add ? [...new Set([...item.tracks, trackId])] : item.tracks.filter(track => track !== trackId) }
    : item),
  }))
 }

 const controls = <div className="music-widget">
  <button className="music-toggle" type="button" aria-label={prefs.expanded ? 'Collapse music player' : 'Expand music player'} aria-expanded={prefs.expanded}
   onClick={() => setPrefs(current => ({ ...current, expanded: !current.expanded }))}>
   <span className={`music-mini-record${playing ? ' music-spinning' : ''}`} aria-hidden="true"><Icon name="vinyl"/></span>
  </button>
  {prefs.expanded && <><span className="music-break" aria-hidden="true"/><section className="music-panel" aria-label="Music player" style={{ '--music-accent': accent } as CSSProperties}>
   <div className={`music-turntable${playing ? ' music-playing' : ''}`} aria-hidden="true">
    <div className={`music-vinyl${playing ? ' music-spinning' : ''}`}>
     {track?.art ? <img key={track.art} src={track.art} alt="" onLoad={event => {
      const color = artworkColor(event.currentTarget)
      if (color && track.art) setPalette({ art: track.art, color })
     }}/> : <span>♪</span>}
    </div>
    <div className="music-tonearm"/>
   </div>
   <div className="music-metadata">
    <strong title={track?.title}>{track?.title ?? (importsReady ? 'No track selected' : 'Loading music library…')}</strong>
    <span>{track?.artist}</span>
    <label className="music-progress"><span className="sr-only">Playback position</span>
     <input type="range" min={0} max={duration || 1} step=".1" value={Math.min(position, duration || 1)} disabled={!duration}
      style={{ '--music-fill': `${duration ? position / duration * 100 : 0}%` } as CSSProperties}
      onChange={event => {
       if (audio.current) audio.current.currentTime = +event.target.value
       positionRef.current = +event.target.value
       setPosition(positionRef.current)
      }}/>
    </label>
    <div className="music-times"><time>{timestamp(position)}</time><time>{timestamp(duration)}</time></div>
   </div>
   <div className="music-transport">
    <button aria-label="Previous track" disabled={!queue.length} onClick={() => step(-1)}><Icon name="previous"/></button>
    <button className="music-primary" aria-label={playing ? 'Pause music' : 'Play music'} disabled={!track} onClick={() => {
     const media = audio.current
     if (!media) return
     if (media.paused) { setStatus(''); play(media) }
     else media.pause()
    }}><Icon name={playing ? 'pause' : 'play'}/><span>{playing ? 'Pause' : 'Play'}</span></button>
    <button aria-label="Next track" disabled={!queue.length} onClick={() => step(1)}><Icon name="next"/></button>
    <label className="music-volume"><Icon name="volume"/><input type="range" min={0} max={1} step=".01" aria-label="Music volume" value={prefs.volume}
     onChange={event => { const volume = +event.target.value; setPrefs(current => ({ ...current, volume })) }}/></label>
   </div>
   <div className="music-options">
    <button aria-pressed={prefs.shuffle} onClick={() => {
     if (!prefs.shuffle) setShuffleSeed(Math.floor(Math.random() * 2 ** 32))
     setPrefs(current => ({ ...current, shuffle: !current.shuffle }))
    }}>Shuffle</button>
    <button aria-label={`Repeat: ${prefs.repeat}`} onClick={() => setPrefs(current => ({
     ...current, repeat: current.repeat === 'off' ? 'all' : current.repeat === 'all' ? 'one' : 'off',
    }))}>Repeat {prefs.repeat}</button>
    <label>Playlist <select aria-label="Playlist" value={prefs.playlist} onChange={event => {
     const playlist = event.target.value
     setPrefs(current => ({ ...current, playlist }))
    }}>
     <option value="all">All tracks</option><option value="built-in">Built-in soundtrack</option><option value="imported">Imported MP3s</option>
     {prefs.playlists.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    <button aria-expanded={libraryOpen} onClick={() => setLibraryOpen(open => !open)}>{libraryOpen ? 'Hide library' : 'Music library'}</button>
   </div>
   {libraryOpen && <div className="music-library">
    <div className={`music-drop${dragging ? ' music-dragging' : ''}`}
     onDragOver={event => { event.preventDefault(); setDragging(true) }}
     onDragLeave={() => setDragging(false)}
     onDrop={event => { event.preventDefault(); setDragging(false); void importFiles(event.dataTransfer.files) }}>
     <label>Import MP3s or drop them here
      <input type="file" accept=".mp3,audio/mpeg" multiple disabled={importing}
       onChange={event => { if (event.target.files) void importFiles(event.target.files); event.target.value = '' }}/>
     </label>
    </div>
    <form className="music-playlist-form" onSubmit={event => {
     event.preventDefault()
     const name = playlistName.trim()
     if (!name) return
     const id = `playlist-${crypto.randomUUID()}`
     setPrefs(current => ({ ...current, playlists: [...current.playlists, { id, name, tracks: [] }] }))
     setPlaylistDestination(id)
     setPlaylistName('')
    }}>
     <input aria-label="New playlist name" placeholder="Playlist name" value={playlistName} maxLength={48} required onChange={event => setPlaylistName(event.target.value)}/>
     <button>Add playlist</button>
    </form>
    {destination && !playlist && <label className="music-destination">Add tracks to <select value={destination.id} onChange={event => setPlaylistDestination(event.target.value)}>
     {prefs.playlists.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>}
    {playlist && <button onClick={() => setPrefs(current => ({
     ...current, playlist: 'all', playlists: current.playlists.filter(item => item.id !== playlist.id),
    }))}>Delete playlist</button>}
    {visibleTracks.length ? <ul className="music-track-list">{visibleTracks.map(item => <li key={item.id}>
     <button className="music-track" aria-current={item.id === track?.id ? 'true' : undefined} onClick={() => switchTrack(item, true)}>
      {item.art ? <img src={item.art} alt=""/> : <span aria-hidden="true">♪</span>}
      <span><strong>{item.title}</strong><small>{item.artist}</small></span>
      <Icon name="play"/>
     </button>
     {playlist ? <button aria-label={`Remove ${item.title} from ${playlist.name}`} onClick={() => setMembership(playlist.id, item.id, false)}>Remove</button>
      : destination && <button aria-label={`Add ${item.title} to ${destination.name}`} disabled={destination.tracks.includes(item.id)}
       onClick={() => setMembership(destination.id, item.id, true)}>{destination.tracks.includes(item.id) ? 'Added' : 'Add'}</button>}
    </li>)}</ul> : <p>This playlist is empty.</p>}
   </div>}
   {status && <small className="music-status" role="status">{status}</small>}
  </section></>}
 </div>

 return <>
  <audio ref={audio} preload="metadata"
   onPlaying={() => { setPlaying(true); setInternalMusicPlaying(true) }}
   onPause={() => { setPlaying(false); if(!concertAudio.current)setInternalMusicPlaying(false) }}
   onEnded={() => { setPlaying(false); setInternalMusicPlaying(false); step(1, true) }}
   onTimeUpdate={event => {
    positionRef.current = event.currentTarget.currentTime
    setPosition(positionRef.current)
   }}
   onDurationChange={event => {
    const value = event.currentTarget.duration
    setDuration(Number.isFinite(value) ? value : 0)
   }}
   onLoadedMetadata={event => {
    const media = event.currentTarget
    if (resumePosition.current > 0 && resumePosition.current < media.duration - .25) media.currentTime = resumePosition.current
    else { positionRef.current = media.currentTime; setPosition(media.currentTime) }
    resumePosition.current = 0
   }}
   onError={() => { setPlaying(false); setInternalMusicPlaying(false); setStatus('This MP3 could not load. Try another track.') }}/>
  {dock && createPortal(controls, dock)}
 </>
}
