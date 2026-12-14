import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Artwork } from '../types';

interface ArtworkModalProps {
  artwork: Artwork | null;
  initialIndex?: number;
  onClose: () => void;
}

export const ArtworkModal: React.FC<ArtworkModalProps> = ({
  artwork,
  initialIndex = 0,
  onClose,
}) => {
  const [currentIdx, setCurrentIdx] = useState(initialIndex);

  useEffect(() => {
    setCurrentIdx(initialIndex);
  }, [artwork, initialIndex]);

  if (!artwork) return null;

  const photos =
    artwork.images && artwork.images.length > 0 ? artwork.images : [artwork.image_url];
  const safeIdx = currentIdx >= photos.length ? 0 : currentIdx;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
    >
      <button
        onClick={onClose}
        aria-label="Fermer"
        className="absolute top-4 right-4 z-10 rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/25"
      >
        <X className="h-6 w-6" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex items-center justify-center"
      >
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() =>
              setCurrentIdx((prev) => (prev === 0 ? photos.length - 1 : prev - 1))
            }
            className="absolute left-2 rounded-full bg-black/60 p-3 text-white hover:bg-white/20 sm:-left-14"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <img
          src={photos[safeIdx]}
          alt={artwork.title}
          className="max-h-[80vh] max-w-full rounded-xl object-contain shadow-2xl"
        />

        {photos.length > 1 && (
          <button
            type="button"
            onClick={() =>
              setCurrentIdx((prev) => (prev === photos.length - 1 ? 0 : prev + 1))
            }
            className="absolute right-2 rounded-full bg-black/60 p-3 text-white hover:bg-white/20 sm:-right-14"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      <div onClick={(e) => e.stopPropagation()} className="mt-4 text-center text-white">
        <h3 className="font-serif-poetic text-2xl font-semibold">{artwork.title}</h3>
        <p className="text-xs text-amber-300/90">
          {artwork.technique} • {artwork.dimensions}
          {photos.length > 1 && ` — Photo ${safeIdx + 1} sur ${photos.length}`}
        </p>
      </div>
    </div>
  );
};