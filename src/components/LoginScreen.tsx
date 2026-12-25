import { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, User } from 'lucide-react';
import { DEFAULT_LOGO_DATA_URL, DEFAULT_PASS, DEFAULT_USER } from '../constants';

interface LoginScreenProps {
  logo: string;
  onSuccess: (username: string) => void;
  onError: (message: string) => void;
}

export function LoginScreen({ logo, onSuccess, onError }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed === DEFAULT_USER && password === DEFAULT_PASS) {
      setHasError(false);
      onSuccess(trimmed);
    } else {
      setHasError(true);
      onError('Username atau password salah');
    }
  };

  return (
    <div className="h-dvh w-full overflow-y-auto overflow-x-hidden overscroll-contain bg-cream flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-8 border border-soft-beige card-shadow animate-fade">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-24 h-24 rounded-full bg-cream flex items-center justify-center border border-soft-beige mb-3 overflow-hidden">
            <img
              src={logo || DEFAULT_LOGO_DATA_URL}
              alt="Logo Amoura Bloome"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
              }}
            />
          </div>
          <h1 className="font-serif font-bold text-3xl text-dark-brown tracking-tight">
            amoura.bloomé
          </h1>
          <p className="text-xs tracking-wide text-muted-brown mt-1">
            Masuk ke Menu Utama
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="block text-xs font-semibold text-muted-brown mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-muted-brown absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (hasError) setHasError(false);
                }}
                placeholder="Masukkan username"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown placeholder-muted-brown focus:outline-none focus:border-dark-brown focus-visible:ring-2 focus-visible:ring-dark-brown/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-muted-brown mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-brown absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (hasError) setHasError(false);
                }}
                placeholder="Masukkan password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown placeholder-muted-brown focus:outline-none focus:border-dark-brown focus-visible:ring-2 focus-visible:ring-dark-brown/20"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-brown hover:text-dark-brown p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-brown/30"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {hasError && (
            <div
              role="alert"
              className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-center"
            >
              Username atau password salah.
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-dark-brown text-cream text-sm font-medium hover:opacity-90 transition flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-brown/40"
          >
            <LogIn className="w-4 h-4" />
            Masuk
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-soft-beige/70 text-center">
          <p className="text-xs text-muted-brown">
            Akun default: <span className="font-semibold text-dark-brown">admin</span> /{' '}
            <span className="font-semibold text-dark-brown">amoura123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
