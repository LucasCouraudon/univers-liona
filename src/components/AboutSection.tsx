import React, { useState, useEffect, useCallback } from 'react';
import { Send, Check, Trash2, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

interface ContactMessage {
  id: string;
  sender_name: string;
  content: string;
  created_at: string;
}

export const AboutSection: React.FC = () => {
  const { isDark } = useTheme();
  const { isAdmin } = useAuth();

  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [receivedMessages, setReceivedMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const fetchMessages = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingMessages(true);
    const { data } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });
    setReceivedMessages((data as ContactMessage[]) || []);
    setLoadingMessages(false);
  }, [isAdmin]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);

    try {
      const { error: insertError } = await supabase.from('messages').insert({
        sender_name: name.trim(),
        content: message.trim(),
      });

      if (insertError) throw insertError;

      setSent(true);
      setName('');
      setMessage('');
      if (isAdmin) fetchMessages();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    await supabase.from('messages').delete().eq('id', id);
    setReceivedMessages((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <section className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      {/* En-tête éditorial */}
      <div>
        <span
          className={`block text-[11px] tracking-[0.26em] uppercase ${
            isDark ? 'text-amber-300/75' : 'text-amber-800/75'
          }`}
        >
          Démarche & Inspiration
        </span>
        <h1 className="font-serif-poetic mt-2 text-3xl leading-[1.15] font-semibold sm:text-5xl">
          Peindre l'invisible pour consoler les cœurs
        </h1>
        <div
          className={`my-7 h-[1px] w-14 ${
            isDark ? 'bg-amber-300/40' : 'bg-amber-800/30'
          }`}
        />
      </div>

      {/* Texte littéraire avec lettrine */}
      <div
        className={`font-serif-poetic space-y-6 text-lg leading-[1.85] sm:text-[21px] ${
          isDark ? 'text-slate-200/95' : 'text-stone-700'
        }`}
      >
        <p className="poetic-dropcap">
          Chaque toile naît d'une émotion silencieuse, d'un souffle d'espoir déposé sur le papier
          ou la toile. À travers les transparences de l'aquarelle, la profondeur de l'huile et
          les éclats de feuilles d'or, Liona cherche à capturer ce que les yeux ne voient pas
          toujours mais que le cœur ressent.
        </p>
        <p>
          Guidée par sa <span className="font-semibold">Protectrice Bienveillante</span>, ses
          œuvres sont pensées comme des refuges : des lieux de paix où le bleu aide à respirer,
          le rose vient consoler, et l'or rappelle que même dans les nuits les plus profondes,
          la lumière finit toujours par revenir.
        </p>
      </div>

      {/* Citation mise en exergue */}
      <blockquote
        className={`font-serif-poetic my-12 border-l-2 py-1 pl-6 text-2xl leading-relaxed italic sm:text-[26px] ${
          isDark ? 'border-amber-300/60 text-amber-200/95' : 'border-amber-800/50 text-stone-900'
        }`}
      >
        « Et si vous laissiez votre cœur voir ce que vos yeux ne voient pas. »
      </blockquote>

      {/* Espace correspondance */}
      <div
        className={`mt-14 rounded-2xl border p-7 sm:p-10 transition-colors ${
          isDark
            ? 'border-amber-300/15 bg-[#0E162B]/85 text-[#EAE6DF]'
            : 'border-stone-200/90 bg-white/95 text-stone-900 shadow-[0_12px_40px_rgba(40,30,15,0.05)]'
        }`}
      >
        <span
          className={`block text-[10px] tracking-[0.25em] uppercase ${
            isDark ? 'text-amber-300/75' : 'text-amber-800/75'
          }`}
        >
          Correspondance
        </span>
        <h2 className="font-serif-poetic mt-1 text-2xl font-semibold sm:text-3xl">
          Écrire un mot à Liona
        </h2>
        <p
          className={`mt-2 text-xs leading-relaxed sm:text-sm ${
            isDark ? 'text-slate-400' : 'text-stone-500'
          }`}
        >
          Une émotion partagée autour d'une toile, une question ou simplement un message de
          bienveillance.
        </p>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div
              className={`flex items-center gap-3 border-l-2 py-2 pl-4 text-sm ${
                isDark
                  ? 'border-amber-300 text-amber-200'
                  : 'border-amber-800 text-stone-800'
              }`}
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>Merci pour votre message, il a bien été transmis à Liona.</span>
            </div>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="text-xs underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              Écrire un autre mot
            </button>
          </div>
        ) : (
          <form onSubmit={handleContact} className="mt-6 space-y-5">
            <div>
              <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                Votre prénom
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Camille"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-[#FBF9F5] text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
                }`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                Votre message
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Écrivez quelques mots..."
                className={`font-serif-poetic w-full rounded-xl border px-4 py-3 text-base leading-relaxed outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-[#FBF9F5] text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
                }`}
              />
            </div>

            {error && (
              <p className="border-l-2 border-rose-500 pl-3 text-xs text-rose-400">{error}</p>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={sending}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-medium tracking-[0.16em] uppercase transition-all ${
                  isDark
                    ? 'bg-amber-200 text-slate-950 hover:bg-amber-100'
                    : 'bg-stone-900 text-[#FBF9F5] hover:bg-stone-800'
                }`}
              >
                {sending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>{sending ? 'Envoi...' : 'Transmettre'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Boîte de réception visible uniquement par Liona (admin) */}
      {isAdmin && (
        <div
          className={`mt-10 rounded-2xl border p-7 sm:p-10 ${
            isDark
              ? 'border-amber-300/20 bg-[#0E162B]/85 text-[#EAE6DF]'
              : 'border-stone-200/90 bg-white/95 text-stone-900'
          }`}
        >
          <span
            className={`block text-[10px] tracking-[0.25em] uppercase ${
              isDark ? 'text-amber-300/75' : 'text-amber-800/75'
            }`}
          >
            Espace privé · Boîte de réception
          </span>
          <h3 className="font-serif-poetic mt-1 text-2xl font-semibold">
            Mots reçus ({receivedMessages.length})
          </h3>

          {loadingMessages ? (
            <p className="mt-4 text-xs opacity-60">Chargement des messages...</p>
          ) : receivedMessages.length === 0 ? (
            <p className="mt-4 text-xs opacity-60">Aucun message reçu pour le moment.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {receivedMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                    isDark
                      ? 'border-white/10 bg-[#090E1E]/80'
                      : 'border-stone-200/80 bg-[#FBF9F5]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-xs font-semibold ${
                          isDark ? 'text-amber-200' : 'text-stone-900'
                        }`}
                      >
                        {msg.sender_name}
                      </span>
                      <span className="text-[11px] opacity-50">
                        {new Date(msg.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <p
                      className={`font-serif-poetic mt-2 text-base leading-relaxed whitespace-pre-line ${
                        isDark ? 'text-slate-200' : 'text-stone-700'
                      }`}
                    >
                      {msg.content}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteMessage(msg.id)}
                    title="Supprimer ce message"
                    className="shrink-0 p-1.5 text-rose-400/75 transition-colors hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};