import React, { useState } from 'react';
import { X, RefreshCw } from 'lucide-react';
import { Card3D } from './Card3D';
import type { CoupleDetails, DesignSettings } from '../types';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  couple: CoupleDetails;
  design: DesignSettings;
  qrLink: string;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  isOpen,
  onClose,
  couple,
  design,
  qrLink,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay active" id="preview-modal" onClick={(e) => {
      // Close only if clicked on background overlay
      if (e.target === e.currentTarget) {
        onClose();
      }
    }}>
      <div className="modal-card">
        <div className="modal-header">
          <h3>Quick Card Preview</h3>
          <button className="modal-close-btn" id="close-modal-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="modal-card-display" id="modal-card-placeholder" style={{ perspective: '1000px', width: '300px', height: '420px', marginBottom: '24px' }}>
            <Card3D
              couple={couple}
              design={design}
              isFlipped={isFlipped}
              qrLink={qrLink}
            />
          </div>
          <div className="modal-controls">
            <button
              id="modal-flip-btn"
              className="btn btn-secondary"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <RefreshCw size={16} />
              <span>{isFlipped ? 'Flip to Front' : 'Flip to Back'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
