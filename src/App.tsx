import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { supabase } from './lib/supabase';
import type { Artwork, Comment } from './types';
import { useTheme } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { ArtworkCard } from './components/ArtworkCard';
import { ArtworkModal } from './components/ArtworkModal';
import { AddArtworkModal } from './components/AddArtworkModal';
import { EditArtworkModal } from './components/EditArtworkModal';
import { AuthModal } from './components/AuthModal';
import { AboutSection } from './components/AboutSection';

export function App() {
  const { isDark } = useTheme();
  const { user, profile, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'gallery' | 'about'>('gallery');
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedModal, setSelectedModal] = useState<{ artwork: Artwork; index: number } | null>(null);
  const [editingArtwork, setEditingArtwork] = useState<Artwork | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const fetchArtworks = useCallback(async () => {
    try {
      const [
        { data: artworksData, error: artErr },
        { data: likesData },
        { data: commentsData },
      ] = await Promise.all([
        supabase.from('artworks').select('*').order('created_at', { ascending: false }),
        supabase.from('likes').select('*'),
        supabase.from('comments').select('*').order('created_at', { ascending: true }),
      ]);

      if (artErr) throw artErr;

      const formatted: Artwork[] = (artworksData || []).map((art) => {
        const artLikes = (likesData || []).filter((l) => l.artwork_id === art.id);
        const artComments = (commentsData || []).filter(
          (c) => c.artwork_id === art.id
        ) as Comment[];

        return {
          ...art,
          likes_count: artLikes.length,
          is_liked_by_me: user ? artLikes.some((l) => l.user_id === user.id) : false,
          comments: artComments,
        };
      });

      setArtworks(formatted);
    } catch (error) {
      console.error('Erreur chargement œuvres :', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchArtworks();

    const channel = supabase
      .channel('univers-liona-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'artworks' }, () => {
        fetchArtworks();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, () => {
        fetchArtworks();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => {
        fetchArtworks();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchArtworks]);

  useEffect(() => {
    if (!loading && artworks.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const sharedId = params.get('oeuvre');
      if (sharedId) {
        const element = document.getElementById(`artwork-${sharedId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }, [loading, artworks.length]);

  const handleToggleLike = async (artworkId: string, currentlyLiked: boolean) => {
    if (!user) return;

    setArtworks((prev) =>
      prev.map((art) =>
        art.id === artworkId
          ? {
              ...art,
              is_liked_by_me: !currentlyLiked,
              likes_count: currentlyLiked ? art.likes_count - 1 : art.likes_count + 1,
            }
          : art
      )
    );

    if (currentlyLiked) {
      await supabase
        .from('likes')
        .delete()
        .eq('artwork_id', artworkId)
        .eq('user_id', user.id);
    } else {
      await supabase.from('likes').insert({
        artwork_id: artworkId,
        user_id: user.id,
      });
    }
  };

  const handleAddComment = async (artworkId: string, content: string) => {
    if (!user) return;
    const authorName = profile?.username || user.email?.split('@')[0] || 'Visiteur';

    await supabase.from('comments').insert({
      artwork_id: artworkId,
      user_id: user.id,
      author_name: authorName,
      content,
    });
  };

  const handleDeleteComment = async (commentId: string) => {
    await supabase.from('comments').delete().eq('id', commentId);
  };

  const handleDeleteArtwork = async (artworkId: string, images: string[]) => {
    const fileNames = images
      .map((url) => url.split('/').pop())
      .filter((name): name is string => Boolean(name));
    if (fileNames.length > 0) {
      await supabase.storage.from('paintings').remove(fileNames);
    }
    await supabase.from('artworks').delete().eq('id', artworkId);
  };

  return (
    <div
      className={`paper-grain min-h-screen transition-colors duration-500 ${
        isDark
          ? 'bg-[#090E1E] text-[#EAE6DF]'
          : 'bg-[#FBF9F5] text-stone-900'
      }`}
    >
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {activeTab === 'about' ? (
        <AboutSection />
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          {/* Ouverture poétique façon catalogue d'exposition */}
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p
              className={`mb-4 text-[11px] tracking-[0.28em] uppercase ${
                isDark ? 'text-amber-300/75' : 'text-amber-800/75'
              }`}
            >
              Exposition permanente
            </p>
            <h1 className="font-serif-poetic text-4xl leading-[1.15] font-normal italic sm:text-5xl">
              « Et si vous laissiez votre cœur voir ce que vos yeux ne voient pas. »
            </h1>
            <div
              className={`mx-auto my-7 h-[1px] w-16 ${
                isDark ? 'bg-amber-300/35' : 'bg-amber-800/30'
              }`}
            />
            <p
              className={`text-sm leading-relaxed sm:text-base ${
                isDark ? 'text-slate-300/85' : 'text-stone-600'
              }`}
            >
              Du bleu pour respirer, du rose pour consoler, du doré pour espérer.
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 opacity-60">
              <Loader2 className="mb-3 h-6 w-6 animate-spin" />
              <p className="text-xs tracking-widest uppercase">Chargement des œuvres...</p>
            </div>
          ) : artworks.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-serif-poetic text-2xl italic opacity-75">
                Les premières toiles prendront bientôt place ici.
              </p>
              {isAdmin && (
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className={`mt-6 inline-flex items-center gap-2 border px-6 py-2.5 text-xs tracking-widest uppercase transition-colors ${
                    isDark
                      ? 'border-amber-300/50 text-amber-300 hover:bg-amber-300 hover:text-slate-950'
                      : 'border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  <span>Accrocher une toile</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {artworks.map((artwork, idx) => (
                <ArtworkCard
                  key={artwork.id}
                  artwork={artwork}
                  index={idx}
                  onToggleLike={handleToggleLike}
                  onAddComment={handleAddComment}
                  onDeleteComment={handleDeleteComment}
                  onEditArtwork={setEditingArtwork}
                  onDeleteArtwork={handleDeleteArtwork}
                  onSelectArtwork={(art, imgIdx = 0) =>
                    setSelectedModal({ artwork: art, index: imgIdx })
                  }
                  onRequireAuth={() => setIsAuthModalOpen(true)}
                />
              ))}
            </div>
          )}
        </main>
      )}

      {isAdmin && (
        <button
          onClick={() => setIsAddModalOpen(true)}
          className={`fixed right-6 bottom-6 z-40 flex items-center gap-2 px-5 py-3 text-xs font-medium tracking-[0.15em] uppercase shadow-xl transition-transform hover:scale-105 ${
            isDark
              ? 'bg-amber-300 text-slate-950'
              : 'bg-stone-900 text-[#FBF9F5]'
          }`}
        >
          <Plus className="h-4 w-4" />
          <span>Nouvelle œuvre</span>
        </button>
      )}

      <ArtworkModal
        artwork={selectedModal?.artwork ?? null}
        initialIndex={selectedModal?.index ?? 0}
        onClose={() => setSelectedModal(null)}
      />
      <AddArtworkModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onArtworkAdded={fetchArtworks}
      />
      <EditArtworkModal
        artwork={editingArtwork}
        onClose={() => setEditingArtwork(null)}
        onArtworkUpdated={fetchArtworks}
      />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <footer
        className={`mt-24 border-t py-10 text-center text-[11px] tracking-[0.18em] uppercase ${
          isDark
            ? 'border-white/10 text-slate-500'
            : 'border-stone-200 text-stone-400'
        }`}
      >
        <p>© {new Date().getFullYear()} Liona — Tous droits réservés</p>
      </footer>
    </div>
  );
}

export default App;