import React, { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Trash2,
  Pencil,
  Send,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import type { Artwork } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

interface ArtworkCardProps {
  artwork: Artwork;
  index: number;
  onToggleLike: (artworkId: string, currentlyLiked: boolean) => Promise<void>;
  onAddComment: (artworkId: string, content: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  onEditArtwork: (artwork: Artwork) => void;
  onDeleteArtwork: (artworkId: string, images: string[]) => Promise<void>;
  onSelectArtwork: (artwork: Artwork, initialIndex?: number) => void;
  onRequireAuth: () => void;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({
  artwork,
  index,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onEditArtwork,
  onDeleteArtwork,
  onSelectArtwork,
  onRequireAuth,
}) => {
  const { isDark } = useTheme();
  const { user, isAdmin } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [currentImgIdx, setCurrentImgIdx] = useState(0);

  const photos =
    artwork.images && artwork.images.length > 0 ? artwork.images : [artwork.image_url];
  const safeIdx = currentImgIdx >= photos.length ? 0 : currentImgIdx;

  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIdx((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIdx((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const handleLikeClick = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    await onToggleLike(artwork.id, artwork.is_liked_by_me);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!commentText.trim()) return;

    setSubmitting(true);
    try {
      await onAddComment(artwork.id, commentText.trim());
      setCommentText('');
      setCommentsOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?oeuvre=${artwork.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${artwork.title} — Liona`,
          text: `« ${artwork.title} » — Peinture et poème de Liona`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback copie
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <article
      id={`artwork-${artwork.id}`}
      className={`overflow-hidden rounded-2xl border transition-all duration-500 ${
        isDark
          ? 'border-amber-300/20 bg-[#0E162B]/90 text-[#EAE6DF] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
          : 'border-stone-200/90 bg-white/95 text-stone-900 shadow-[0_12px_40px_rgba(40,30,15,0.06)]'
      }`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Colonne Gauche : Écrin du tableau */}
        <div
          className={`flex flex-col justify-between border-b p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 ${
            isDark
              ? 'border-amber-300/10 bg-[#0A1021]'
              : 'border-stone-100 bg-[#F7F4EE]'
          }`}
        >
          <div className="lg:sticky lg:top-24">
            <div
              onClick={() => onSelectArtwork(artwork, safeIdx)}
              className="group relative flex cursor-zoom-in items-center justify-center overflow-hidden rounded-xl"
            >
              <img
                src={photos[safeIdx]}
                alt={artwork.title}
                loading="lazy"
                className="max-h-[480px] w-full rounded-lg object-contain shadow-md transition-transform duration-700 group-hover:scale-[1.02]"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevPhoto}
                    aria-label="Photo précédente"
                    className="absolute left-2 rounded-full bg-black/55 p-2 text-white backdrop-blur-xs transition-transform hover:scale-110 hover:bg-black/80"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextPhoto}
                    aria-label="Photo suivante"
                    className="absolute right-2 rounded-full bg-black/55 p-2 text-white backdrop-blur-xs transition-transform hover:scale-110 hover:bg-black/80"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}

              <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3 w-3" />
                <span>Zoom</span>
              </span>
            </div>

            {/* Miniatures si plusieurs photos */}
            {photos.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-2">
                {photos.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setCurrentImgIdx(idx)}
                    className={`h-12 w-12 overflow-hidden rounded-md transition-all ${
                      idx === safeIdx
                        ? isDark
                          ? 'ring-2 ring-amber-300'
                          : 'ring-2 ring-amber-700'
                        : 'opacity-50 hover:opacity-90'
                    }`}
                  >
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Cartel technique sous l'image */}
            <div
              className={`mt-5 flex items-center justify-between border-t pt-3 text-[11px] tracking-[0.14em] uppercase ${
                isDark
                  ? 'border-white/10 text-slate-400'
                  : 'border-stone-200/80 text-stone-500'
              }`}
            >
              <span>{artwork.technique}</span>
              <span>{artwork.dimensions}</span>
            </div>
          </div>
        </div>

        {/* Colonne Droite : Poème & Interactions */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
          <div>
            {/* En-tête */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <span
                  className={`block text-[11px] tracking-[0.22em] uppercase ${
                    isDark ? 'text-amber-300/75' : 'text-amber-800/75'
                  }`}
                >
                  Œuvre N° {String(index + 1).padStart(2, '0')}
                </span>
                <h2 className="font-serif-poetic mt-1 text-2xl leading-snug font-semibold sm:text-3xl">
                  {artwork.title}
                </h2>
              </div>

              {isAdmin && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => onEditArtwork(artwork)}
                    title="Modifier cette œuvre"
                    className={`rounded-lg p-2 transition-colors ${
                      isDark
                        ? 'text-amber-300/80 hover:bg-amber-300/10 hover:text-amber-300'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Supprimer définitivement « ${artwork.title} » ?`)) {
                        onDeleteArtwork(artwork.id, photos);
                      }
                    }}
                    title="Supprimer cette œuvre"
                    className="rounded-lg p-2 text-rose-400/80 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div
              className={`my-5 h-[1px] w-12 ${
                isDark ? 'bg-amber-300/35' : 'bg-amber-800/25'
              }`}
            />

            {/* Texte poétique */}
            <div
              className={`font-serif-poetic poetic-dropcap text-lg leading-[1.8] whitespace-pre-line sm:text-[19px] ${
                isDark ? 'text-slate-200/95' : 'text-stone-700'
              }`}
            >
              {artwork.description}
            </div>
          </div>

          {/* Barre d'interactions + Livre d'or */}
          <div
            className={`mt-8 border-t pt-4 ${
              isDark ? 'border-white/10' : 'border-stone-200/80'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-5">
                <button
                  onClick={handleLikeClick}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition-all ${
                    artwork.is_liked_by_me
                      ? 'bg-rose-500/15 text-rose-500 ring-1 ring-rose-500/30'
                      : isDark
                        ? 'bg-white/5 text-slate-300 hover:bg-white/10'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      artwork.is_liked_by_me ? 'fill-rose-500 text-rose-500' : ''
                    }`}
                  />
                  <span>
                    {artwork.likes_count} {artwork.likes_count > 1 ? 'cœurs' : 'cœur'}
                  </span>
                </button>

                <button
                  onClick={() => setCommentsOpen((prev) => !prev)}
                  className={`flex items-center gap-1.5 transition-opacity hover:opacity-80 ${
                    isDark ? 'text-slate-300' : 'text-stone-600'
                  }`}
                >
                  <MessageCircle className="h-3.5 w-3.5 opacity-75" />
                  <span>
                    {artwork.comments.length}{' '}
                    {artwork.comments.length > 1 ? 'mots doux' : 'mot doux'}
                  </span>
                </button>
              </div>

              <button
                onClick={handleShare}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                  isDark
                    ? 'text-amber-300/90 hover:bg-amber-300/10'
                    : 'text-amber-900 hover:bg-amber-50'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Lien copié</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Partager</span>
                  </>
                )}
              </button>
            </div>

            {/* Espace Commentaires */}
            {(commentsOpen || artwork.comments.length > 0) && (
              <div className="mt-4 space-y-2.5">
                {artwork.comments.map((comment) => {
                  const canDelete = isAdmin || user?.id === comment.user_id;
                  return (
                    <div
                      key={comment.id}
                      className={`flex items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs ${
                        isDark ? 'bg-[#090E1E]/80' : 'bg-[#F7F4EE]'
                      }`}
                    >
                      <div>
                        <span
                          className={`font-semibold ${
                            isDark ? 'text-amber-200' : 'text-stone-900'
                          }`}
                        >
                          {comment.author_name}
                        </span>
                        <p
                          className={`mt-0.5 leading-relaxed ${
                            isDark ? 'text-slate-300' : 'text-stone-600'
                          }`}
                        >
                          {comment.content}
                        </p>
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => onDeleteComment(comment.id)}
                          title="Supprimer ce message"
                          className="shrink-0 p-1 text-rose-400/75 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}

                <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onFocus={() => {
                      if (!user) onRequireAuth();
                    }}
                    placeholder={
                      user
                        ? 'Écrire un mot doux...'
                        : 'Connectez-vous pour laisser un mot doux...'
                    }
                    className={`w-full rounded-xl border px-3.5 py-2 text-xs outline-hidden transition-colors ${
                      isDark
                        ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-500 focus:border-amber-300'
                        : 'border-stone-200 bg-[#F7F4EE] text-stone-900 placeholder:text-stone-400 focus:border-amber-700'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={submitting || !commentText.trim()}
                    aria-label="Publier"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all disabled:opacity-35 ${
                      isDark
                        ? 'bg-amber-300 text-slate-950 hover:bg-amber-200'
                        : 'bg-stone-900 text-white hover:bg-stone-800'
                    }`}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};