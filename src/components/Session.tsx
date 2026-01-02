import { useAuth } from '@/lib/auth'
import { episodeRatingQuery } from '@/lib/plex/queries/episode-rating'
import {
  formatBandwidth,
  ratingGlyphs,
  type ContentRating,
  type EnhancedMetadata,
} from '@/lib/plex/queries/sessions'
import { getLocationIcon } from '@/lib/utils/icons'
import {
  SiApple,
  SiAppletv,
  SiGooglechrome,
  SiRoku,
} from '@icons-pack/react-simple-icons'
import { useQuery } from '@tanstack/react-query'
import {
  Clock,
  ListVideo,
  SquarePause,
  SquarePlay,
  UserIcon,
} from 'lucide-react'

const serverURL = import.meta.env?.VITE_PLEX_SERVER_URL as string

export function getPlayerIcon(platform: string) {
  const baseClass = 'w-6 h-6 text-gray-400'

  switch (platform) {
    case 'tvOS':
      return <SiAppletv className={baseClass} />
    case 'iOS':
    case 'iPad':
      return (
        <div className="flex items-center gap-1 text-gray-400">
          <SiApple className="w-3 h-3" /> {platform}{' '}
        </div>
      )
    case 'Roku':
      return <SiRoku className="w-8 h-8" />
    case 'macos':
      return (
        <div className="flex items-center gap-1 text-gray-400">
          <SiApple className="w-3 h-3" /> Plex for Mac
        </div>
      )
    case 'Chrome':
      return (
        <div className="flex items-center gap-1 text-gray-400">
          <SiGooglechrome className="w-3 h-3" /> {platform}{' '}
        </div>
      )
    default:
      return platform
  }
}

function getRatingGlyph(rating?: ContentRating) {
  if (!rating) return null

  return <span className="font-digitalSymbols">{ratingGlyphs[rating]}</span>
}

function formatDuration(ms: number) {
  if (!ms || Number.isNaN(ms)) return null
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

const getImageUrl = (session: EnhancedMetadata) => {
  const { accessToken: token } = useAuth()

  const isEpisode = session.type === 'episode'

  let thumb = session.thumb

  if (isEpisode) {
    thumb = session.parentThumb
  }

  let imageUrl = thumb ? `${serverURL}${thumb}?X-Plex-Token=${token}` : null

  if (!imageUrl) {
    imageUrl = session.grandparentThumb ?? null
  }

  return imageUrl
}

function Episode(session: EnhancedMetadata) {
  const { accessToken: token } = useAuth()
  const { data: episodeRating } = useQuery(
    episodeRatingQuery(token, session.ratingKey ?? null)
  )

  return (
    <div className="flex flex-col gap-0">
      {session.live !== '1' &&
        typeof session.parentIndex === 'number' &&
        typeof session.index === 'number' && (
          <div className="flex flex-col">
            <div className="flex items-center">
              <h3 className="flex-1 text-base font-bold">{session.title}</h3>
              <div className="font-digitalSymbols text-base">
                {episodeRating && ratingGlyphs[episodeRating as ContentRating]}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ListVideo className="w-4 h-4" />
              <span className="text-gray-400 text-xs">
                S{session.parentIndex} E{session.index}
              </span>
            </div>
          </div>
        )}
    </div>
  )
}

const UserInfo = (session: EnhancedMetadata) => {
  return (
    <div className="flex items-center gap-2">
      <UserIcon className="w-4 h-4" fill="currentColor" />
      <span>{session.User.title}</span>
    </div>
  )
}

const PlayerInfo = (session: EnhancedMetadata) => {
  return (
    <div className="flex items-center flex-1 gap-1">
      <span className="text-xs">
        {getPlayerIcon(session.Player.platform ?? '')}
      </span>
      <span>&#8226;</span>
      <span className="text-xs text-gray-400">{session.Player?.title}</span>
    </div>
  )
}

const LocationInfo = (session: EnhancedMetadata) => {
  if (!session.Session?.location || !session.Session?.bandwidth) return null

  return (
    <div className="flex gap-1">
      {getLocationIcon(session.Session.location)}
      <span className="text-xs text-gray-400">
        {formatBandwidth(session.Session.bandwidth)}
      </span>
    </div>
  )
}

function MediaInfo(session: EnhancedMetadata) {
  return (
    <div className="flex flex-col gap-1 font-semibold text-sm text-gray-300">
      {session.type === 'episode' ? (
        <Episode {...session} />
      ) : (
        <div className="flex items-center">
          <h3 className="text-base font-bold flex-1">{session.title}</h3>
          <div className="text-xl font-digitalSymbols">t</div>
        </div>
      )}
      <UserInfo {...session} />
      <div className="flex items-center gap-1">
        <PlayerInfo {...session} />
        <LocationInfo {...session} />
      </div>
    </div>
  )
}

function ProgressBar(session: EnhancedMetadata) {
  const duration = session.duration || 1
  const viewOffset = session.viewOffset || 0
  const percent = Math.round((viewOffset / duration) * 100)
  const isLive = session.live === '1'

  return (
    <div className="flex items-center gap-2">
      {session.Player?.state === 'playing' && (
        <SquarePlay className="w-5 h-5 text-green-600" />
      )}
      {session.Player?.state === 'paused' && (
        <SquarePause className="w-5 h-5 text-yellow-600" />
      )}
      <div className="flex-1">
        <div className="w-full bg-gray-700 rounded-full h-4 relative overflow-hidden">
          {isLive ? (
            // Live: Full green bar with LIVE text
            <div className="bg-green-800 h-4 rounded-full flex items-center justify-center text-green-300 font-semibold text-xs w-full">
              LIVE
            </div>
          ) : (
            // Normal: Percentage progress
            <div className="relative w-full">
              {/* track */}
              <div className="bg-cyan-900 h-4 rounded-full overflow-hidden">
                {/* fill */}
                <div
                  className="bg-cyan-00 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>

              {/* centered label */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-cyan-300 font-semibold text-xs">
                  {percent}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      {session.duration ? (
        <span className="flex items-center text-xs text-gray-400 min-w-15 gap-1">
          <Clock className="w-4 h-4" />
          {formatDuration(session.duration)}
        </span>
      ) : null}
    </div>
  )
}

const SessionCard = ({ session }: { session: EnhancedMetadata }) => {
  const imageUrl = getImageUrl(session)

  return (
    <div className="w-full aspect-2/3 rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 ease-in-out group relative">
      {/* Image */}
      <div
        className="w-full h-full bg-cover bg-center"
        style={{ backgroundImage: `url(${imageUrl})` }}
      />

      {/* Gradient */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black via-black/80 z-10" />

      {/* Text */}
      <div className="absolute inset-0 z-20 flex flex-col justify-end p-3 group-hover:p-4 transition-all gap-1">
        <MediaInfo {...session} />
        <ProgressBar {...session} />
      </div>
    </div>
  )
}

export function Session(session: EnhancedMetadata) {
  return <SessionCard session={session} />
}
