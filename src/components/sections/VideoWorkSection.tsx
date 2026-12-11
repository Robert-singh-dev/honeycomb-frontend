"use client";

import { useEffect, useId } from "react";
import { Fancybox } from "@fancyapps/ui";
import {
  cleanText,
  resolveSectionImage,
} from "@/components/sections/section-helpers";
import type {
  VideoWorkHydrated,
  VideoWorkItem,
} from "@/lib/honeycomb-hydrate";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/video_work.css";

function getVideoItems(data: BaseSectionData): VideoWorkItem[] {
  const raw = Array.isArray(data.video_work_items)
    ? (data.video_work_items as Array<Record<string, unknown>>)
    : [];

  if (raw.length === 0) {
    const hydrated = data._hydrated as VideoWorkHydrated | null | undefined;
    return hydrated?.items ?? [];
  }

  return raw
    .map((video) => {
      const thumb = resolveSectionImage(video.video_thumbnail, "", "");
      const videoUrl = cleanText(video.video_url);
      const title = cleanText(video.video_title);
      if (!thumb || !videoUrl) return null;
      return {
        videoUrl,
        thumbUrl: thumb.url,
        alt: thumb.alt || title,
        title,
        isMp4: /\.mp4($|\?)/i.test(videoUrl),
      };
    })
    .filter((v): v is VideoWorkItem => v !== null);
}

export default function VideoWorkSection(data: BaseSectionData) {
  const uid = useId().replace(/:/g, "");
  const fancyboxGroup = `ym_gallery_${uid}`;
  const items = getVideoItems(data);

  useEffect(() => {
    if (items.length === 0) return;
    Fancybox.bind(`[data-fancybox="${fancyboxGroup}"]`, {
      Carousel: {
        Toolbar: {
          display: {
            left: ["infobar"],
            middle: [],
            right: ["close"],
          },
        },
      },
    });
    return () => {
      Fancybox.unbind(`[data-fancybox="${fancyboxGroup}"]`);
    };
  }, [fancyboxGroup, items.length]);

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="ym_gallery_section mt-4 mt-md-5">
      <div className="container">
        <div className="ym_gallery_grid">
          {items.map((video, index) => (
            <a
              key={index}
              href={video.videoUrl}
              className="ym_gallery_card"
              data-fancybox={fancyboxGroup}
              data-type={video.isMp4 ? "html5video" : undefined}
              data-caption={video.title}
            >
              <img
                src={video.thumbUrl}
                className="ym_gallery_thumb"
                alt={video.alt || video.title}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
              <span className="ym_gallery_play_btn">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <div className="ym_gallery_overlay">
                {video.title && (
                  <h3 className="ym_gallery_title">{video.title}</h3>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
