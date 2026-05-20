import React from 'react';
import {
  Paintbrush,
  Upload,
  Check,
  Circle,
  Palette,
  Video,
  Users,
} from 'lucide-react';
import type { CoupleDetails, DesignSettings, MediaItem, Guest } from '../types';

interface DashboardViewProps {
  couple: CoupleDetails;
  design: DesignSettings;
  media: MediaItem[];
  guests: Guest[];
  projectStatus: 'draft' | 'ordered';
  onNavigate: (view: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  couple,
  design,
  media,
  guests,
  projectStatus,
  onNavigate,
}) => {
  const getPartnerNamesShort = () => {
    const p1 = couple.partner1 ? couple.partner1.split(' ')[0] : 'Sarah';
    const p2 = couple.partner2 ? couple.partner2.split(' ')[0] : 'James';
    return `${p1} & ${p2}`;
  };

  const isInviteDone = !!(
    couple.partner1 && 
    couple.partner2 && 
    couple.venue && 
    couple.venue !== 'The Grand Conservatory'
  );
  const isMediaDone = media.length >= 3;
  const isGuestsDone = guests.length > 0;
  const isCheckoutDone = projectStatus === 'ordered';

  const mediaCount = media.length;
  const guestCount = guests.length;
  const rsvpsCount = guests.filter((g) => g.response === 'accepted').length;

  const getTemplateLabel = () => {
    return design.template
      .replace('-', ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getVideoStatusText = () => {
    if (mediaCount === 0) return 'Video Draft Empty';
    if (mediaCount < 3) return 'Needs at least 3 photos';
    return 'Slideshow Generated!';
  };

  return (
    <section id="dashboard-view" className="view-panel active">
      <div className="grid-container">
        <div className="card card-hero span-8">
          <div className="hero-content">
            <h2>Welcome to Your Design Studio, {getPartnerNamesShort()}!</h2>
            <p>
              Let's create something unforgettable. Design your high-quality physical invitation
              card, upload pictures/videos to generate your personalized love story video, link them
              with a custom QR code, and we'll ship them straight to your guests.
            </p>
            <div className="hero-actions">
              <button
                className="btn btn-primary start-designing-btn"
                onClick={() => onNavigate('invitation')}
              >
                <Paintbrush size={16} />
                <span>Start Designing</span>
              </button>
              <button
                className="btn btn-secondary upload-media-btn"
                onClick={() => onNavigate('media')}
              >
                <Upload size={16} />
                <span>Upload Media</span>
              </button>
            </div>
          </div>
          <div className="hero-graphics">
            <div className="floating-card-mock">
              <div className="card-mock-front">
                <div className="gold-border"></div>
                <span className="script-text">{getPartnerNamesShort()}</span>
                <span className="small-text">SAVE THE DATE</span>
                <div className="mock-qr"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="card span-4 checklist-card">
          <h3>Getting Started Checklist</h3>
          <div className="checklist">
            <div className={`checklist-item ${isInviteDone ? 'done' : ''}`} id="check-invite">
              <span className="check-icon">
                {isInviteDone ? <Check size={12} strokeWidth={3} /> : <Circle size={12} />}
              </span>
              <div className="check-details">
                <h4>Design Invitation</h4>
                <p>Select template and customize text</p>
              </div>
            </div>
            <div className={`checklist-item ${isMediaDone ? 'done' : ''}`} id="check-media">
              <span className="check-icon">
                {isMediaDone ? <Check size={12} strokeWidth={3} /> : <Circle size={12} />}
              </span>
              <div className="check-details">
                <h4>Upload Photos &amp; Videos</h4>
                <p>Add at least 3 photos for the slideshow</p>
              </div>
            </div>
            <div className={`checklist-item ${isGuestsDone ? 'done' : ''}`} id="check-guests">
              <span className="check-icon">
                {isGuestsDone ? <Check size={12} strokeWidth={3} /> : <Circle size={12} />}
              </span>
              <div className="check-details">
                <h4>Add Guest List</h4>
                <p>Import guests for direct envelope printing</p>
              </div>
            </div>
            <div className={`checklist-item ${isCheckoutDone ? 'done' : ''}`} id="check-checkout">
              <span className="check-icon">
                {isCheckoutDone ? <Check size={12} strokeWidth={3} /> : <Circle size={12} />}
              </span>
              <div className="check-details">
                <h4>Submit Order</h4>
                <p>Verify designs &amp; print quality</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Stats Cards */}
        <div
          className="card span-4 stat-card"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('invitation')}
        >
          <div className="stat-icon-wrapper red-glow">
            <Palette className="icon-red" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Card Design</span>
            <span className="stat-value" id="stat-design-name">
              {getTemplateLabel()} Style
            </span>
            <span className="stat-subtext">Click to edit canvas</span>
          </div>
        </div>

        <div
          className="card span-4 stat-card"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('media')}
        >
          <div className="stat-icon-wrapper purple-glow">
            <Video className="icon-purple" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Love Story Video</span>
            <span className="stat-value" id="stat-media-count">
              {mediaCount} Media Item{mediaCount === 1 ? '' : 's'}
            </span>
            <span className="stat-subtext" id="stat-video-status">
              {getVideoStatusText()}
            </span>
          </div>
        </div>

        <div
          className="card span-4 stat-card"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('guests')}
        >
          <div className="stat-icon-wrapper blue-glow">
            <Users className="icon-blue" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Guest List</span>
            <span className="stat-value" id="stat-guest-count">
              {guestCount} Guest{guestCount === 1 ? '' : 's'}
            </span>
            <span className="stat-subtext" id="stat-rsvps">
              {rsvpsCount} RSVP{rsvpsCount === 1 ? '' : 's'} Confirmed
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
