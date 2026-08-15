"use client";

import { useEffect, useRef, useState } from "react";

const PLAYLIST_ID =
  "PLeu5DZzUnmJWPHtjx2j-15fgHyDu5SW_Z";

const extraTracks = [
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

/* ---------------- PLAY ICON ---------------- */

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

/* ---------------- PAUSE ICON ---------------- */

function PauseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect
        x="6"
        y="5"
        width="4"
        height="14"
        rx="1"
      />
      <rect
        x="14"
        y="5"
        width="4"
        height="14"
        rx="1"
      />
    </svg>
  );
}

/* ---------------- ROTATING SITAR ---------------- */

function MiniCassette({
  playing,
}: {
  playing: boolean;
}) {
  return (
    <div
      className={`
        relative
        h-8
        w-8
        shrink-0
        rounded-full
        bg-[#d88b45]
        shadow-[0_2px_8px_rgba(0,0,0,0.25)]
        ${
          playing
            ? "animate-[spin_2s_linear_infinite]"
            : ""
        }
      `}
    >
      <svg
        viewBox="0 0 32 32"
        className="
          absolute
          inset-[5px]
          h-[22px]
          w-[22px]
        "
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Large sitar body */}
        <ellipse
          cx="8"
          cy="22"
          rx="5.5"
          ry="4.5"
          fill="white"
        />

        {/* Upper body */}
        <circle
          cx="12"
          cy="18"
          r="3"
          fill="white"
        />

        {/* Thick neck */}
        <path
          d="M10 20L25 6"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Sitar head */}
        <circle
          cx="26"
          cy="5"
          r="2.5"
          fill="white"
        />

        {/* Tuning peg */}
        <path
          d="M24 5L21 3"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/* ---------------- RADIO PLAYER ---------------- */

