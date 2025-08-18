"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";

function AuthForm() {
  const [mode, setMode] = useState<'login'|'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // register
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (mode === 'register' && password !== passwordConfirm) {
      setError('Parolalar eşleşmiyor');
      return;
    }
    if (!email || !password || (mode === 'register' && (!firstName || !lastName))) {
      setError('Lütfen tüm alanları doldurun');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await signIn('credentials', { redirect: false, email, password });
        if (res?.error) {
          // NextAuth returns a generic code 'CredentialsSignin' for invalid credentials
          const msg = res.error === 'CredentialsSignin' ? 'E-posta veya parola hatalı' : (res.error as string);
          setError(msg);
        }
        else {
          setSuccess('Giriş başarılı');
          // yönlendir
          window.location.href = '/account/me';
        }
      } else {
        const url = '/api/auth/register';
        const body: any = { email, password, first_name: firstName, last_name: lastName };
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data?.error || 'Sunucu hatası');
        } else {
          setSuccess('Kayıt başarılı. Lütfen giriş yapın.');
          setMode('login');
        }
      }
    } catch (err) {
      setError('İstek gönderilemedi');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        <div className="p-8 lg:p-12">
          <h2 className="text-2xl font-bold mb-2">{mode === 'login' ? 'Hesabınıza giriş yapın' : 'Yeni hesap oluşturun'}</h2>
          <p className="text-sm text-gray-500 mb-6">Hesabınızla siparişlerinizi takip edebilir, favorilerinizi kaydedebilirsiniz.</p>

          <div className="flex gap-2 mb-6">
            <button
              onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
              className={`px-4 py-2 rounded-md font-medium ${mode === 'login' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700'}`}
            >Giriş Yap</button>
            <button
              onClick={() => { setMode('register'); setError(null); setSuccess(null); }}
              className={`px-4 py-2 rounded-md font-medium ${mode === 'register' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700'}`}
            >Kayıt Ol</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Adınız" className="px-3 py-2 rounded-md w-full shadow-sm focus:shadow-md border-none" />
                <input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Soyadınız" className="px-3 py-2 rounded-md w-full shadow-sm focus:shadow-md border-none" />
              </div>
            )}

            <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="E-posta" className="w-full px-3 py-2 rounded-md shadow-sm focus:shadow-md border-none" />
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Parola" className="w-full px-3 py-2 rounded-md shadow-sm focus:shadow-md border-none" />
            {mode === 'register' && (
              <input value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} type="password" placeholder="Parola (tekrar)" className="w-full px-3 py-2 rounded-md shadow-sm focus:shadow-md border-none" />
            )}

            {error && <div className="text-sm text-red-600">{error}</div>}
            {success && <div className="text-sm text-green-600">{success}</div>}

            <div className="flex items-center justify-between gap-4">
              <button type="submit" disabled={loading} className="flex-1 bg-black text-white px-4 py-2 rounded-md font-medium hover:bg-gray-800 transition-colors">
                {loading ? 'Bekleyin...' : mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
              </button>
            </div>
          </form>

          {/* social-login buttons removed as requested */}
        </div>

        <div className="hidden lg:flex flex-col items-center justify-center p-8 bg-gradient-to-br from-gray-100 to-white">
          <div className="w-full max-w-md text-center">
            <h3 className="text-xl font-semibold mb-3">Hoş geldiniz!</h3>
            <p className="text-gray-600 mb-6">Hesabınız ile hızlıca alışverişe başlayın, siparişlerinizi takip edin ve favorilerinizi kaydedin.</p>
            
              
            
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return <AuthForm />;
}
