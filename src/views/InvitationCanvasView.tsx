import React, { useState } from 'react';
import { RefreshCw, Info } from 'lucide-react';
import { Card3D } from '../components/Card3D';
import type { CoupleDetails, DesignSettings } from '../types';

interface InvitationCanvasViewProps {
  couple: CoupleDetails;
  onCoupleChange: (couple: CoupleDetails) => void;
  design: DesignSettings;
  onDesignChange: (design: DesignSettings) => void;
  qrLink: string;
}

export const InvitationCanvasView: React.FC<InvitationCanvasViewProps> = ({
  couple,
  onCoupleChange,
  design,
  onDesignChange,
  qrLink,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleCoupleInput = (key: keyof CoupleDetails, value: string) => {
    onCoupleChange({
      ...couple,
      [key]: value,
    });
  };

  const handleDesignInput = (key: keyof DesignSettings, value: any) => {
    onDesignChange({
      ...design,
      [key]: value,
    });
  };

  const templates = [
    { id: 'royal-gold', name: 'Royal Gold', previewClass: 'gold-preview' },
    { id: 'sage-meadow', name: 'Sage Meadow', previewClass: 'sage-preview' },
    { id: 'midnight-star', name: 'Midnight Star', previewClass: 'midnight-preview' },
    { id: 'rustic-lace', name: 'Rustic Lace', previewClass: 'rustic-preview' },
    { id: 'cherry-blossom', name: 'Cherry Blossom', previewClass: 'cherry-preview' },
    { id: 'emerald-luxe', name: 'Emerald Luxe', previewClass: 'emerald-preview' },
    { id: 'classic-navy', name: 'Classic Navy', previewClass: 'navy-preview' },
    { id: 'lavender-fields', name: 'Lavender Fields', previewClass: 'lavender-preview' },
  ] as const;

  return (
    <section id="invitation-view" className="view-panel active">
      <div className="editor-layout">
        {/* Controls Panel */}
        <div className="editor-controls">
          <div className="control-section">
            <h3>1. Select a Template</h3>
            <div className="template-selector-grid">
              {templates.map((t) => (
                <div
                  key={t.id}
                  className={`template-option ${design.template === t.id ? 'active' : ''}`}
                  onClick={() => handleDesignInput('template', t.id)}
                >
                  <div className={`template-preview ${t.previewClass}`}></div>
                  <span>{t.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="control-section">
            <h3>2. Select a Font Package</h3>
            <div className="font-selector-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {[
                { id: 'classic-serif', name: 'Classic Serif', desc: 'Elegant & formal' },
                { id: 'modern-minimalist', name: 'Modern Minimalist', desc: 'Clean & geometric' },
                { id: 'luxury-gold', name: 'Luxury Gold', desc: 'Roman serif style' },
                { id: 'romantic-script', name: 'Romantic Script', desc: 'Beautiful cursive script' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="font-pkg-btn"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '12px 6px',
                    height: 'auto',
                    textAlign: 'center',
                    justifyContent: 'center',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    borderColor: design.fontPackage === f.id ? 'var(--color-gold)' : 'var(--border-color)',
                    backgroundColor: design.fontPackage === f.id ? 'var(--color-gold-light)' : 'var(--bg-input)',
                    color: design.fontPackage === f.id ? 'var(--color-gold-hover)' : 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onClick={() => handleDesignInput('fontPackage', f.id)}
                >
                  <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{f.name}</span>
                  <span style={{ fontSize: '0.65rem', opacity: 0.8, marginTop: '2px' }}>{f.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="control-section">
            <h3>3. Customize {isFlipped ? 'Back' : 'Front'} Details</h3>
            {!isFlipped ? (
              <>
                <div className="form-group">
                  <label htmlFor="invite-custom-msg">Invitation Headline</label>
                  <input
                    type="text"
                    id="invite-custom-msg"
                    className="form-input"
                    value={couple.headline}
                    onChange={(e) => handleCoupleInput('headline', e.target.value)}
                    placeholder="Together with their families..."
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-partner-1">Partner 1</label>
                  <input
                    type="text"
                    id="invite-partner-1"
                    className="form-input"
                    value={couple.partner1}
                    onChange={(e) => handleCoupleInput('partner1', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-partner-2">Partner 2</label>
                  <input
                    type="text"
                    id="invite-partner-2"
                    className="form-input"
                    value={couple.partner2}
                    onChange={(e) => handleCoupleInput('partner2', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-date">Wedding Date</label>
                  <input
                    type="date"
                    id="invite-date"
                    className="form-input"
                    value={couple.date}
                    onChange={(e) => handleCoupleInput('date', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-time">Wedding Time</label>
                  <input
                    type="text"
                    id="invite-time"
                    className="form-input"
                    value={couple.time}
                    onChange={(e) => handleCoupleInput('time', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-venue">Venue Name</label>
                  <input
                    type="text"
                    id="invite-venue"
                    className="form-input"
                    value={couple.venue}
                    onChange={(e) => handleCoupleInput('venue', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-location">Location</label>
                  <input
                    type="text"
                    id="invite-location"
                    className="form-input"
                    value={couple.location}
                    onChange={(e) => handleCoupleInput('location', e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label htmlFor="invite-back-reception">Reception Info</label>
                  <input
                    type="text"
                    id="invite-back-reception"
                    className="form-input"
                    value={couple.backReception || ''}
                    onChange={(e) => handleCoupleInput('backReception', e.target.value)}
                    placeholder="Reception to follow immediately after ceremony"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-back-accommodations">Accommodation Details</label>
                  <input
                    type="text"
                    id="invite-back-accommodations"
                    className="form-input"
                    value={couple.backAccommodations || ''}
                    onChange={(e) => handleCoupleInput('backAccommodations', e.target.value)}
                    placeholder="Accommodations: Hotel Monaco, blocks booked..."
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-back-registry">Registry Links</label>
                  <input
                    type="text"
                    id="invite-back-registry"
                    className="form-input"
                    value={couple.backRegistry || ''}
                    onChange={(e) => handleCoupleInput('backRegistry', e.target.value)}
                    placeholder="Registry: Target & Crate & Barrel"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-back-rsvp-deadline">RSVP Deadline</label>
                  <input
                    type="text"
                    id="invite-back-rsvp-deadline"
                    className="form-input"
                    value={couple.backRsvpDeadline || ''}
                    onChange={(e) => handleCoupleInput('backRsvpDeadline', e.target.value)}
                    placeholder="Kindly RSVP by September 1, 2026"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="invite-back-rsvp-url">RSVP Web Address</label>
                  <input
                    type="text"
                    id="invite-back-rsvp-url"
                    className="form-input"
                    value={couple.backRsvpUrl || ''}
                    onChange={(e) => handleCoupleInput('backRsvpUrl', e.target.value)}
                    placeholder="www.everlasting.love/sarah-and-james"
                  />
                </div>
              </>
            )}
          </div>

          <div className="control-section">
            <h3>4. QR Code Settings</h3>
            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  id="show-qr"
                  checked={design.showQR}
                  onChange={(e) => handleDesignInput('showQR', e.target.checked)}
                />
                <span>Show Love Story QR Code</span>
              </label>
            </div>
            <div className="form-group">
              <label htmlFor="qr-position">QR Code Placement</label>
              <select
                id="qr-position"
                className="form-input"
                value={design.qrPosition}
                onChange={(e) => handleDesignInput('qrPosition', e.target.value)}
              >
                <option value="bottom-center">Front: Bottom Center</option>
                <option value="back-center">Back: Center</option>
              </select>
            </div>
          </div>
        </div>

        {/* Preview Card Panel */}
        <div className="editor-preview-container">
          <div className="preview-header">
            <h3>Live Invitation Preview</h3>
            <div className="preview-actions">
              <button
                id="flip-card-btn"
                className="btn btn-secondary"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <RefreshCw size={16} />
                <span>{isFlipped ? 'Flip to Front' : 'Flip to Back'}</span>
              </button>
            </div>
          </div>
          <div className="card-viewer">
            <div style={{ perspective: '1000px', width: '340px', height: '480px' }}>
              <Card3D
                couple={couple}
                design={design}
                isFlipped={isFlipped}
                qrLink={qrLink}
              />
            </div>
          </div>
          <div className="preview-tips">
            <Info className="text-gold" size={16} />
            <p>
              The QR code is automatically linked to your Digital Love Story Video and RSVP portal.
              Try scanning it with your phone!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
