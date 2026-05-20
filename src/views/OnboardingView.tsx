import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { createInvitation } from '../utils/dbSync';
import type { CoupleDetails } from '../types';

interface OnboardingViewProps {
  onComplete: (invitationId: string, initialCouple: Partial<CoupleDetails>) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const [partner1, setPartner1] = useState('');
  const [partner2, setPartner2] = useState('');
  const [date, setDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const invId = await createInvitation(partner1, partner2, date);
      if (!invId) {
        throw new Error('Failed to create invitation project. Please check your database connection.');
      }
      
      onComplete(invId, { partner1, partner2, date });
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during setup.');
      setIsLoading(false);
    }
  };

  return (
    <div className="landing-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div className="card auth-card" style={{ maxWidth: '500px', width: '100%', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Sparkles size={32} className="color-gold" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '2rem', margin: '0 0 8px 0', fontFamily: 'var(--font-primary)' }}>Welcome to Everlasting</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Let's start by getting a few details about the happy couple.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {errorMsg && (
            <div style={{ padding: '12px', backgroundColor: 'rgba(220, 38, 38, 0.1)', border: '1px solid var(--color-danger)', borderRadius: '6px', color: 'var(--color-danger)', fontSize: '0.85rem' }}>
              {errorMsg}
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="partner1">Partner 1 Name</label>
            <input
              type="text"
              id="partner1"
              className="form-input"
              value={partner1}
              onChange={(e) => setPartner1(e.target.value)}
              placeholder="e.g. Sarah"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="partner2">Partner 2 Name</label>
            <input
              type="text"
              id="partner2"
              className="form-input"
              value={partner2}
              onChange={(e) => setPartner2(e.target.value)}
              placeholder="e.g. James"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="wedding-date">Wedding Date</label>
            <input
              type="date"
              id="wedding-date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            <button type="submit" className="btn btn-primary btn-full" disabled={isLoading} style={{ padding: '14px' }}>
              {isLoading ? 'Setting up your project...' : 'Continue to Dashboard'}
            </button>
            <button 
              type="button" 
              className="btn btn-full" 
              style={{ padding: '14px', backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}
              onClick={async () => {
                const { getSupabaseClient } = await import('../utils/supabaseClient');
                const supabase = getSupabaseClient();
                if (supabase) {
                  localStorage.removeItem('projectStatus');
                  await supabase.auth.signOut();
                  window.location.reload();
                }
              }}
            >
              Sign Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
