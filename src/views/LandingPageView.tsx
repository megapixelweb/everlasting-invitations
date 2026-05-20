import React, { useState } from 'react';
import { Sparkles, Play, Video, LayoutDashboard, CalendarHeart, AlertCircle } from 'lucide-react';
import { getSupabaseClient, isDbConfigured } from '../utils/supabaseClient';

interface LandingPageViewProps {
  onLoginBypass: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({ onLoginBypass }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isDbReady = isDbConfigured();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDbReady) {
      onLoginBypass();
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setIsLoading(true);
    setErrorMsg('');

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error, data } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        
        if (data?.user?.identities?.length === 0) {
          setErrorMsg('An account with this email already exists.');
        }
      }
    } catch (err: any) {
      if (err.message === 'Failed to fetch') {
        setErrorMsg('Network error: Unable to reach the database. Please verify your .env file is configured correctly.');
      } else {
        setErrorMsg(err.message || 'Authentication failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="landing-page">
      <div className="landing-nav">
        <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '1.2rem', color: 'var(--color-gold)' }}>
          <Sparkles size={24} />
          <span style={{ color: 'var(--text-main)', fontFamily: 'var(--font-primary)' }}>Everlasting Invitations</span>
        </div>
      </div>

      <div className="landing-content">
        {/* Left Side: Hero & Video */}
        <div className="hero-section">
          <h1 style={{ fontFamily: 'var(--font-primary)', fontSize: '3.5rem', margin: '0 0 16px 0', lineHeight: '1.1' }}>
            Create the perfect memory.
          </h1>
          <p className="hero-subtitle" style={{ fontSize: '1.2rem', color: 'var(--text-muted)', maxWidth: '600px', lineHeight: '1.6', marginBottom: '40px' }}>
            Design breathtaking interactive digital invitations, complete with custom RSVP dashboards and cinematic photo slideshows.
          </p>

          <div className="video-showcase" style={{ position: 'relative', width: '100%', maxWidth: '700px', aspectRatio: '16/9', backgroundColor: '#111520', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', marginBottom: '40px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(212, 175, 55, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', cursor: 'pointer', transition: 'transform 0.2s' }} className="play-btn-pulse">
                <Play size={24} className="color-gold" style={{ marginLeft: '4px' }} />
              </div>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>Walkthrough Demo Coming Soon</p>
            </div>
          </div>

          <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            <div className="feature-card">
              <LayoutDashboard size={24} className="color-gold" style={{ marginBottom: '12px' }} />
              <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>Custom Builder</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Drag and drop to build your perfect invitation layout with elegant typography.</p>
            </div>
            <div className="feature-card">
              <Video size={24} className="color-gold" style={{ marginBottom: '12px' }} />
              <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>Cinematic Slideshows</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Upload photos and generate a Ken Burns vignette video slideshow with custom music.</p>
            </div>
            <div className="feature-card">
              <CalendarHeart size={24} className="color-gold" style={{ marginBottom: '12px' }} />
              <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>Live RSVP Portal</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Guests can respond instantly, choose meals, and answer custom questions securely.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="auth-section">
          <div className="card auth-card" style={{ maxWidth: '400px', width: '100%', padding: '32px' }}>
            <h2 style={{ marginTop: 0, marginBottom: '8px' }}>{isLogin ? 'Welcome Back' : 'Create Free Account'}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
              {isLogin ? 'Sign in to access your dashboard' : 'Start building your everlasting invitation today.'}
            </p>

            {!isDbReady ? (
              <div style={{ padding: '16px', backgroundColor: 'rgba(217, 119, 6, 0.1)', border: '1px solid var(--color-warning)', borderRadius: '8px' }}>
                <AlertCircle size={20} className="color-warning" style={{ marginBottom: '8px' }} />
                <h4 style={{ margin: '0 0 4px 0' }}>Database Disconnected</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Authentication is disabled. You can try the builder in offline mode.</p>
                <button className="btn btn-secondary btn-full" onClick={onLoginBypass} style={{ marginTop: '16px' }}>
                  Continue Offline
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {errorMsg && (
                  <div style={{ padding: '12px', backgroundColor: 'rgba(220, 38, 38, 0.1)', border: '1px solid var(--color-danger)', borderRadius: '6px', color: 'var(--color-danger)', fontSize: '0.85rem' }}>
                    {errorMsg}
                  </div>
                )}
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="auth-email">Email Address</label>
                  <input
                    type="email"
                    id="auth-email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="auth-password">Password</label>
                  <input
                    type="password"
                    id="auth-password"
                    className="form-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                
                <button type="submit" className="btn btn-primary btn-full" disabled={isLoading} style={{ marginTop: '8px' }}>
                  {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                </button>

                <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <button 
                    type="button" 
                    onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }}
                    style={{ background: 'none', border: 'none', color: 'var(--color-gold)', cursor: 'pointer', padding: 0, fontWeight: '600' }}
                  >
                    {isLogin ? 'Sign up' : 'Log in'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
