import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';

function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup, currentUser } = useAuth();
  const { showToast } = useToast();

  // Redirect if already logged in
  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    // Validate Gmail email
    if (!email.includes('@gmail.com') && email !== 'redcross@admin.app') {
      setError('Hanya email Gmail yang diperbolehkan (contoh: nama@gmail.com)');
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      if (isLogin) {
        await login(email, password);
      } else {
        if (!displayName.trim()) {
          setError('Nama lengkap harus diisi');
          return;
        }
        await signup(email, password, displayName);
      }
    } catch (error) {
      console.error('Auth error:', error);
      let errorMessage = 'Terjadi kesalahan. Silakan coba lagi.';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'Email tidak terdaftar. Silakan daftar terlebih dahulu.';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Password salah';
          break;
        case 'auth/email-already-in-use':
          errorMessage = 'Email sudah terdaftar. Silakan login.';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password terlalu lemah. Minimal 6 karakter.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Format email tidak valid';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Terlalu banyak percobaan. Coba lagi nanti.';
          break;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setIsLogin(!isLogin);
    setError('');
    setEmail('');
    setPassword('');
    setDisplayName('');
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            🏥
          </div>
          <h1>Pemilihan Ketua PMR</h1>
          <p>SMA IT Abu Bakar Boarding School Kulon Progo</p>
        </div>

        {error && (
          <div className="error-message">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <label htmlFor="displayName">Nama Lengkap</label>
              <input
                type="text"
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                required={!isLogin}
              />
            </div>
          )}

          <div className="input-group">
            <label htmlFor="email">Email Gmail</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              minLength="6"
              required
            />
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader size={20} className="animate-spin" />
                Memproses...
              </>
            ) : (
              isLogin ? 'Masuk' : 'Daftar'
            )}
          </button>
        </form>

        <button type="button" onClick={toggleMode} className="toggle-button">
          {isLogin ? 'Belum punya akun? Daftar di sini' : 'Sudah punya akun? Masuk di sini'}
        </button>

        <div className="admin-info">
          <p>🛡️ Admin: redcross@admin.app</p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;