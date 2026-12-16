import { useMemo, useState } from 'react'
import { ExternalLink, Play, Link2, BookOpen, Video, FileText } from 'lucide-react'

function cleanId(raw) {
  if (!raw) return ''
  const m = String(raw).match(/[A-Za-z0-9_-]{6,}/)
  return m ? m[0] : ''
}

function sanitizeUrl(raw) {
  if (!raw) return ''
  let s = String(raw).trim()
  const md = s.indexOf('](')
  if (md !== -1) s = s.slice(0, md)
  s = s.replace(/[.,;:!\]\)]+$/, '')
  try {
    const p = new URL(s)
    return (p.protocol === 'http:' || p.protocol === 'https:') ? p.toString() : ''
  } catch {
    return ''
  }
}

function parseMedia(url) {
  const clean = sanitizeUrl(url)
  if (!clean) return { type: 'none' }
  let u
  try { u = new URL(clean) } catch { return { type: 'link', url: clean } }
  const host = u.hostname.replace(/^www./, '')

  // YouTube watch / youtu.be / embed / shorts
  if (host === 'youtu.be') {
    const id = cleanId(u.pathname.slice(1))
    if (id) return { type: 'youtube', id, url: clean }
  }
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    const v = cleanId(u.searchParams.get('v'))
    if (v) return { type: 'youtube', id: v, url: clean }
    const parts = u.pathname.split('/').filter(Boolean)
    if ((parts[0] === 'embed' || parts[0] === 'shorts') && parts[1]) {
      const id = cleanId(parts[1])
      if (id) return { type: 'youtube', id, url: clean }
    }
    if (parts[0] === 'playlist' && u.searchParams.get('list')) {
      return { type: 'youtube-playlist', list: u.searchParams.get('list'), url: clean }
    }
  }

  // TikTok
  if (host.endsWith('tiktok.com')) {
    const m = u.pathname.match(/\/video\/(\d+)/)
    if (m) return { type: 'tiktok', id: m[1], url }
    return { type: 'tiktok-link', url }
  }

  // Vimeo
  if (host === 'vimeo.com') {
    const m = u.pathname.match(/\/(\d+)/)
    if (m) return { type: 'vimeo', id: m[1], url }
  }

  return { type: 'link', url, host }
}

function faviconFor(url) {
  try { const h = new URL(url).hostname; return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&sz=64` } catch { return null }
}

export function SmartLink({ url, title, source, kind = 'article', mode = 'embed', compact = false }) {
  const cleanUrl = useMemo(() => sanitizeUrl(url) || url || '', [url])
  const media = useMemo(() => parseMedia(cleanUrl), [cleanUrl])
  const [playing, setPlaying] = useState(false)

  if (!cleanUrl) {
    return (
      <div className={`rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3 ${compact ? '' : 'sm:p-4'}`}>
        <div className="flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <KindIcon kind={kind} />
          <span className="text-label-sm">{title}</span>
        </div>
        {source && <p className="mt-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{source}</p>}
      </div>
    )
  }

  const canEmbed = (media.type === 'youtube' || media.type === 'youtube-playlist' || media.type === 'tiktok' || media.type === 'vimeo') && mode !== 'preview'

  return (
    <div className="overflow-hidden rounded-xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface">
      {canEmbed && (
        <div className="relative aspect-video w-full bg-slate-navy">
          {!playing ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 flex w-full items-center justify-center"
              aria-label={`Play ${title}`}
            >
        {media.type === 'youtube' && (
          <img
            src={`https://i.ytimg.com/vi/${media.id}/hqdefault.jpg`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
            onError={(e) => { if (e.currentTarget.dataset.fallback) { e.currentTarget.style.display = 'none'; return } e.currentTarget.dataset.fallback = '1'; e.currentTarget.src = `https://i.ytimg.com/vi/${media.id}/mqdefault.jpg` }}
          />
        )}
              {media.type === 'youtube-playlist' && (
                <div className="absolute inset-0 bg-[linear-gradient(135deg,#1a1a2e_0%,#5b4bff_100%)]" />
              )}
              {(media.type === 'tiktok' || media.type === 'vimeo') && (
                <div className="absolute inset-0 bg-[linear-gradient(135deg,#111_0%,#333_100%)]" />
              )}
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-electric-indigo text-white shadow-lg transition group-hover:scale-105">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
              <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-label-xs text-white backdrop-blur">
                {media.type === 'tiktok' ? 'TikTok' : media.type === 'vimeo' ? 'Vimeo' : 'YouTube'} - click to play
              </span>
            </button>
          ) : (
            <EmbedFrame media={media} title={title} />
          )}
        </div>
      )}

      <div className={`flex items-start gap-3 ${compact ? 'p-3' : 'p-3 sm:p-4'}`}>
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary">
          {faviconFor(cleanUrl) && media.type === 'link' ? (
            <img src={faviconFor(cleanUrl)} alt="" className="h-4 w-4 rounded-sm" loading="lazy" />
          ) : (
            <KindIcon kind={kind} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-headline text-sm leading-snug text-charcoal dark:text-dark-on-surface line-clamp-2">{title}</p>
          <p className="mt-0.5 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {source || media.host || 'External resource'}
          </p>
        </div>
        <a
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline text-light-on-surface-variant transition hover:border-electric-indigo hover:text-electric-indigo dark:border-dark-outline dark:text-dark-on-surface-variant"
          aria-label={`Open ${title} in new tab`}
          title="Open externally"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  )
}

function EmbedFrame({ media, title }) {
  if (media.type === 'youtube') {
    return <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(media.id)}?autoplay=1&rel=0`} title={title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
  }
  if (media.type === 'youtube-playlist') {
    return <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(media.list)}&rel=0`} title={title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
  }
  if (media.type === 'tiktok') {
    return <iframe className="absolute inset-0 h-full w-full" src={`https://www.tiktok.com/embed/v2/${encodeURIComponent(media.id)}`} title={title} loading="lazy" allow="encrypted-media;" allowFullScreen />
  }
  if (media.type === 'vimeo') {
    return <iframe className="absolute inset-0 h-full w-full" src={`https://player.vimeo.com/video/${encodeURIComponent(media.id)}?autoplay=1`} title={title} loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
  }
  return null
}

function KindIcon({ kind }) {
  if (kind === 'video' || kind === 'course') return <Video className="h-4 w-4" />
  if (kind === 'book') return <BookOpen className="h-4 w-4" />
  if (kind === 'article') return <FileText className="h-4 w-4" />
  return <Link2 className="h-4 w-4" />
}

export function ResourceLink({ url, title, className = '' }) {
  if (!url) return <span className={className}>{title}</span>
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 text-electric-indigo hover:underline ${className}`}>
      {title} <ExternalLink className="h-3 w-3 shrink-0" />
    </a>
  )
}
