"use client";

import { useEffect, useRef, useState } from "react";

type Track = {
  title: string;
  artist: string;
  videoId: string;
};

const tracks: Track[] = [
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

/* Custom sitar icon */
function SitarIcon({ playing }: { playing: boolean }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`h-8 w-8 transition-all duration-500 ${
        playing
          ? "scale-105 drop-shadow-[0_0_8px_rgba(216,139,69,0.8)]"
          : ""
      }`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Sitar neck */}
      <path
        d="M19 48L48 15"
        stroke="#f1d7a2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Frets */}
      <path
        d="M25 41L31 45M29 36L35 40M33 31L39 35M37 26L43 30M41 21L47 25"
        stroke="#d88b45"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Strings */}
      <path
        d="M17 50L49 13M20 52L51 15"
        stroke="#fff1d2"
        strokeWidth="0.8"
        opacity="0.8"
      />

      {/* Tuning head */}
      <path
        d="M47 14L51 9"
        stroke="#f1d7a2"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <circle
        cx="52"
        cy="8"
        r="2.5"
        fill="#d88b45"
      />

      {/* Sitar body */}
      <path
        d="M12 43C5 44 4 52 8 56C12 60 20 58 23 53C25 49 21 44 17 43C15 42 13 42 12 43Z"
        fill="#8f4328"
        stroke="#f1d7a2"
        strokeWidth="1.4"
      />

      {/* Body detail */}
      <circle
        cx="14"
        cy="50"
        r="4"
        stroke="#e2a05b"
        strokeWidth="1"
      />

      <circle
        cx="14"
        cy="50"
        r="1.2"
        fill="#e2a05b"
      />

      {/* Decorative curve */}
      <path
        d="M18 43C17 39 19 36 22 34"
        stroke="#d88b45"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function RadioPlayer() {
  const playerRef = useRef<any>(null);
  const readyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [apiReady, setApiReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const track = tracks[currentIndex];

  /* Load YouTube API */
  useEffect(() => {
    if (window.YT?.Player) {
      setApiReady(true);
      return;
    }

    window.onYouTubeIframeAPIReady = () => {
      setApiReady(true);
    };

    if (
      !document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      )
    ) {
      const script = document.createElement("script");

      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;

      document.body.appendChild(script);
    }

    return () => {
      window.onYouTubeIframeAPIReady = undefined;
    };
  }, []);

  /* Create YouTube player */
  useEffect(() => {
    if (!apiReady || playerRef.current) return;

    playerRef.current = new window.YT.Player(
      "youtube-radio-player",
      {
        width: "100%",
        height: "100%",
        videoId: track.videoId,

        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
        },

        events: {
          onReady: (event: any) => {
            readyRef.current = true;

            setDuration(
              event.target.getDuration() || 0
            );
          },

          onStateChange: (event: any) => {
            if (
              event.data ===
              window.YT.PlayerState.PLAYING
            ) {
              setPlaying(true);

              if (timerRef.current) {
                clearInterval(timerRef.current);
              }

              timerRef.current = setInterval(() => {
                if (!playerRef.current) return;

                try {
                  setCurrentTime(
                    playerRef.current.getCurrentTime() || 0
                  );

                  setDuration(
                    playerRef.current.getDuration() || 0
                  );
                } catch {}
              }, 500);
            }

            if (
              event.data ===
              window.YT.PlayerState.PAUSED
            ) {
              setPlaying(false);
            }

            if (
              event.data ===
              window.YT.PlayerState.ENDED
            ) {
              nextTrack();
            }
          },

          onError: () => {
            nextTrack();
          },
        },
      }
    );

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
      }

      playerRef.current = null;
      readyRef.current = false;
    };
  }, [apiReady]);

  /* Change song */
  useEffect(() => {
    if (
      !readyRef.current ||
      !playerRef.current ||
      typeof playerRef.current.loadVideoById !==
        "function"
    ) {
      return;
    }

    playerRef.current.loadVideoById(
      track.videoId
    );

    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
  }, [currentIndex, track.videoId]);

  function nextTrack() {
    setCurrentIndex(
      (index) => (index + 1) % tracks.length
    );
  }

  function previousTrack() {
    setCurrentIndex(
      (index) =>
        (index - 1 + tracks.length) % tracks.length
    );
  }

  function togglePlay() {
    if (!readyRef.current || !playerRef.current) {
      return;
    }

    if (playing) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  }

  function seek(value: number) {
    if (!readyRef.current || !playerRef.current) {
      return;
    }

    playerRef.current.seekTo(value, true);

    setCurrentTime(value);
  }

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) {
      return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const secondsPart = Math.floor(seconds % 60);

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
          border-[#e6c58b]/20
          bg-[#24150f]/80
          shadow-[0_18px_50px_rgba(0,0,0,0.65)]
          backdrop-blur-2xl
        "
      >

        {/* Small YouTube player */}
        <div
          className="
            absolute
            left-3
            top-1/2
            z-10
            h-[54px]
            w-[96px]
            -translate-y-1/2
            overflow-hidden
            rounded-lg
            border
            border-white/10
            bg-black
            sm:h-[58px]
            sm:w-[103px]
          "
        >
          <div
            id="youtube-radio-player"
            className="h-full w-full"
          />
        </div>

        {/* Main music bar */}
        <div
          className="
            min-h-[82px]
            px-3
            py-3
            pl-[118px]
            sm:min-h-[86px]
            sm:pl-[130px]
          "
        >

          {/* Song row */}
          <div className="flex items-center gap-3">

            {/* Orange dot / logo indicator */}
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
                border-[#e6c58b]/20
                bg-[#3a2116]/80
                shadow-[inset_0_1px_0_rgba(255,241,210,0.12)]
              "
            >
              <span
                className={`
                  h-2.5
                  w-2.5
                  rounded-full
                  bg-[#d88b45]
                  ${playing ? "animate-pulse" : ""}
                `}
              />
            </div>

            {/* Song information */}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-[#fff1d2]">
                {track.title}
              </div>

              <div className="truncate text-[11px] text-[#c8ad82]">
                {track.artist}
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
                text-[#d8c29d]
                transition
                hover:bg-white/10
                hover:text-[#fff1d2]
              "
              aria-label="Previous song"
            >
              ‹‹
            </button>

            {/* ONE large sitar Play/Pause button */}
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
                border-[#d88b45]/45
                bg-gradient-to-b
                from-[#b8613c]
                to-[#7d3624]
                text-[#fff1d2]
                shadow-[0_8px_25px_rgba(125,54,36,0.45)]
                ring-1
                ring-[#f1d7a2]/20
                transition
                duration-300
                hover:scale-105
                hover:border-[#e2a05b]/70
                disabled:opacity-50
              "
              aria-label={
                playing ? "Pause" : "Play"
              }
            >
              <SitarIcon playing={playing} />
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
                text-[#d8c29d]
                transition
                hover:bg-white/10
                hover:text-[#fff1d2]
              "
              aria-label="Next song"
            >
              ››
            </button>
          </div>

          {/* Progress bar */}
          <div className="mt-1 flex items-center gap-2">

            <span className="w-8 text-[9px] tabular-nums text-[#aa906c]">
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
                seek(Number(event.target.value))
              }
              disabled={
                !readyRef.current || !duration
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
                  rgba(241,215,162,0.12) ${progress}%
                )`,
              }}
              aria-label="Song progress"
            />

            <span className="w-8 text-right text-[9px] tabular-nums text-[#aa906c]">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}