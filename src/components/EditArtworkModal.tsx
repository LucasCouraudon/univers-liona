import React, { useState, useEffect } from 'react';
import { X, Loader2, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { compressArtworkImage } from '../lib/imageOptimizer';
import type { Artwork } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface EditArtworkModalProps {
  artwork: Artwork | null;
  onClose: () => void;
  onArtworkUpdated: () => void;
}

export const EditArtworkModal: React.FC<EditArtworkModalProps> = ({
  artwork,
  onClose,
  onArtworkUpdated,
}) => {
  const { isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [technique, setTechnique] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [description, setDescription] = useState('');
  const [existingUrls, setExistingUrls] = useState<string[]>([]);
  const [removedUrls, setRemovedUrls] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (artwork) {
      setTitle(artwork.title);
      setTechnique(artwork.technique);
      setDimensions(artwork.dimensions);
      setDescription(artwork.description);
      const initialImages =
        artwork.images && artwork.images.length > 0 ? artwork.images : [artwork.image_url];
      setExistingUrls(initialImages);
      setRemovedUrls([]);
      setNewFiles([]);
      setNewPreviews([]);
      setError(null);
    }
  }, [artwork]);

  if (!artwork) return null;

  const handleNewFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;
    setNewFiles((prev) => [...prev, ...selected]);
    setNewPreviews((prev) => [...prev, ...selected.map((f) => URL.createObjectURL(f))]);
  };

  const handleRemoveExisting = (urlToRemove: string) => {
    setExistingUrls((prev) => prev.filter((u) => u !== urlToRemove));
    setRemovedUrls((prev) => [...prev, urlToRemove]);
  };

  const handleRemoveNew = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (existingUrls.length + newFiles.length === 0) {
      setError('Une œuvre doit conserver au moins une photographie.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let uploadedNewUrls: string[] = [];
      if (newFiles.length > 0) {
        setStatusText(`Envoi de ${newFiles.length} photographie(s)...`);
        uploadedNewUrls = await Promise.all(
          newFiles.map(async (file) => {
            const compressed = await compressArtworkImage(file);
            const { error: uploadErr } = await supabase.storage
              .from('paintings')
              .upload(compressed.name, compressed, { contentType: 'image/webp' });
            if (uploadErr) throw uploadErr;

            const { data } = supabase.storage.from('paintings').getPublicUrl(compressed.name);
            return data.publicUrl;
          })
        );
      }

      if (removedUrls.length > 0) {
        const filesToDelete = removedUrls
          .map((u) => u.split('/').pop())
          .filter((name): name is string => Boolean(name));
        if (filesToDelete.length > 0) {
          await supabase.storage.from('paintings').remove(filesToDelete);
        }
      }

      const finalImages = [...existingUrls, ...uploadedNewUrls];

      setStatusText('Mise à jour...');
      const { error: updateError } = await supabase
        .from('artworks')
        .update({
          title: title.trim(),
          technique: technique.trim(),
          dimensions: dimensions.trim(),
          description: description.trim(),
          image_url: finalImages[0],
          images: finalImages,
        })
        .eq('id', artwork.id);

      if (updateError) throw updateError;

      onArtworkUpdated();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la modification.');
    } finally {
      setLoading(false);
      setStatusText(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-xs">
      <div
        className={`relative my-8 w-full max-w-xl rounded-2xl border p-7 sm:p-9 shadow-2xl transition-colors ${
          isDark
            ? 'border-amber-200/20 bg-[#0D1426] text-[#EAE6DF]'
            : 'border-stone-200 bg-[#FBF9F5] text-stone-900'
        }`}
      >
        <button
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-6 right-6 p-1.5 opacity-55 transition-opacity hover:opacity-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div>
          <span
            className={`block text-[10px] tracking-[0.25em] uppercase ${
              isDark ? 'text-amber-300/75' : 'text-amber-800/75'
            }`}
          >
            Atelier · Révision
          </span>
          <h2 className="font-serif-poetic mt-1 text-3xl font-semibold">
            Modifier la notice
          </h2>
          <div
            className={`mt-4 h-[1px] w-12 ${
              isDark ? 'bg-amber-300/35' : 'bg-amber-800/30'
            }`}
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <span className="mb-2 block text-[11px] tracking-[0.14em] uppercase opacity-75">
              Photographies
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {existingUrls.map((url, idx) => (
                <div
                  key={url}
                  className={`relative aspect-square overflow-hidden rounded-lg border ${
                    isDark ? 'border-white/15 bg-[#080C18]' : 'border-stone-200 bg-white'
                  }`}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 bg-black/75 px-2 py-0.5 text-[9px] tracking-wider uppercase text-amber-200">
                      Couverture
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveExisting(url)}
                    className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {newPreviews.map((src, idx) => (
                <div
                  key={src}
                  className="relative aspect-square overflow-hidden rounded-lg border border-emerald-500/40"
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <span className="absolute bottom-1.5 left-1.5 bg-emerald-950/85 px-2 py-0.5 text-[9px] tracking-wider uppercase text-emerald-200">
                    Ajoutée
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveNew(idx)}
                    className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              <label
                className={`flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] hover:border-amber-300/45'
                    : 'border-stone-300/90 bg-white hover:border-stone-500'
                }`}
              >
                <Plus className="mb-1 h-4 w-4 opacity-70" />
                <span className="text-[10px] tracking-wider uppercase opacity-75">Ajouter</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleNewFilesChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
              Titre de la toile
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                isDark
                  ? 'border-white/15 bg-[#090E1E] text-white focus:border-amber-300/60'
                  : 'border-stone-300/90 bg-white text-stone-900 focus:border-stone-800'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                Technique
              </label>
              <input
                type="text"
                required
                value={technique}
                onChange={(e) => setTechnique(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-white text-stone-900 focus:border-stone-800'
                }`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                Dimensions
              </label>
              <input
                type="text"
                required
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-white text-stone-900 focus:border-stone-800'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
              Poème & récit de l'œuvre
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`font-serif-poetic w-full rounded-xl border px-4 py-3 text-base leading-relaxed outline-hidden transition-colors ${
                isDark
                  ? 'border-white/15 bg-[#090E1E] text-white focus:border-amber-300/60'
                  : 'border-stone-300/90 bg-white text-stone-900 focus:border-stone-800'
              }`}
            />
          </div>

          {error && (
            <p className="border-l-2 border-rose-500 pl-3 text-xs text-rose-400">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs tracking-wider uppercase opacity-65 transition-opacity hover:opacity-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-xs font-medium tracking-[0.16em] uppercase transition-all ${
                isDark
                  ? 'bg-amber-200 text-slate-950 hover:bg-amber-100'
                  : 'bg-stone-900 text-[#FBF9F5] hover:bg-stone-800'
              }`}
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{statusText || 'Enregistrer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};