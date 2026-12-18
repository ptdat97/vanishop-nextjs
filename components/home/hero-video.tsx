"use client";

import { ResponsiveImage, type ResponsiveSources } from "components/content/responsive-image";
import { useState, type ReactNode } from "react";

type Source = { src: string; type: string };

/**
 * Video đầu trang (`extras_video_hero`). Thẻ `video` chỉ nhận một `poster`, nên khi Admin chọn poster mobile riêng thì poster
 * là lớp ảnh phủ, ẩn khi video chạy (như Blade).
 */
export function HeroVideo({
  video,
  videoMobile,
  poster,
  posterImage,
  autoplay,
  loop,
  first,
  children,
}: {
  video: Source;
  videoMobile: Source | null;
  poster: string;
  posterImage: ResponsiveSources;
  autoplay: boolean;
  loop: boolean;
  first: boolean;
  children?: ReactNode;
}) {
  const [started, setStarted] = useState(false);
  const overlay = posterImage?.mobile && poster;
  return (
    <section className="relative">
      <video
        poster={overlay ? undefined : poster || undefined}
        autoPlay={autoplay}
        muted={autoplay}
        loop={loop}
        playsInline
        controls={!autoplay}
        preload={first ? "auto" : "metadata"}
        onPlaying={() => setStarted(true)}
        className="h-[70vh] w-full object-cover"
      >
        {videoMobile ? <source src={videoMobile.src} type={videoMobile.type} media="(max-width: 767px)" /> : null}
        <source src={video.src} type={video.type} />
      </video>
      {overlay && !started ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <ResponsiveImage image={posterImage} src={poster} sizes="100vw" alt="" className="h-full w-full object-cover" />
        </div>
      ) : null}
      {children}
    </section>
  );
}
