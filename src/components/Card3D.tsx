import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Clock, Hotel, Gift } from 'lucide-react';
import type { CoupleDetails, DesignSettings } from '../types';

interface Card3DProps {
  couple: CoupleDetails;
  design: DesignSettings;
  isFlipped: boolean;
  qrLink: string;
}

export const Card3D: React.FC<Card3DProps> = ({
  couple,
  design,
  isFlipped,
  qrLink,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    // Generate QR Code URL asynchronously
    if (design.showQR) {
      QRCode.toDataURL(qrLink, {
        margin: 1,
        width: 100,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Failed to generate QR Code:', err));
    }
  }, [qrLink, design.showQR]);

  const formatDateString = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formattedDate = formatDateString(couple.date);
  const themeClass = `theme-${design.template}`;

  // QR rendering logic
  const isQrFront = design.showQR && design.qrPosition === 'bottom-center';
  const isQrBack = design.showQR && design.qrPosition === 'back-center';

  const getDynamicNamesStyle = () => {
    const namesStr = `${couple.partner1} & ${couple.partner2}`;
    const len = namesStr.length;
    const pkg = design.fontPackage || 'classic-serif';
    
    let baseRem = 1.95;
    if (pkg === 'modern-minimalist') baseRem = 1.6;
    else if (pkg === 'luxury-gold') baseRem = 1.85;
    else if (pkg === 'romantic-script') baseRem = 2.85;

    let scale = 1.0;
    if (len > 35) {
      scale = 0.52;
    } else if (len > 28) {
      scale = 0.65;
    } else if (len > 20) {
      scale = 0.8;
    } else if (len > 15) {
      scale = 0.9;
    }

    return {
      fontSize: `${baseRem * scale}rem`,
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical' as const,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxHeight: '2.5em',
      lineHeight: '1.25',
    };
  };

  const fontClass = `font-${design.fontPackage || 'classic-serif'}`;

  return (
    <div className={`invitation-card-3d ${isFlipped ? 'flipped' : ''} ${fontClass}`} id="card-3d">
      {/* CARD FRONT */}
      <div className={`card-side card-front ${themeClass}`} id="card-front-content">
        <div className="template-border"></div>
        <div className="card-content-wrap">
          <p className="card-header-msg" id="preview-headline">
            {couple.headline}
          </p>
          <h2 
            className="card-names" 
            id="preview-names"
            style={getDynamicNamesStyle()}
          >
            {couple.partner1} & {couple.partner2}
          </h2>
          <div className="card-separator"></div>
          <p className="card-date" id="preview-date-time">
            {formattedDate}
            <br />
            at {couple.time}
          </p>
          <p className="card-venue" id="preview-venue-loc">
            {couple.venue}
            <br />
            {couple.location}
          </p>

          {/* Front QR Container */}
          {isQrFront && qrDataUrl && (
            <div
              className="card-qr-container"
              id="front-qr-container"
            >
              <div className="qr-box">
                <img
                  src={qrDataUrl}
                  alt="Love Story QR Code"
                  style={{ width: '65px', height: '65px' }}
                />
              </div>
              <span className="qr-instruction">Scan to watch their love story &amp; RSVP</span>
            </div>
          )}
        </div>
      </div>

      {/* CARD BACK */}
      <div className={`card-side card-back ${themeClass}`} id="card-back-content">
        <div className="template-border"></div>
        <div className="card-content-wrap back-wrap">
          <h3 className="back-title">Information &amp; Details</h3>
          { (couple.backReception || 'Reception to follow immediately after ceremony') && (
            <div className="detail-row">
              <Clock size={16} />
              <span>{couple.backReception || 'Reception to follow immediately after ceremony'}</span>
            </div>
          )}
          { (couple.backAccommodations || 'Accommodations: Hotel Monaco, blocks booked under "Jenkins-Miller"') && (
            <div className="detail-row">
              <Hotel size={16} />
              <span>{couple.backAccommodations || 'Accommodations: Hotel Monaco, blocks booked under "Jenkins-Miller"'}</span>
            </div>
          )}
          { (couple.backRegistry || 'Registry: Target & Crate & Barrel') && (
            <div className="detail-row">
              <Gift size={16} />
              <span>{couple.backRegistry || 'Registry: Target & Crate & Barrel'}</span>
            </div>
          )}

          {/* Back QR Container */}
          {isQrBack && qrDataUrl && (
            <div className="card-qr-container" id="back-qr-container">
              <div className="qr-box">
                <img
                  src={qrDataUrl}
                  alt="Love Story QR Code"
                  style={{ width: '65px', height: '65px' }}
                />
              </div>
              <span className="qr-instruction">Scan to watch their love story &amp; RSVP</span>
            </div>
          )}

          <div className="back-footer">
            <p>{couple.backRsvpDeadline || 'Kindly RSVP by September 1, 2026'}</p>
            <p className="rsvp-url">{couple.backRsvpUrl || 'www.everlasting.love/sarah-and-james'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
