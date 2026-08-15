"use client";

import { useEffect, useRef, useState } from "react";

type Track = {
  title: string;
  artist: string;
  videoId: string;
};

type Playlist = {
  name: string;
  tracks: Track[];
};

const playlists: Playlist[] = [
  {
    name: "Champa Methi",
    tracks: [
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
    ],
  },
  {
    name: "Rajasthani Classics",
    tracks: [],
  },
  {
    name: "Traditional Lokgeet",
    tracks: [],
  },
];

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export default function RadioPlayer() {
  const playerRef = useRef<any>(null);
  const playerReadyRef = useRef(false);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );

  const [playlistIndex, setPlaylistIndex] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const currentPlaylist = playlists[playlistIndex];
  const currentTrack = currentPlaylist.tracks[currentIndex];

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
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);
    }

    return () => {
      window.onYouTubeIframeAPIReady = undefined;
    };
  }, []);

  useEffect(() => {
    if (!apiReady || playerRef.current || !currentTrack) return;

    playerRef.current = new window.YT.Player("youtube-radio-player", {
      width: "100%",
      height: "100%",
      videoId: currentTrack.videoId,

      playerVars: {
        autoplay: 0,
        controls: 1,
        rel: 0,
        playsinline: 1,
        modestbranding: 1,
      },

      events: {
        onReady: (event: any) => {
          playerReadyRef.current = true;
          setDuration(event.target.getDuration() || 0);
        },

        onStateChange: (event: any) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            setPlaying(true);

            if (progressTimerRef.current) {
              clearInterval(progressTimerRef.current);
            }

            progressTimerRef.current = setInterval(() => {
              if (!playerReadyRef.current || !playerRef.current) return;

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

          if (event.data === window.YT.PlayerState.PAUSED) {
            setPlaying(false);
          }

          if (event.data === window.YT.PlayerState.ENDED) {
            setPlaying(false);
            goToNext();
          }
        },

        onError: (event: any) => {
          console.warn(
            "YouTube error:",
            event.data,
            currentTrack.videoId
          );

          goToNext();
        },
      },
    });

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }

      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
      }

      playerRef.current = null;
      playerReadyRef.current = false;
    };
  }, [apiReady]);

  useEffect(() => {
    if (!playerReadyRef.current || !playerRef.current || !currentTrack) {
      return;
    }

    if (typeof playerRef.current.loadVideoById !== "function") {
      return;
    }

    playerRef.current.loadVideoById(currentTrack.videoId);

    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
  }, [playlistIndex, currentIndex, currentTrack]);

  const goToNext = () => {
    if (!currentPlaylist.tracks.length) return;

    setCurrentIndex(
      (index) => (index + 1) % currentPlaylist.tracks.length
    );
  };

  const goToPrevious = () => {
    if (!currentPlaylist.tracks.length) return;

    setCurrentIndex(
      (index) =>
        (index - 1 + currentPlaylist.tracks.length) %
        currentPlaylist.tracks.length
    );
  };

  const changePlaylist = (index: number) => {
    if (!playlists[index].tracks.length) return;

    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    setPlaylistIndex(index);
    setCurrentIndex(0);
  };

  const togglePlay = () => {
    if (!playerReadyRef.current || !playerRef.current) return;

    if (playing) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  };

  const seek = (value: number) => {
    if (!playerReadyRef.current || !playerRef.current || !duration) {
      return;
    }

    playerRef.current.seekTo(value, true);
    setCurrentTime(value);
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const progress =
    duration > 0
      ? Math.min(100, (currentTime / duration) * 100)
      : 0;

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-[28px] border border-[#e6c58b]/25 bg-[#24150f]/75 shadow-[0_24px_70px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,230,180,0.16)] backdrop-blur-3xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e6c58b]/15 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#d9573f]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f1d7a2]">
              Rajasthani Lok
            </span>
          </div>

          <span className="text-[10px] text-[#c8ad82]">
            {currentPlaylist.name}
          </span>
        </div>

        {/* Playlist selector */}
        <div className="flex gap-2 overflow-x-auto px-4 py-3">
          {playlists.map((playlist, index) => (
            <button
              key={playlist.name}
              type="button"
              onClick={() => changePlaylist(index)}
              disabled={!playlist.tracks.length}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-medium transition ${
                playlistIndex === index
                  ? "border-[#d88b45] bg-[#a94f32] text-[#fff1d2]"
                  : playlist.tracks.length
                    ? "border-[#e6c58b]/15 bg-[#fff1d2]/5 text-[#d8c29d] hover:bg-[#fff1d2]/10"
                    : "cursor-not-allowed border-[#e6c58b]/10 bg-[#fff1d2]/5 text-[#d8c29d]/25"
              }`}
            >
              {playlist.name}
            </button>
          ))}
        </div>

        {/* Compact visible YouTube player */}
        <div className="relative aspect-video w-full overflow-hidden bg-[#110b08] sm:h-[145px] sm:aspect-auto">
          <div
            id="youtube-radio-player"
            className="h-full w-full"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#24150f] to-transparent" />
        </div>

        {/* Player controls */}
        <div className="px-4 pb-4 pt-3 sm:px-5">

          <div className="flex items-center gap-3">

            {/* Vinyl */}
            <div
              className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#e6c58b]/20 bg-[radial-gradient(circle,#24150f_0_12%,#5b3020_13%_17%,#090706_18%_100%)] shadow-lg ${
                playing ? "animate-spin" : ""
              }`}
              style={{ animationDuration: "8s" }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#d88b45] ring-2 ring-[#f1d7a2]/20" />
            </div>

            {/* Track */}
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold text-[#fff1d2]">
                {currentTrack?.title ?? "No songs yet"}
              </div>

              <div className="truncate text-xs text-[#c8ad82]">
                {currentTrack?.artist ?? "Add a recording"}
              </div>
            </div>

            {/* Previous */}
            <button
              type="button"
              onClick={goToPrevious}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-lg text-[#d8c29d] transition hover:bg-[#fff1d2]/10 hover:text-[#fff1d2] sm:flex"
              aria-label="Previous song"
            >
              ‹‹
            </button>

            {/* Play */}
            <button
              type="button"
              onClick={togglePlay}
              disabled={!playerReadyRef.current || !currentTrack}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#e2a05b] to-[#a94f32] text-lg text-[#fff1d2] shadow-[0_8px_25px_rgba(169,79,50,0.4)] ring-1 ring-[#f1d7a2]/30 transition hover:scale-105 disabled:opacity-50"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? "❚❚" : "▶"}
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={goToNext}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-lg text-[#d8c29d] transition hover:bg-[#fff1d2]/10 hover:text-[#fff1d2] sm:flex"
              aria-label="Next song"
            >
              ››
            </button>
          </div>

          {/* Seek */}
          <div className="mt-2">
            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) =>
                seek(Number(event.target.value))
              }
              disabled={!playerReadyRef.current || duration <= 0}
              className="h-5 w-full cursor-pointer accent-[#d88b45] disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Seek through song"
              style={{
                background: `linear-gradient(to right, #d88b45 ${progress}%, rgba(241,215,162,0.14) ${progress}%)`,
              }}
            />
          </div>

          {/* Bottom row */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] tabular-nums text-[#aa906c]">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <div className="flex gap-2 sm:hidden">
              <button
                type="button"
                onClick={goToPrevious}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff1d2]/10 text-[#e6c58b]"
                aria-label="Previous song"
              >
                ‹‹
              </button>

              <button
                type="button"
                onClick={goToNext}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff1d2]/10 text-[#e6c58b]"
                aria-label="Next song"
              >
                ››
              </button>
            </div>

            <span className="text-[10px] uppercase tracking-wider text-[#806b50]">
              Folk Radio
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}