export default function RadioPlayer() {
  const playerRef = useRef<any>(null);
  const readyRef = useRef(false);

  const timerRef =
    useRef<ReturnType<typeof setInterval> | null>(
      null
    );

  const [apiReady, setApiReady] =
    useState(false);

  const [playing, setPlaying] =
    useState(false);

  const [currentTime, setCurrentTime] =
    useState(0);

  const [duration, setDuration] =
    useState(0);

  const [title, setTitle] =
    useState("Rajasthani Lok Geet");

  const [artist, setArtist] =
    useState("Rajasthani Folk Music");

  const [thumbnail, setThumbnail] =
    useState(
      "https://i.ytimg.com/vi/NDJLcAkcBsY/hqdefault.jpg"
    );

  const [playlistMode, setPlaylistMode] =
    useState(true);

  const [extraIndex, setExtraIndex] =
    useState(0);

  /* ---------------- LOAD YOUTUBE API ---------------- */

  useEffect(() => {
    if (window.YT?.Player) {
      setApiReady(true);
      return;
    }

    window.onYouTubeIframeAPIReady = () => {
      setApiReady(true);
    };

    const existingScript =
      document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );

    if (!existingScript) {
      const script =
        document.createElement("script");

      script.src =
        "https://www.youtube.com/iframe_api";

      script.async = true;

      document.body.appendChild(script);
    }

    return () => {
      window.onYouTubeIframeAPIReady =
        undefined;
    };
  }, []);

  /* ---------------- UPDATE SONG INFO ---------------- */

  function updateSongInfo() {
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

      if (data?.video_id) {
        setThumbnail(
          `https://i.ytimg.com/vi/${data.video_id}/hqdefault.jpg`
        );
      }

      const videoDuration =
        playerRef.current.getDuration?.() || 0;

      if (videoDuration) {
        setDuration(videoDuration);
      }
    } catch {}
  }

  /* ---------------- EXTRA TRACK ---------------- */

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

    setThumbnail(
      `https://i.ytimg.com/vi/${track.videoId}/hqdefault.jpg`
    );

    setCurrentTime(0);
    setDuration(0);

    playerRef.current.loadVideoById(
      track.videoId
    );
  }

  /* ---------------- RETURN TO PLAYLIST ---------------- */

  function returnToPlaylist() {
    if (!playerRef.current) return;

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

  /* ---------------- SONG ENDED ---------------- */

  function handleEnded() {
    if (!playerRef.current) return;

    if (playlistMode) {
      try {
        const playlist =
          playerRef.current.getPlaylist?.() ||
          [];

        const index =
          playerRef.current.getPlaylistIndex?.();

        if (
          typeof index === "number" &&
          index < playlist.length - 1
        ) {
          playerRef.current.nextVideo();
          return;
        }

        /* Playlist → Nimboli */
        startExtraTrack(0);
      } catch {
        startExtraTrack(0);
      }

      return;
    }

    if (
      extraIndex <
      extraTracks.length - 1
    ) {
      startExtraTrack(
        extraIndex + 1
      );
      return;
    }

    /* Pappyo → first playlist song */
    returnToPlaylist();
  }

  /* ---------------- NEXT ---------------- */

  function nextTrack() {
    if (!playerRef.current) return;

    if (playlistMode) {
      try {
        const playlist =
          playerRef.current.getPlaylist?.() ||
          [];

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

      return;
    }

    if (
      extraIndex <
      extraTracks.length - 1
    ) {
      startExtraTrack(
        extraIndex + 1
      );
    } else {
      returnToPlaylist();
    }
  }

  /* ---------------- PREVIOUS ---------------- */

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

      return;
    }

    if (extraIndex > 0) {
      startExtraTrack(
        extraIndex - 1
      );
      return;
    }

    /* Nimboli → last playlist song */
    try {
      const playlist =
        playerRef.current.getPlaylist?.() ||
        [];

      if (playlist.length > 0) {
        setPlaylistMode(true);

        playerRef.current.playVideoAt(
          playlist.length - 1
        );
      }
    } catch {}
  }

  /* ---------------- CREATE YOUTUBE PLAYER ---------------- */

  useEffect(() => {
    if (!apiReady || playerRef.current) {
      return;
    }

    playerRef.current =
      new window.YT.Player(
        "youtube-radio-player",
        {
          width: "1",
          height: "1",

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

              try {
                event.target.cuePlaylist({
                  listType: "playlist",
                  list: PLAYLIST_ID,
                  index: 0,
                });
              } catch {}
            },

            onStateChange: (event: any) => {
              /* Playing */
              if (
                event.data ===
                window.YT.PlayerState.PLAYING
              ) {
                setPlaying(true);

                updateSongInfo();

                if (timerRef.current) {
                  clearInterval(
                    timerRef.current
                  );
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

              /* Paused */
              if (
                event.data ===
                window.YT.PlayerState.PAUSED
              ) {
                setPlaying(false);
                return;
              }

              /* Loaded */
              if (
                event.data ===
                window.YT.PlayerState.CUED
              ) {
                updateSongInfo();
                return;
              }

              /* Ended */
              if (
                event.data ===
                window.YT.PlayerState.ENDED
              ) {
                setPlaying(false);
                handleEnded();
              }
            },

            onError: () => {
              nextTrack();
            },
          },
        }
      );
  }, [apiReady]);

  /* ---------------- PLAY / PAUSE ---------------- */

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

  /* ---------------- SEEK ---------------- */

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

  /* ---------------- FORMAT TIME ---------------- */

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

  /* ---------------- UI ---------------- */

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

        {/* Hidden YouTube playback engine */}
        <div
          className="
            pointer-events-none
            absolute
            -left-[9999px]
            top-0
            h-px
            w-px
            overflow-hidden
            opacity-0
          "
        >
          <div id="youtube-radio-player" />
        </div>

        {/* YouTube thumbnail */}
        <div
          className="
            absolute
            left-3
            top-1/2
            z-10
            h-[60px]
            w-[107px]
            -translate-y-1/2
            overflow-hidden
            rounded-xl
            border
            border-white/30
            shadow-[0_5px_20px_rgba(0,0,0,0.5)]
          "
        >
          <img
            src={thumbnail}
            alt=""
            className="
              block
              h-full
              w-full
              object-cover
            "
          />
        </div>

        {/* Main player */}
        <div
          className="
            min-h-[82px]
            px-3
            py-3
            pl-[123px]
            sm:min-h-[86px]
            sm:pl-[123px]
          "
        >
          <div className="flex items-center gap-3">

            {/* Rotating orange sitar */}
            <MiniCassette
              playing={playing}
            />

            {/* Song information */}
            <div className="min-w-0 flex-1">
              <div
                className="
                  truncate
                  text-sm
                  font-semibold
                  text-white
                "
              >
                {title}
              </div>

              <div
                className="
                  truncate
                  text-[11px]
                  text-white/65
                "
              >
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
          <div
            className="
              mt-1
              flex
              items-center
              gap-2
            "
          >
            <span
              className="
                w-8
                text-[9px]
                tabular-nums
                text-white/50
              "
            >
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
                  Number(
                    event.target.value
                  )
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

            <span
              className="
                w-8
                text-right
                text-[9px]
                tabular-nums
                text-white/50
              "
            >
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}