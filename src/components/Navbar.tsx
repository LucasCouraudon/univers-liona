import React from 'react';
import { Sun, Moon, LogOut } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  activeTab: 'gallery' | 'about';
  setActiveTab: (tab: 'gallery' | 'about') => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAuth }) => {
  const { isDark, toggleTheme } = useTheme();
  const { user, profile, isAdmin, signOut } = useAuth();

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-500 ${
        isDark
          ? 'border-amber-200/10 bg-[#090E1E]/90 text-[#EAE6DF]'
          : 'border-stone-200/80 bg-[#FBF9F5]/90 text-stone-900'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4">
        {/* Signature de l'artiste */}
        <button
          onClick={() => setActiveTab('gallery')}
          className="shrink-0 text-left focus:outline-hidden"
        >
          <span className="font-serif-poetic block text-2xl font-semibold tracking-tight sm:text-3xl">
            Liona
          </span>
          <span
            className={`hidden text-[11px] tracking-[0.2em] uppercase sm:block ${
              isDark ? 'text-amber-300/70' : 'text-stone-500'
            }`}
          >
            Peintures & Poésie
          </span>
        </button>

        {/* Navigation éditoriale */}
        <nav className="flex items-center gap-4 sm:gap-10">
          <button
            onClick={() => setActiveTab('gallery')}
            className={`relative py-1 text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors sm:text-xs sm:tracking-[0.16em] ${
              activeTab === 'gallery'
                ? isDark
                  ? 'font-semibold text-amber-300'
                  : 'font-semibold text-stone-950'
                : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            Œuvres
            {activeTab === 'gallery' && (
              <span
                className={`absolute right-0 bottom-0 left-0 h-[1.5px] ${
                  isDark ? 'bg-amber-300' : 'bg-amber-700'
                }`}
              />
            )}
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`relative py-1 text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors sm:text-xs sm:tracking-[0.16em] ${
              activeTab === 'about'
                ? isDark
                  ? 'font-semibold text-amber-300'
                  : 'font-semibold text-stone-950'
                : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            L'Atelier
            {activeTab === 'about' && (
              <span
                className={`absolute right-0 bottom-0 left-0 h-[1.5px] ${
                  isDark ? 'bg-amber-300' : 'bg-amber-700'
                }`}
              />
            )}
          </button>
        </nav>

        {/* Ambiance & Accès */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <button
            onClick={toggleTheme}
            title={isDark ? 'Ambiance Jour' : 'Ambiance Nuit'}
            className={`flex items-center gap-1.5 p-1 text-xs tracking-wider uppercase transition-opacity hover:opacity-75 ${
              isDark ? 'text-amber-200/85' : 'text-stone-600'
            }`}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="hidden md:inline">{isDark ? 'Jour' : 'Nuit'}</span>
          </button>

          <span className={`h-3.5 w-[1px] ${isDark ? 'bg-white/15' : 'bg-stone-300'}`} />

          {user ? (
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span
                className={`hidden text-xs md:inline ${
                  isAdmin
                    ? isDark
                      ? 'font-medium text-amber-300'
                      : 'font-medium text-amber-800'
                    : 'opacity-75'
                }`}
              >
                {profile?.username || 'Visiteur'}
              </span>
              <button
                onClick={signOut}
                title="Se déconnecter"
                className="p-1 opacity-65 transition-opacity hover:opacity-100"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className={`text-[11px] tracking-wider uppercase whitespace-nowrap underline-offset-4 hover:underline sm:text-xs ${
                isDark ? 'text-amber-300' : 'text-stone-800'
              }`}
            >
              Entrer
            </button>
          )}
        </div>
      </div>
    </header>
  );
};