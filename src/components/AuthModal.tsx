import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { isDark } = useTheme();
  const [isSignUp, setIsSignUp] = useState(false);
  const [identifier, setIdentifier] = useState(''); // E-mail ou nom d'utilisateur (connexion)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setPassword('');
    setConfirmPassword('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignUp && password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const cleanUsername = username.trim();
        if (!cleanUsername) {
          throw new Error('Veuillez choisir un nom d’utilisateur.');
        }

        // Vérifie si le nom d'utilisateur est déjà pris
        const { data: existingEmail } = await supabase.rpc('get_email_by_username', {
          p_username: cleanUsername,
        });
        if (existingEmail) {
          throw new Error('Ce nom d’utilisateur est déjà utilisé.');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { username: cleanUsername },
          },
        });
        if (signUpError) throw signUpError;

        if (!data.session) {
          const { error: autoSignInError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (autoSignInError) throw autoSignInError;
        }
      } else {
        let loginEmail = identifier.trim();

        // Si l'identifiant ne contient pas '@', on le résout comme nom d'utilisateur
        if (!loginEmail.includes('@')) {
          const { data: resolvedEmail, error: rpcError } = await supabase.rpc(
            'get_email_by_username',
            { p_username: loginEmail }
          );

          if (rpcError || !resolvedEmail) {
            throw new Error('Identifiant ou mot de passe incorrect.');
          }
          loginEmail = resolvedEmail;
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password,
        });
        if (signInError) throw signInError;
      }

      resetForm();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Une erreur est survenue.';
      if (msg.includes('Email not confirmed')) {
        setError('Votre adresse e-mail n’est pas encore activée dans Supabase.');
      } else if (msg.includes('Invalid login credentials')) {
        setError('Identifiant ou mot de passe incorrect.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div
        className={`relative w-full max-w-md rounded-2xl border p-7 sm:p-9 shadow-2xl transition-colors ${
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
            {isSignUp ? 'Inscription' : 'Accès visiteur'}
          </span>
          <h2 className="font-serif-poetic mt-1 text-3xl font-semibold">
            {isSignUp ? 'Rejoindre la galerie' : 'Entrer dans l’univers'}
          </h2>
          <div
            className={`mt-4 h-[1px] w-12 ${
              isDark ? 'bg-amber-300/35' : 'bg-amber-800/30'
            }`}
          />
          <p className={`mt-3 text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-stone-500'}`}>
            Connectez-vous pour déposer un cœur ou écrire un mot dans le livre d’or.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isSignUp ? (
            <>
              <div>
                <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                  Nom d'utilisateur
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Liona"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                    isDark
                      ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                      : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
                  }`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                  Adresse e-mail
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.fr"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                    isDark
                      ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                      : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
                  }`}
                />
              </div>
            </>
          ) : (
            <div>
              <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                Nom d'utilisateur ou e-mail
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Liona ou vous@exemple.fr"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
                }`}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
              Mot de passe
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                isDark
                  ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                  : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
              }`}
            />
          </div>

          {isSignUp && (
            <div>
              <label className="mb-1.5 block text-[11px] tracking-[0.14em] uppercase opacity-75">
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-hidden transition-colors ${
                  isDark
                    ? 'border-white/15 bg-[#090E1E] text-white placeholder:text-slate-600 focus:border-amber-300/60'
                    : 'border-stone-300/90 bg-white text-stone-900 placeholder:text-stone-400 focus:border-stone-800'
                }`}
              />
            </div>
          )}

          {error && (
            <p className="border-l-2 border-rose-500 pl-3 text-xs text-rose-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-medium tracking-[0.16em] uppercase transition-all ${
              isDark
                ? 'bg-amber-200 text-slate-950 hover:bg-amber-100'
                : 'bg-stone-900 text-[#FBF9F5] hover:bg-stone-800'
            }`}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isSignUp ? 'Créer un accès' : 'Continuer'}</span>
          </button>
        </form>

        <div className="mt-6 text-center text-xs">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              resetForm();
            }}
            className={`underline underline-offset-4 opacity-75 transition-opacity hover:opacity-100 ${
              isDark ? 'text-amber-200' : 'text-stone-700'
            }`}
          >
            {isSignUp
              ? 'Déjà inscrit ? Se connecter'
              : 'Première visite ? Créer un compte'}
          </button>
        </div>
      </div>
    </div>
  );
};