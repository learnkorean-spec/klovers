import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

type Props = React.VideoHTMLAttributes<HTMLVideoElement> & {
  src: string;
  poster: string;
  label: string;
  isAr: boolean;
};

/**
 * A short silent clip that replaces a still picture on the homepage.
 * The picture stays as the poster; the file loads only once the clip scrolls
 * into view, and never for visitors who ask for reduced motion (they can still
 * press play).
 */
const HomeClip = ({ src, poster, label, isAr, loop = true, className = "", style, ...rest }: Props) => {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!stopped.current && !video.ended) video.play()?.catch(() => {});
    }, { threshold: 0.4 });
    obs.observe(video);
    return () => obs.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) video.play()?.catch(() => {});
    else video.pause();
  };

  const action = playing
    ? (isAr ? "إيقاف الفيديو" : "Pause video")
    : (isAr ? "تشغيل الفيديو" : "Play video");

  return (
    <div className="relative">
      <video
        {...rest}
        ref={ref}
        src={src}
        poster={poster}
        aria-label={label}
        muted
        playsInline
        loop={loop}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={className}
        style={style}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={action}
        className="absolute bottom-2 end-2 flex h-11 w-11 items-center justify-center rounded-full bg-charcoal/60 text-white"
      >
        {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
};

export default HomeClip;
