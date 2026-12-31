import { Icon } from "@/registry/new-york/lib/icon"
import { CaptionsIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { AudioPlayerParts } from "@/registry/new-york/ui/audio-player"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"

/**
 * The same behaviour and controls as the audio player, around a `<video>`:
 *
 * `VideoPlayer(h, { props: { label: "Product tour" }, view: (player) => VideoPlayerFrame(h, player).children(VideoPlayerScreen(h, player).attr("src", "/tour.mp4"), VideoPlayerBar(h).children(VideoPlayerPlay(h, player), VideoPlayerSeek(h, player))) })`
 */
export {
  AudioPlayer as VideoPlayer,
  AudioPlayerError as VideoPlayerError,
  AudioPlayerMute as VideoPlayerMute,
  AudioPlayerPlay as VideoPlayerPlay,
  AudioPlayerSeek as VideoPlayerSeek,
  AudioPlayerSkip as VideoPlayerSkip,
  AudioPlayerTime as VideoPlayerTime,
  AudioPlayerVolume as VideoPlayerVolume
} from "@/registry/new-york/ui/audio-player"

interface ClassOption {
  readonly class?: string | undefined
}

/** The box around the picture and its bar. The keys work while focus is in it. */
export const VideoPlayerFrame = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) =>
  player.root(
    h.div.class(
      cn(
        "bg-card text-card-foreground flex w-full flex-col overflow-hidden rounded-xl border",
        options.class
      )
    )
  )

/** The `<video>`. A press on it, or Space while it has focus, plays and pauses. Give it `src`, and a `<track>` for captions. */
export const VideoPlayerScreen = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) =>
  player.screen(
    h.video.class(
      cn(
        "bg-muted focus-visible:ring-ring/50 aspect-video w-full cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-inset",
        options.class
      )
    )
  )

/** The row of controls under the picture. */
export const VideoPlayerBar = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn("flex min-w-0 items-center gap-2 border-t p-2", options.class)
  )

/** Shows and hides the first captions track: the C key too. Off without one. */
export const VideoPlayerCaptions = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) =>
  player.captionsToggle(
    Button(h, {
      variant: "ghost",
      size: "icon",
      class: cn("aria-pressed:bg-muted", options.class)
    })
      .attrs({
        "aria-label": "Captions",
        "aria-keyshortcuts": "C",
        title: "Captions (C)"
      })
      .children(Icon(h, CaptionsIcon))
  )
