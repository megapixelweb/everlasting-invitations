import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Clock, Sparkles, Trash2, Plus, Maximize2, Minimize2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { CanvasSlideshow } from '../components/CanvasSlideshow';
import { synthPlayer } from '../utils/WeddingSynth';
import type { Guest, MediaItem, VideoSettings, CoupleDetails, DesignSettings, ScheduleItem } from '../types';

export const DEFAULT_SCHEDULE: ScheduleItem[] = [
  { id: '1', time: '4:00 PM', event: 'Wedding Ceremony' },
  { id: '2', time: '5:00 PM', event: 'Cocktails & Mingling' },
  { id: '3', time: '6:30 PM', event: 'Grand Dinner & Speeches' },
  { id: '4', time: '8:30 PM', event: 'Dancing & Sparkler Send-off' },
];

interface LiveGuestPortalViewProps {
  guests: Guest[];
  onGuestsChange: (guests: Guest[]) => void;
  media: MediaItem[];
  videoSettings: VideoSettings;
  couple: CoupleDetails;
  design: DesignSettings;
  isStandalone?: boolean;
  onCoupleChange?: (couple: CoupleDetails) => void;
}

export const LiveGuestPortalView: React.FC<LiveGuestPortalViewProps> = ({
  guests,
  onGuestsChange,
  media,
  videoSettings,
  couple,
  design,
  isStandalone = false,
  onCoupleChange,
}) => {
  // Schedule manipulation handlers
  const currentSchedule = couple.schedule || DEFAULT_SCHEDULE;

  const handleUpdateScheduleItem = (index: number, key: 'time' | 'event', value: string) => {
    if (!onCoupleChange) return;
    const newSchedule = [...currentSchedule];
    newSchedule[index] = {
      ...newSchedule[index],
      [key]: value
    };
    onCoupleChange({
      ...couple,
      schedule: newSchedule
    });
  };

  const handleAddScheduleItem = () => {
    if (!onCoupleChange) return;
    const newSchedule = [
      ...currentSchedule,
      { id: Date.now().toString(), time: '5:00 PM', event: 'New Event' }
    ];
    onCoupleChange({
      ...couple,
      schedule: newSchedule
    });
  };

  const handleRemoveScheduleItem = (index: number) => {
    if (!onCoupleChange) return;
    const newSchedule = currentSchedule.filter((_, i) => i !== index);
    onCoupleChange({
      ...couple,
      schedule: newSchedule
    });
  };

  // Simulator audio / video controls
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [isFullscreenVideo, setIsFullscreenVideo] = useState(false);

  // Countdown state
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP Form state
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpAttending, setRsvpAttending] = useState<'accepted' | 'declined'>('accepted');
  const [rsvpDietary, setRsvpDietary] = useState('');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [customRsvpAnswers, setCustomRsvpAnswers] = useState<Record<string, string>>({});
  const [isRsvpDone, setIsRsvpDone] = useState(false);

  // Handlers for RSVP Configuration
  const handleToggleDietary = () => {
    if (!onCoupleChange) return;
    onCoupleChange({ ...couple, showDietary: couple.showDietary === false ? true : false });
  };
  const handleToggleMessage = () => {
    if (!onCoupleChange) return;
    onCoupleChange({ ...couple, showMessage: couple.showMessage === false ? true : false });
  };
  const handleAddCustomRsvpField = () => {
    if (!onCoupleChange) return;
    const currentFields = couple.customRsvpFields || [];
    onCoupleChange({
      ...couple,
      customRsvpFields: [...currentFields, { id: `custom_${Date.now()}`, label: '', type: 'text', required: false }]
    });
  };
  const handleUpdateCustomRsvpField = (index: number, label: string) => {
    if (!onCoupleChange) return;
    const currentFields = [...(couple.customRsvpFields || [])];
    currentFields[index].label = label;
    onCoupleChange({ ...couple, customRsvpFields: currentFields });
  };
  const handleRemoveCustomRsvpField = (index: number) => {
    if (!onCoupleChange) return;
    const currentFields = (couple.customRsvpFields || []).filter((_, i) => i !== index);
    onCoupleChange({ ...couple, customRsvpFields: currentFields });
  };

  const phoneAudioRef = useRef<HTMLAudioElement | null>(null);

  // Audio Tracks mapping for simulator
  const AUDIO_TRACKS = {
    'piano-mp3': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    'guitar-mp3': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    'strings-mp3': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    'indie-mp3': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    'romantic-piano': '',
    'acoustic-guitar': '',
    'cinematic-strings': '',
    'upbeat-indie': '',
  };

  // Countdown timer hook
  useEffect(() => {
    const updateCountdown = () => {
      if (!couple.date) return;
      const targetDate = new Date(couple.date + 'T00:00:00');
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdown({ days: d, hours: h, minutes: m, seconds: s });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [couple.date]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (phoneAudioRef.current) {
        phoneAudioRef.current.pause();
      }
      synthPlayer.stop();
    };
  }, []);

  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      if (phoneAudioRef.current) {
        phoneAudioRef.current.pause();
      }
      synthPlayer.stop();
      setIsPlayingAudio(false);
    } else {
      const track = videoSettings.musicTrack;
      if (track === 'romantic-piano' || track === 'acoustic-guitar' || track === 'cinematic-strings' || track === 'upbeat-indie') {
        synthPlayer.play(track);
        setIsPlayingAudio(true);
      } else {
        const audio = phoneAudioRef.current;
        if (audio) {
          audio.src = AUDIO_TRACKS[track];
          audio
            .play()
            .then(() => {
              setIsPlayingAudio(true);
            })
            .catch((err) => {
              console.warn('Audio play failed, using fallback synthesizer', err);
              const fallbackMap: Record<string, 'romantic-piano' | 'acoustic-guitar' | 'cinematic-strings' | 'upbeat-indie'> = {
                'piano-mp3': 'romantic-piano',
                'guitar-mp3': 'acoustic-guitar',
                'strings-mp3': 'cinematic-strings',
                'indie-mp3': 'upbeat-indie',
              };
              synthPlayer.play(fallbackMap[track] || 'romantic-piano');
              setIsPlayingAudio(true);
            });
        }
      }
    }
  };

  const handleToggleVideo = () => {
    if (media.length === 0) return;
    if (isPlayingVideo) {
      setIsPlayingVideo(false);
      if (phoneAudioRef.current) {
        phoneAudioRef.current.pause();
      }
      synthPlayer.stop();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingVideo(true);
      // Play audio side-by-side
      handleToggleAudio();
    }
  };

  const handleRSVPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;

    // Search for guest by name (case-insensitive)
    const existingIndex = guests.findIndex(
      (g) => g.name.toLowerCase() === rsvpName.trim().toLowerCase()
    );

    if (existingIndex !== -1) {
      // Update existing guest
      const updatedGuests = [...guests];
      updatedGuests[existingIndex] = {
        ...updatedGuests[existingIndex],
        response: rsvpAttending,
        status: rsvpAttending === 'accepted' ? 'accepted' : 'declined',
        dietary: rsvpDietary,
        message: rsvpMessage,
        customAnswers: customRsvpAnswers,
      };
      onGuestsChange(updatedGuests);
    } else {
      // Add new portal RSVP guest
      const newGuest: Guest = {
        id: 'portal_' + Date.now(),
        name: rsvpName.trim(),
        email: 'rsvp-portal@email.com',
        address: 'Online Guest Portal',
        city: '-',
        state: '-',
        zip: '-',
        plusOnes: 0,
        status: rsvpAttending === 'accepted' ? 'accepted' : 'declined',
        response: rsvpAttending,
        message: rsvpMessage,
        dietary: rsvpDietary,
        customAnswers: customRsvpAnswers,
      };
      onGuestsChange([...guests, newGuest]);
    }

    setIsRsvpDone(true);

    // Fire phone simulator confetti (confined to simulated viewport roughly)
    confetti({
      particleCount: 60,
      spread: 50,
      origin: { y: 0.6 },
    });
  };



  const formatDateStringLong = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderPhoneContent = (extraClass = "") => {
    return (
      <div className={`phone-scroll-content ${extraClass}`}>
        {/* Hero Section */}
        <div className={`phone-hero theme-${design.template}`}>
          <h1>{couple.partner1 || 'Sarah'}</h1>
          <span className="ampersand">&amp;</span>
          <h1>{couple.partner2 || 'James'}</h1>
          <p className="phone-hero-date">{formatDateStringLong(couple.date)}</p>
          <p className="phone-hero-venue">{couple.venue || 'The Grand Conservatory'}</p>
        </div>

        {/* Video Card Player */}
        <div className="phone-card video-card">
          <div className="phone-card-title">
            <span>Our Love Story</span>
            <button
              className="btn btn-icon-only btn-secondary btn-sm"
              onClick={handleToggleAudio}
              title={isPlayingAudio ? 'Mute Music' : 'Play Music'}
            >
              {isPlayingAudio ? <Volume2 size={12} /> : <VolumeX size={12} />}
            </button>
          </div>

          <div className={`phone-video-container ${isPlayingVideo ? 'playing' : ''} ${isFullscreenVideo ? 'fullscreen-video' : ''}`} style={{ position: 'relative' }}>
            <CanvasSlideshow
               canvasId={isStandalone ? "phone-slideshow-standalone" : "phone-slideshow-sim"}
              media={media}
              isPlaying={isPlayingVideo}
              videoSettings={videoSettings}
              couple={couple}
              design={design}
              width={640}
              height={360}
              onProgressUpdate={(elapsed, total) => {
                setVideoProgress(total > 0 ? (elapsed / total) * 100 : 0);
              }}
              onEnded={() => {
                setIsPlayingVideo(false);
                if (phoneAudioRef.current) {
                  phoneAudioRef.current.pause();
                }
                synthPlayer.stop();
                setIsPlayingAudio(false);
              }}
            />

            <div className="phone-video-overlay">
              <button className="phone-play-btn" onClick={handleToggleVideo}>
                {isPlayingVideo ? <Pause size={16} /> : <Play size={16} />}
              </button>

              <button
                className="phone-fullscreen-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFullscreenVideo(!isFullscreenVideo);
                }}
                title={isFullscreenVideo ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreenVideo ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>

              <div className="phone-video-timeline">
                <div
                  className="phone-video-progress-fill"
                  style={{ width: `${videoProgress}%` }}
                ></div>
              </div>
            </div>
          </div>
          {/* Background audio element for phone */}
          <audio ref={phoneAudioRef} id="phone-audio-player" loop />
        </div>

        {/* Countdown Timer */}
        <div className="phone-card countdown-card">
          <h3>Days Until We Say I Do</h3>
          <div className="countdown-grid">
            <div className="countdown-box">
              <span className="count-num" id="phone-days">
                {countdown.days}
              </span>
              <span className="count-lbl">Days</span>
            </div>
            <div className="countdown-box">
              <span className="count-num" id="phone-hours">
                {countdown.hours}
              </span>
              <span className="count-lbl">Hrs</span>
            </div>
            <div className="countdown-box">
              <span className="count-num" id="phone-minutes">
                {countdown.minutes}
              </span>
              <span className="count-lbl">Min</span>
            </div>
            <div className="countdown-box">
              <span className="count-num" id="phone-seconds">
                {countdown.seconds}
              </span>
              <span className="count-lbl">Sec</span>
            </div>
          </div>
        </div>

        {/* Interactive RSVP Form */}
        <div className="phone-card rsvp-card">
          <h3>Submit Your RSVP</h3>
          {!isRsvpDone ? (
            <form id="phone-rsvp-form" onSubmit={handleRSVPSubmit}>
              <div className="form-group">
                <label htmlFor="portal-rsvp-name">Your Full Name</label>
                <input
                  type="text"
                  id="portal-rsvp-name"
                  className="form-input"
                  required
                  placeholder="Please enter your name"
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="portal-rsvp-attend">Will You Attend?</label>
                <select
                  id="portal-rsvp-attend"
                  className="form-input"
                  value={rsvpAttending}
                  onChange={(e) => setRsvpAttending(e.target.value as any)}
                >
                  <option value="accepted">Joyfully Accept</option>
                  <option value="declined">Regretfully Decline</option>
                </select>
              </div>
              {couple.showDietary !== false && (
                <div className="form-group">
                  <label htmlFor="portal-rsvp-diet">Dietary Preferences</label>
                  <input
                    type="text"
                    id="portal-rsvp-diet"
                    className="form-input"
                    placeholder="e.g. Vegetarian, Gluten Free"
                    value={rsvpDietary}
                    onChange={(e) => setRsvpDietary(e.target.value)}
                  />
                </div>
              )}
              {couple.showMessage !== false && (
                <div className="form-group">
                  <label htmlFor="portal-rsvp-msg">Message for the Couple</label>
                  <textarea
                    id="portal-rsvp-msg"
                    className="form-input"
                    rows={3}
                    placeholder="Share a sweet note..."
                    value={rsvpMessage}
                    onChange={(e) => setRsvpMessage(e.target.value)}
                  ></textarea>
                </div>
              )}
              {(couple.customRsvpFields || []).map((field) => (
                <div className="form-group" key={field.id}>
                  <label htmlFor={`portal-rsvp-custom-${field.id}`}>{field.label || 'Custom Question'}</label>
                  {field.type === 'textarea' ? (
                    <textarea
                      id={`portal-rsvp-custom-${field.id}`}
                      className="form-input"
                      rows={2}
                      required={field.required}
                      value={customRsvpAnswers[field.id] || ''}
                      onChange={(e) => setCustomRsvpAnswers({ ...customRsvpAnswers, [field.id]: e.target.value })}
                    ></textarea>
                  ) : (
                    <input
                      type="text"
                      id={`portal-rsvp-custom-${field.id}`}
                      className="form-input"
                      required={field.required}
                      value={customRsvpAnswers[field.id] || ''}
                      onChange={(e) => setCustomRsvpAnswers({ ...customRsvpAnswers, [field.id]: e.target.value })}
                    />
                  )}
                </div>
              ))}
              <button type="submit" className="btn btn-primary btn-full" id="phone-rsvp-submit-btn">
                Submit Response
              </button>
            </form>
          ) : (
            <div className="rsvp-success-msg" id="phone-rsvp-success" style={{ display: 'block' }}>
              <div className="success-check">✓</div>
              <h4>Thank You!</h4>
              <p>Your RSVP response has been recorded successfully.</p>
              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '12px' }}
                onClick={() => setIsRsvpDone(false)}
              >
                Edit Response
              </button>
            </div>
          )}
        </div>

        {/* Timeline Schedule */}
        <div className="phone-card schedule-card">
          <h3>Wedding Day Schedule</h3>
          <div className="schedule-timeline">
            {(couple.schedule && couple.schedule.length > 0 ? couple.schedule : DEFAULT_SCHEDULE).map((item) => (
              <div className="timeline-node" key={item.id}>
                <Clock size={12} className="timeline-icon" />
                <div className="timeline-node-details">
                  <span className="time">{item.time}</span>
                  <span className="event">{item.event}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  if (isStandalone) {
    return (
      <div className={`portal-standalone-wrap font-${design.fontPackage}`}>
        {renderPhoneContent("standalone-viewport")}
      </div>
    );
  }

  return (
    <section id="portal-view" className={`view-panel active font-${design.fontPackage}`}>
      <div className="portal-layout">
        {/* Simulation Description Panel */}
        <div className="portal-desc-panel">
          <div className="card text-card">
            <h3>Digital Guest Portal Simulation</h3>
            <p>
              When guests scan the printed QR code on their physical invitations, they are directed
              to this custom mobile web page. Here, they can:
            </p>
            <ul style={{ paddingLeft: '20px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>
                🎥 Watch your <strong>Love Story Slideshow</strong> playing smoothly in high definition.
              </li>
              <li>
                🎵 Experience the <strong>Soundtrack</strong> in the background.
              </li>
              <li>
                ⏱️ Keep track of the wedding day with a live <strong>Countdown Timer</strong>.
              </li>
              <li>
                📝 RSVP instantly, which logs directly back into your <strong>Guest Hub</strong>.
              </li>
              <li>
                📅 Review the ceremony and reception <strong>Timeline Schedule</strong>.
              </li>
            </ul>
            <p style={{ marginTop: '16px' }}>
              Interact with the phone simulator on the right to see exactly what your friends and family
              will experience!
            </p>
          </div>

          <div className="card text-card" style={{ marginTop: '20px' }}>
            <h3>Wedding Day Schedule Planner</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Customize the itinerary of your big day. The schedule displayed in the mobile simulation updates instantly in real time!
            </p>

            <div className="schedule-editor-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {currentSchedule.map((item, index) => (
                <div key={item.id} className="schedule-editor-item" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="form-input"
                    style={{ width: '100px', flexShrink: 0 }}
                    value={item.time}
                    onChange={(e) => handleUpdateScheduleItem(index, 'time', e.target.value)}
                    placeholder="e.g. 4:00 PM"
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ flexGrow: 1 }}
                    value={item.event}
                    onChange={(e) => handleUpdateScheduleItem(index, 'event', e.target.value)}
                    placeholder="e.g. Wedding Ceremony"
                  />
                  <button
                    className="btn btn-icon-only btn-secondary"
                    style={{ flexShrink: 0, padding: '8px' }}
                    onClick={() => handleRemoveScheduleItem(index)}
                    title="Remove Event"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <button
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={handleAddScheduleItem}
            >
              <Plus size={14} /> Add Timeline Event
            </button>
          </div>

          <div className="card text-card" style={{ marginTop: '20px' }}>
            <h3>RSVP Form Settings</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Customize the fields your guests will see when they RSVP. You can toggle default fields or add entirely custom questions!
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.95rem' }}>
                <input 
                  type="checkbox" 
                  checked={couple.showDietary !== false} 
                  onChange={handleToggleDietary} 
                />
                Include "Dietary Preferences" field
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.95rem' }}>
                <input 
                  type="checkbox" 
                  checked={couple.showMessage !== false} 
                  onChange={handleToggleMessage} 
                />
                Include "Message for the Couple" field
              </label>
            </div>

            <h4 style={{ fontSize: '0.95rem', marginBottom: '12px' }}>Custom Fields</h4>
            <div className="schedule-editor-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(couple.customRsvpFields || []).map((field, index) => (
                <div key={field.id} className="schedule-editor-item" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="form-input"
                    style={{ flexGrow: 1 }}
                    value={field.label}
                    onChange={(e) => handleUpdateCustomRsvpField(index, e.target.value)}
                    placeholder="e.g. Song Request"
                  />
                  <button
                    className="btn btn-icon-only btn-secondary"
                    style={{ flexShrink: 0, padding: '8px' }}
                    onClick={() => handleRemoveCustomRsvpField(index)}
                    title="Remove Field"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {(!couple.customRsvpFields || couple.customRsvpFields.length === 0) && (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No custom fields added yet.</div>
              )}
            </div>

            <button
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={handleAddCustomRsvpField}
            >
              <Plus size={14} /> Add Custom Field
            </button>
          </div>
        </div>

        {/* Mobile Phone Mockup */}
        <div className="portal-simulator-container">
          <div className="mobile-phone-mockup">
            <div className="phone-earpiece"></div>
            <div className="phone-screen">
              {/* Phone Header */}
              <div className="phone-header">
                <Sparkles size={14} className="text-gold" />
                <span>Our Wedding Celebration</span>
              </div>

              {renderPhoneContent()}
            </div>
            <div className="phone-home-button"></div>
          </div>
        </div>
      </div>
    </section>
  );
};
