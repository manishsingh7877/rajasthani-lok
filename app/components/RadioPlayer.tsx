"use client";

import { useEffect, useRef, useState } from "react";

type Track = {
  title: string;
  artist: string;
  videoId: string;
};

const PLAYLIST_ID =
  "PLeu5DZzUnmJWPHtjx2j-15fgHyDu5SW_Z";

const extraTracks: Track[] = [
  {
    title: "Nimboli",
    artist: "Champa Methi",
    videoId: "NDJLcAkcBsY",
  },
  {
    title: "Hichki",
    artist: "Champa Methi",
    videoId: "v8yod4Y0Res",
  },
  {
    title: "Jinavariyo",
    artist: "Champa Methi",
    videoId: "n3Mmp32ez2w",
  },
  {
    title: "Pankhiyo",
    artist: "Champa Methi",
    videoId: "pxXmxULt7MQ",
  },
  {
    title: "Pappyo",
    artist: "Champa Methi",
    videoId: "-HS2jZLPElo",
  },
];

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 5.14v13.72c0 .78.86 1.26 1.54.86l10.04-6.86a1 1 0 0 0 0-1.72L9.54 4.28C8.86 3.88 8 4.36 8 5.14Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

export default function RadioPlayer() {
  const playerRef = useRef<any>(null);
  const readyRef = useRef(false);
  const timerRef =
    useRef<ReturnType<typeof setInterval> | null>(null);

  const [apiReady, setApiReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [title, setTitle] =
    useState("Rajasthani Lok Geet");

  const [artist, setArtist] =
    useState("Rajasthani Folk Music");

  const [playlistMode, setPlaylistMode] =
    useState(true);

  const [extraIndex, setExtraIndex] = useState(0);

  /*
   * Load YouTube API
   */
  useEffect(() => {
    if (window.YT?.Player) {
      setApiReady(true);
      return;
    }

    window.onYouTubeIframeAPIReady = () => {
      setApiReady(true);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    if (!existingScript) {
      const script = document.createElement("script");

      script.src =
        "https://www.youtube.com/iframe_api";

      script.async = true;

      document.body.appendChild(script);
    }

    return () => {
      window.onYouTubeIframeAPIReady = undefined;
    };
  }, []);

  /*
   * Get current YouTube video information
   */
  function updateYouTubeInfo() {
    if (!playerRef.current) return;

    try {
      const data =
        playerRef.current.getVideoData?.();

      if (data?.title) {
        setTitle(data.title);
      }

      if (data?.author) {
        setArtist(data.author);
      }

      const videoDuration =
        playerRef.current.getDuration?.() || 0;

      if (videoDuration) {
        setDuration(videoDuration);
      }
    } catch {}
  }

  /*
   * Handle song ending
   */
  function handleEnded() {
    if (!playerRef.current) return;

    /*
     * PLAYLIST
     */
    if (playlistMode) {
      try {
        const playlist =
          playerRef.current.getPlaylist?.() || [];

        const index =
          playerRef.current.getPlaylistIndex?.();

        /*
         * There are still songs remaining
         */
        if (
          typeof index === "number" &&
          index < playlist.length - 1
        ) {
          playerRef.current.nextVideo();
          return;
        }

        /*
         * Playlist finished.
         * Start Nimboli.
         */
        startExtraTrack(0);
      } catch {
        startExtraTrack(0);
      }

      return;
    }

    /*
     * ORIGINAL 5 SONGS
     */

    if (extraIndex < extraTracks.length - 1) {
      startExtraTrack(extraIndex + 1);
      return;
    }

    /*
     * Pappyo finished.
     * Return to FIRST playlist song.
     */
    setPlaylistMode(true);
    setExtraIndex(0);
    setCurrentTime(0);
    setDuration(0);

    try {
      playerRef.current.playVideoAt(0);
    } catch {
      try {
        playerRef.current.cuePlaylist({
          listType: "playlist",
          list: PLAYLIST_ID,
          index: 0,
        });
      } catch {}
    }
  }

  /*
   * Start one of the original five songs
   */
  function startExtraTrack(index: number) {
    const track = extraTracks[index];

    if (
      !playerRef.current ||
      typeof playerRef.current.loadVideoById !==
        "function"
    ) {
      return;
    }

    setPlaylistMode(false);
    setExtraIndex(index);

    setTitle(track.title);
    setArtist(track.artist);

    setCurrentTime(0);
    setDuration(0);

    playerRef.current.loadVideoById(
      track.videoId
    );
  }

  /*
   * Go to next playlist video
   */
  function nextPlaylistVideo() {
    if (!playerRef.current) return;

    try {
      const playlist =
        playerRef.current.getPlaylist?.() || [];

      const index =
        playerRef.current.getPlaylistIndex?.();

      if (
        typeof index === "number" &&
        index < playlist.length - 1
      ) {
        playerRef.current.nextVideo();
      } else {
        startExtraTrack(0);
      }
    } catch {
      startExtraTrack(0);
    }
  }

  /*
   * Go to next extra song
   */
  function nextExtraTrack() {
    if (
      extraIndex <
      extraTracks.length - 1
    ) {
      startExtraTrack(extraIndex + 1);
    } else {
      /*
       * Pappyo -> first playlist song
       */
      setPlaylistMode(true);
      setExtraIndex(0);
      setCurrentTime(0);
      setDuration(0);

      try {
        playerRef.current.playVideoAt(0);
      } catch {
        try {
          playerRef.current.cuePlaylist({
            listType: "playlist",
            list: PLAYLIST_ID,
            index: 0,
          });
        } catch {}
      }
    }
  }

  /*
   * NEXT
   */
  function nextTrack() {
    if (!playerRef.current) return;

    if (playlistMode) {
      nextPlaylistVideo();
    } else {
      nextExtraTrack();
    }
  }

  /*
   * PREVIOUS
   */
  function previousTrack() {
    if (!playerRef.current) return;

    if (playlistMode) {
      try {
        const index =
          playerRef.current.getPlaylistIndex?.();

        if (
          typeof index === "number" &&
          index > 0
        ) {
          playerRef.current.previousVideo();
        }
      } catch {}
    } else {
      if (extraIndex > 0) {
        startExtraTrack(extraIndex - 1);
        return;
      }

      /*
       * From Nimboli, go to last playlist song
       */
      try {
        const playlist =
          playerRef.current.getPlaylist?.() || [];

        if (playlist.length > 0) {
          setPlaylistMode(true);

          playerRef.current.playVideoAt(
            playlist.length - 1
          );
        }
      } catch {}
    }
  }

  /*
   * Create YouTube player
   */
  useEffect(() => {
    if (!apiReady || playerRef.current) {
      return;
    }

    playerRef.current = new window.YT.Player(
      "youtube-radio-player",
      {
        width: "100%",
        height: "100%",

        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
          listType: "playlist",
          list: PLAYLIST_ID,
        },

        events: {
          onReady: (event: any) => {
            readyRef.current = true;

            /*
             * Load first playlist song.
             * Do NOT autoplay.
             */
            try {
              event.target.cuePlaylist({
                listType: "playlist",
                list: PLAYLIST_ID,
                index: 0,
              });
            } catch {}
          },

          onStateChange: (event: any) => {
            /*
             * Playing
             */
            if (
              event.data ===
              window.YT.PlayerState.PLAYING
            ) {
              setPlaying(true);

              updateYouTubeInfo();

              if (timerRef.current) {
                clearInterval(timerRef.current);
              }

              timerRef.current =
                setInterval(() => {
                  if (!playerRef.current) {
                    return;
                  }

                  try {
                    setCurrentTime(
                      playerRef.current.getCurrentTime() ||
                        0
                    );

                    setDuration(
                      playerRef.current.getDuration() ||
                        0
                    );
                  } catch {}
                }, 500);

              return;
            }

            /*
             * Paused
             */
            if (
              event.data ===
              window.YT.PlayerState.PAUSED
            ) {
              setPlaying(false);
              return;
            }

            /*
             * Cued
             */
            if (
              event.data ===
              window.YT.PlayerState.CUED
            ) {
              updateYouTubeInfo();
              return;
            }

            /*
             * Ended
             */
            if (
              event.data ===
              window.YT.PlayerState.ENDED
            ) {
              setPlaying(false);
              handleEnded();
            }
          },

          onError: () => {
            /*
             * Skip unavailable playlist videos
             */
            if (playlistMode) {
              nextPlaylistVideo();
            } else {
              nextExtraTrack();
            }
          },
        },
      }
    );
  }, [apiReady]);

  /*
   * Play / Pause
   */
  function togglePlay() {
    if (
      !readyRef.current ||
      !playerRef.current
    ) {
      return;
    }

    if (playing) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  }

  /*
   * Seek
   */
  function seek(value: number) {
    if (
      !readyRef.current ||
      !playerRef.current
    ) {
      return;
    }

    playerRef.current.seekTo(
      value,
      true
    );

    setCurrentTime(value);
  }

  /*
   * Format time
   */
  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) {
      return "0:00";
    }

    const minutes =
      Math.floor(seconds / 60);

    const secondsPart =
      Math.floor(seconds % 60);

    return `${minutes}:${secondsPart
      .toString()
      .padStart(2, "0")}`;
  }

  const progress =
    duration > 0
      ? (currentTime / duration) * 100
      : 0;

  return (
    <div className="w-full">
      <div
        className="
          relative
          overflow-hidden
          rounded-2xl
          border
          border-white/20
          bg-white/[0.06]
          shadow-[0_15px_45px_rgba(0,0,0,0.35)]
          backdrop-blur-xl
        "
      >

        {/* Circular rotating YouTube player */}
        <div
          className={`
            absolute
            left-3
            top-1/2
            z-10
            h-[60px]
            w-[60px]
            -translate-y-1/2
            overflow-hidden
            rounded-full
            border
            border-white/30
            bg-black
            shadow-[0_5px_20px_rgba(0,0,0,0.5)]
            ${
              playing
                ? "animate-[spin_12s_linear_infinite]"
                : ""
            }
          `}
        >
          <div
            id="youtube-radio-player"
            className="h-full w-full"
          />
        </div>

        {/* Main player */}
        <div
          className="
            min-h-[82px]
            px-3
            py-3
            pl-[82px]
            sm:min-h-[86px]
            sm:pl-[88px]
          "
        >

          {/* Song row */}
          <div className="flex items-center gap-3">

            {/* Orange dot */}
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-full
                border
                border-white/15
                bg-black/20
              "
            >
              <span
                className={`
                  h-2.5
                  w-2.5
                  rounded-full
                  bg-[#d88b45]
                  ${
                    playing
                      ? "animate-pulse"
                      : ""
                  }
                `}
              />
            </div>

            {/* Song information */}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">
                {title}
              </div>

              <div className="truncate text-[11px] text-white/65">
                {artist}
              </div>
            </div>

            {/* Previous */}
            <button
              type="button"
              onClick={previousTrack}
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-full
                text-lg
                text-white/75
                transition
                hover:bg-white/10
                hover:text-white
              "
              aria-label="Previous song"
            >
              ‹‹
            </button>

            {/* Play / Pause */}
            <button
              type="button"
              onClick={togglePlay}
              disabled={!apiReady}
              className="
                flex
                h-14
                w-14
                shrink-0
                items-center
                justify-center
                rounded-full
                border
                border-white
                bg-white
                text-black
                shadow-[0_6px_20px_rgba(0,0,0,0.35)]
                transition
                duration-200
                hover:scale-105
                hover:bg-[#f5f5f5]
                active:scale-95
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
              aria-label={
                playing
                  ? "Pause"
                  : "Play"
              }
            >
              {playing ? (
                <PauseIcon />
              ) : (
                <PlayIcon />
              )}
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={nextTrack}
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-full
                text-lg
                text-white/75
                transition
                hover:bg-white/10
                hover:text-white
              "
              aria-label="Next song"
            >
              ››
            </button>
          </div>

          {/* Progress */}
          <div className="mt-1 flex items-center gap-2">

            <span className="w-8 text-[9px] tabular-nums text-white/50">
              {formatTime(currentTime)}
            </span>

            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(
                currentTime,
                duration || 0
              )}
              onChange={(event) =>
                seek(
                  Number(event.target.value)
                )
              }
              disabled={
                !readyRef.current ||
                !duration
              }
              className="
                h-3
                min-w-0
                flex-1
                cursor-pointer
                accent-[#d88b45]
                disabled:opacity-40
              "
              style={{
                background: `linear-gradient(
                  to right,
                  #d88b45 ${progress}%,
                  rgba(255,255,255,0.15) ${progress}%
                )`,
              }}
              aria-label="Song progress"
            />

            <span className="w-8 text-right text-[9px] tabular-nums text-white/50">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}