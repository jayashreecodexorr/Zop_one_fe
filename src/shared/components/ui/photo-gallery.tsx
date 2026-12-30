import { useState } from 'react';
import type { PhotoGalleryProps } from './record-panel.types';

const THUMBS = 4;

/** A big photo, four small ones that replace it, and how many more there are. */
export function PhotoGallery({ photos, captions = [], alt }: PhotoGalleryProps) {
  const [shown, setShown] = useState(0);
  const place = shown < photos.length ? shown : 0;
  const main = photos[place];
  const caption = captions[place];
  const more = photos.length - THUMBS - 1;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-md bg-slate-100">
        {main && (
          // Photos come from uploads and the DMS; their size is not known
          // eslint-disable-next-line @next/next/no-img-element
          <img src={main} alt={caption ?? alt} className="size-full object-cover" />
        )}
        {main && caption && (
          <span className="bg-ink absolute bottom-2 left-2 rounded-md px-2 py-0.5 text-xs text-white">
            {caption}
          </span>
        )}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {photos.slice(1, THUMBS + 1).map((photo, index) => (
          <button
            key={`${photo}-${index}`}
            type="button"
            aria-label={captions[index + 1] ?? `${alt} ${index + 2}`}
            onClick={() => setShown(index + 1)}
            className="aspect-[4/3] overflow-hidden rounded-md bg-slate-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="size-full object-cover" />
          </button>
        ))}
        {more > 0 && (
          <span className="bg-ink flex aspect-[4/3] items-center justify-center rounded-md text-sm font-semibold text-white">
            +{more}
          </span>
        )}
      </div>
    </div>
  );
}
