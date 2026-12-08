import { useEffect, useRef, useState } from "react";

type Props = {
  video?: { url: string; poster: string };
  // True while a payment is running, so the narration doesn't play behind checkout.
  paused: boolean;
};

const photo = (
  <img src="/images/sanskaar-krishn.webp" alt="श्री कृष्ण" className="mx-auto max-h-[52vh] w-full rounded-3xl object-cover" />
);

// The picture on the trial screen: a video that plays once, with sound, and stays on its last frame
// (tap to pause or play), or a photo.
export default function TrialMedia({ video: source, paused }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Set when the browser would not start the video with sound.
  const [needsTap, setNeedsTap] = useState(false);
  const [failed, setFailed] = useState(false);
  const [stopped, setStopped] = useState(false);
  // A video the visitor paused stays paused when checkout closes.
  const pausedByTap = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) return video.pause();
    if (video.ended || pausedByTap.current) return;
    video.play().catch((error: DOMException) => {
      // Any other rejection means the video was paused or removed meanwhile.
      if (error.name !== "NotAllowedError") return;
      setNeedsTap(true);
      video.muted = true;
      video.play().catch(() => {});
    });
  }, [paused]);

  if (!source || failed) return photo;

  // Anything started by a tap plays with sound. An ended video starts over.
  function playWithSound(video: HTMLVideoElement) {
    pausedByTap.current = false;
    setNeedsTap(false);
    video.muted = false;
    video.play().catch(() => setNeedsTap(true));
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) return playWithSound(video);
    pausedByTap.current = true;
    video.pause();
  }

  function restartWithSound() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    playWithSound(video);
  }

  return (
    // 4:5 like the videos.
    <div className="relative aspect-4/5 w-full overflow-hidden rounded-3xl bg-white/3">
      <video
        ref={videoRef}
        src={source.url}
        poster={source.poster}
        playsInline
        preload="auto"
        onPlay={() => setStopped(false)}
        onPause={() => setStopped(true)}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={togglePlay}
        disabled={paused}
        aria-label={stopped ? "वीडियो चलाएँ" : "वीडियो रोकें"}
        className="absolute inset-0 flex items-center justify-center"
      >
        {stopped && !paused && (
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink/70 text-2xl text-white">▶</span>
        )}
      </button>
      {needsTap && (
        <button
          type="button"
          onClick={restartWithSound}
          disabled={paused}
          className="absolute right-3 bottom-3 rounded-full bg-ink/80 px-4 py-2 text-sm font-semibold text-white"
        >
          🔊 आवाज़ के साथ देखें
        </button>
      )}
    </div>
  );
}
