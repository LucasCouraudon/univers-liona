import React, { useState } from 'react';
import { X, Camera, Loader2, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { compressArtworkImage } from '../lib/imageOptimizer';
import { useTheme } from '../contexts/ThemeContext';

interface AddArtworkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onArtworkAdded: () => void;
}

export const AddArtworkModal: React.FC<AddArtworkModalProps> = ({
  isOpen,
  onClose,
  onArtworkAdded,
}) => {
  const { isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [technique, setTechnique] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    setFiles((prev) => [...prev, ...selectedFiles]);
    const newPreviews = selectedFiles.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) {
      setError('Veuillez sélectionner au moins une photographie de l’œuvre.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      setStatusText(`Préparation de ${files.length} photographie(s)...`);

      const uploadedUrls = await Promise.all(
        files.map(async (file) => {
          const compressedFile = await compressArtworkImage(file);
          const { error: uploadError } = await supabase.storage
            .from('paintings')
            .upload(compressedFile.name, compressedFile, {
              contentType: 'image/webp',
              upsert: false,
            });

          if (uploadError) throw uploadError;

          const { data: publicUrlData } = supabase.storage
            .from('paintings')
            .getPublicUrl(compressedFile.name);

          return publicUrlData.publicUrl;
        })
      );

      setStatusText('Inscription au catalogue...');
      const { error: insertError } = await supabase.from('artworks').insert({
        title: title.trim(),
        technique: technique.trim(),
        dimensions: dimensions.trim(),
        description: description.trim(),
        image_url: uploadedUrls[0],
        images: uploadedUrls,
      });

      if (insertError) throw insertError;

      setTitle('');
      setTechnique('');
      setDimensions('');
      setDescription('');
      setFiles([]);
      setPreviews([]);
      onArtworkAdded();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la publication.');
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

        {/* En-tête éditorial */}
        <div>
          <span
            className={`block text-[10px] tracking-[0.25em] uppercase ${
              isDark ? 'text-amber-300/75' : 'text-amber-800/75'
            }`}
          >
            Atelier · Nouvelle entrée
          </span>
          <h2 className="font-serif-poetic mt-1 text-3xl font-semibold">
            Inscrire une œuvre
          </h2>
          <div
            className={`mt-4 h-[1px] w-12 ${
              isDark ? 'bg-amber-300/35' : 'bg-amber-800/30'
            }`}
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Zone photographies façon planche contact */}
          <div>
            <span className="mb-2 block text-[11px] tracking-[0.14em] uppercase opacity-75">
              Photographies
            </span>

            {previews.length > 0 && (
              <div className="mb-3 grid grid-cols-3 gap-2.5">
                {previews.map((src, idx) => (
                  <div
                    key={idx}
                    className={`relative aspect-square overflow-hidden rounded-lg border ${
                      isDark ? 'border-white/15 bg-[#080C18]' : 'border-stone-200 bg-white'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Vue ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-1.5 left-1.5 bg-black/75 px-2 py-0.5 text-[9px] tracking-wider uppercase text-amber-200">
                        Couverture
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-white transition-colors hover:bg-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label
              className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3.5 transition-colors ${
                isDark
                  ? 'border-white/15 bg-[#090E1E] hover:border-amber-300/45'
                  : 'border-stone-300/90 bg-white hover:border-stone-500'
              }`}
            >
              <div className="flex items-center gap-3">
                <Camera
                  className={`h-4 w-4 shrink-0 ${
                    isDark ? 'text-amber-300/80' : 'text-stone-600'
                  }`}
                />
                <div className="text-left">
                  <span className="block text-xs font-medium">
                    {previews.length > 0
                      ? 'Ajouter d’autres vues (détails, cadre...)'
                      : 'Choisir les photographies du tableau'}
                  </span>
                  <span className="block text-[11px] opacity-55">
                    Plusieurs fichiers possibles · Optimisation automatique
                  </span>
                </div>
              </div>
              <Plus className="h-4 w-4 shrink-0 opacity-60" />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Titre */}
          <div>
            <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
              Titre de la toile
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Le cœur d'or de Notre univers"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                isDark
                  ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                  : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
              }`}
            />
          </div>

          {/* Technique & Dimensions */}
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
                placeholder="Huile et feuilles d'or"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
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
                placeholder="50 / 70 cm"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
                }`}
              />
            </div>
          </div>

          {/* Poème / Récit */}
          <div>
            <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
              Poème & récit de l'œuvre
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Les mots qui accompagnent cette création..."
              className={`font-serif-poetic w-full rounded-xl border px-4 py-3 text-base leading-relaxed outline-hidden transition-colors ${
                isDark
                  ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                  : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
              }`}
            />
          </div>

          {error && (
            <p className="border-l-2 border-rose-500 pl-3 text-xs text-rose-400">{error}</p>
          )}

          {/* Boutons d'action sobres */}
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
              <span>{statusText || 'Publier au catalogue'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};