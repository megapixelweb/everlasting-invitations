import React, { useRef, useState, useEffect } from 'react';
import { CloudLightning, Play, Pause, Save, Loader2, RotateCcw } from 'lucide-react';
import { CanvasSlideshow } from '../components/CanvasSlideshow';
import { synthPlayer } from '../utils/WeddingSynth';
import { isDbConfigured } from '../utils/supabaseClient';
import { uploadMediaFile } from '../utils/dbSync';
import type { MediaItem, VideoSettings, CoupleDetails, DesignSettings } from '../types';

const compressImage = (dataUrl: string, maxWidth = 1000, maxHeight = 1000, quality = 0.75): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedDataUrl);
    };

    img.onerror = () => {
      resolve(dataUrl);
    };

    img.src = dataUrl;
  });
};

const dataURLtoBlob = (dataUrl: string): Blob => {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || '';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

interface MediaStudioViewProps {
  media: MediaItem[];
  onMediaChange: (media: MediaItem[]) => void;
  videoSettings: VideoSettings;
  onVideoSettingsChange: (settings: VideoSettings) => void;
  couple: CoupleDetails;
  design: DesignSettings;
}

const DEMO_PHOTOS: MediaItem[] = [
  { id: 'demo1', type: 'image', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800', name: 'Engagement Hands.jpg' },
  { id: 'demo2', type: 'image', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800', name: 'Stroll in Park.jpg' },
  { id: 'demo3', type: 'image', url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800', name: 'First Date.jpg' },
  { id: 'demo4', type: 'image', url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=800', name: 'Rings.jpg' },
];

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

export const MediaStudioView: React.FC<MediaStudioViewProps> = ({
  media,
  onMediaChange,
  videoSettings,
  onVideoSettingsChange,
  couple,
  design,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // States
  const [dragOverUploader, setDragOverUploader] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [videoProgress, setVideoProgress] = useState(0);
  const [currentTimeText, setCurrentTimeText] = useState('0:00');
  const [totalTimeText, setTotalTimeText] = useState('0:00');
  const [audioProgress, setAudioProgress] = useState(0);

  const [localIntroText, setLocalIntroText] = useState(videoSettings.introText);
  const [localOutroText, setLocalOutroText] = useState(videoSettings.outroText);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  // Sync state if videoSettings changes externally
  useEffect(() => {
    setLocalIntroText(videoSettings.introText);
    setLocalOutroText(videoSettings.outroText);
  }, [videoSettings]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      synthPlayer.stop();
    };
  }, []);

  const handleMediaUploads = async (files: FileList) => {
    setIsUploading(true);
    const dbActive = isDbConfigured();

    const readFilesPromises = Array.from(files).map((file) => {
      return new Promise<MediaItem>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
          if (event.target?.result) {
            const id = 'media_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            const isImage = file.type.startsWith('image/');
            let finalUrl = event.target.result as string;

            if (isImage) {
              try {
                finalUrl = await compressImage(finalUrl);
              } catch (compressErr) {
                console.warn('Failed to compress image, using original', compressErr);
              }
            }

            if (dbActive) {
              try {
                let uploadBlob: Blob = file;
                if (isImage) {
                  uploadBlob = dataURLtoBlob(finalUrl);
                }
                const cloudUrl = await uploadMediaFile(uploadBlob, file.name);
                resolve({
                  id: id,
                  type: file.type.startsWith('video/') ? 'video' : 'image',
                  url: cloudUrl,
                  name: file.name,
                });
              } catch (uploadErr) {
                console.error('Failed to upload file to cloud storage:', uploadErr);
                // Fallback to local data URL if upload fails
                resolve({
                  id: id,
                  type: file.type.startsWith('video/') ? 'video' : 'image',
                  url: finalUrl,
                  name: file.name,
                });
              }
            } else {
              resolve({
                id: id,
                type: file.type.startsWith('video/') ? 'video' : 'image',
                url: finalUrl,
                name: file.name,
              });
            }
          } else {
            reject(new Error('Failed to read file'));
          }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
    });

    try {
      const newItems = await Promise.all(readFilesPromises);
      onMediaChange([...media, ...newItems]);
    } catch (err) {
      console.error('Error reading files:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const removeMediaItem = (id: string) => {
    onMediaChange(media.filter((item) => item.id !== id));
  };

  const loadDemoMedia = () => {
    onMediaChange(DEMO_PHOTOS);
  };

  // Drag and drop ordering in grid
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (isNaN(dragIndex) || dragIndex === dropIndex) return;

    const updatedMedia = [...media];
    const movedItem = updatedMedia.splice(dragIndex, 1)[0];
    updatedMedia.splice(dropIndex, 0, movedItem);
    onMediaChange(updatedMedia);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Audio functions
  const startAudio = () => {
    const track = videoSettings.musicTrack;
    
    if (track === 'romantic-piano' || track === 'acoustic-guitar' || track === 'cinematic-strings' || track === 'upbeat-indie') {
      synthPlayer.play(track);
      setIsPlayingAudio(true);
    } else {
      const audio = audioRef.current;
      if (!audio) return;
      audio.src = AUDIO_TRACKS[track];
      audio
        .play()
        .then(() => {
          setIsPlayingAudio(true);
        })
        .catch((err) => {
          console.warn('Audio URL playback failed, playing synthesized track instead', err);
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
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    synthPlayer.stop();
    setIsPlayingAudio(false);
  };

  const toggleAudio = () => {
    if (isPlayingAudio) {
      stopAudio();
    } else {
      startAudio();
    }
  };

  const handleMusicTrackChange = (track: VideoSettings['musicTrack']) => {
    onVideoSettingsChange({
      ...videoSettings,
      musicTrack: track,
    });
    stopAudio();
  };

  // Video Progress Update
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleProgress = (elapsed: number, total: number) => {
    setVideoProgress(total > 0 ? (elapsed / total) * 100 : 0);
    setCurrentTimeText(formatTime(elapsed / 1000));
    setTotalTimeText(formatTime(total / 1000));
  };

  const toggleVideo = () => {
    if (media.length === 0) return;
    if (isPlayingVideo) {
      setIsPlayingVideo(false);
      stopAudio();
    } else {
      setIsPlayingVideo(true);
      startAudio();
    }
  };

  const resetPlayback = () => {
    setResetTrigger((prev) => prev + 1);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    setVideoProgress(0);
    setCurrentTimeText('0:00');
    
    if (isPlayingVideo) {
      const track = videoSettings.musicTrack;
      if (track === 'romantic-piano' || track === 'acoustic-guitar' || track === 'cinematic-strings' || track === 'upbeat-indie') {
        synthPlayer.stop();
        synthPlayer.play(track);
      } else {
        if (audioRef.current) {
          audioRef.current.play().catch(() => {
            const fallbackMap: Record<string, 'romantic-piano' | 'acoustic-guitar' | 'cinematic-strings' | 'upbeat-indie'> = {
              'piano-mp3': 'romantic-piano',
              'guitar-mp3': 'acoustic-guitar',
              'strings-mp3': 'cinematic-strings',
              'indie-mp3': 'upbeat-indie',
            };
            synthPlayer.stop();
            synthPlayer.play(fallbackMap[track] || 'romantic-piano');
          });
        } else {
          const fallbackMap: Record<string, 'romantic-piano' | 'acoustic-guitar' | 'cinematic-strings' | 'upbeat-indie'> = {
            'piano-mp3': 'romantic-piano',
            'guitar-mp3': 'acoustic-guitar',
            'strings-mp3': 'cinematic-strings',
            'indie-mp3': 'upbeat-indie',
          };
          synthPlayer.stop();
          synthPlayer.play(fallbackMap[track] || 'romantic-piano');
        }
      }
    }
  };

  const handleSyncTexts = () => {
    onVideoSettingsChange({
      ...videoSettings,
      introText: localIntroText,
      outroText: localOutroText,
    });
    setSyncSuccess(true);
    setTimeout(() => {
      setSyncSuccess(false);
    }, 1500);
  };

  // Audio element progress hook
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateAudioProgress = () => {
      if (audio.duration) {
        setAudioProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleAudioEnded = () => {
      setIsPlayingAudio(false);
      setAudioProgress(0);
    };

    audio.addEventListener('timeupdate', updateAudioProgress);
    audio.addEventListener('ended', handleAudioEnded);
    return () => {
      audio.removeEventListener('timeupdate', updateAudioProgress);
      audio.removeEventListener('ended', handleAudioEnded);
    };
  }, []);

  return (
    <section id="media-view" className="view-panel active">
      <div className="media-layout">
        {/* Media Uploader Panel */}
        <div className="media-uploader-panel">
          <div className="panel-section">
            <h3>1. Upload Media</h3>
            <p className="panel-description">
              Upload photos and short clips of your moments together. They will be compiled into a
              premium animated love story slideshow set to music, which guests unlock by scanning
              the QR code.
            </p>

            <div
              className="drop-zone"
              id="media-drop-zone"
              style={{
                borderColor: dragOverUploader ? 'var(--color-gold-hover)' : 'var(--color-gold)',
                backgroundColor: dragOverUploader ? 'rgba(197, 162, 108, 0.1)' : 'var(--color-gold-light)',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                opacity: isUploading ? 0.7 : 1,
              }}
              onDragOver={(e) => {
                if (isUploading) return;
                e.preventDefault();
                setDragOverUploader(true);
              }}
              onDragLeave={() => setDragOverUploader(false)}
              onDrop={(e) => {
                if (isUploading) return;
                e.preventDefault();
                setDragOverUploader(false);
                if (e.dataTransfer.files) {
                  handleMediaUploads(e.dataTransfer.files);
                }
              }}
              onClick={() => {
                if (isUploading) return;
                fileInputRef.current?.click();
              }}
            >
              {isUploading ? (
                <>
                  <Loader2 className="drop-icon animate-spin" />
                  <h4>Uploading Media...</h4>
                  <p>Processing and storing your assets safely in the cloud.</p>
                </>
              ) : (
                <>
                  <CloudLightning className="drop-icon" />
                  <h4>Drag &amp; Drop Images / Videos</h4>
                  <p>or click to browse local files (PNG, JPG, MP4)</p>
                </>
              )}
              <input
                type="file"
                id="media-file-input"
                multiple
                accept="image/*,video/*"
                style={{ display: 'none' }}
                ref={fileInputRef}
                disabled={isUploading}
                onChange={(e) => {
                  if (e.target.files) {
                    handleMediaUploads(e.target.files);
                  }
                }}
              />
            </div>

            {/* Quick Demo Media Loader */}
            <div className="demo-media-bar">
              <span>💡 Don't have photos ready?</span>
              <button id="load-demo-media-btn" className="btn btn-secondary btn-sm" onClick={loadDemoMedia}>
                Load Demo Media
              </button>
            </div>
          </div>

          <div className="panel-section">
            <h3>2. Arrange Slideshow Order</h3>
            <div className="media-grid" id="media-grid-container">
              {media.length === 0 ? (
                <div className="empty-media-msg">
                  No media uploaded yet. Drag files or load demo media above!
                </div>
              ) : (
                media.map((item, index) => (
                  <div
                    key={item.id}
                    className="media-item"
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    data-id={item.id}
                    data-index={index}
                  >
                    <img src={item.url} alt={item.name} />
                    <button
                      className="media-item-remove"
                      title="Delete"
                      onClick={() => removeMediaItem(item.id)}
                    >
                      &times;
                    </button>
                    <span className="media-item-number">{index + 1}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel-section">
            <h3>3. Music Track Selector</h3>
            <div className="form-group">
              <label htmlFor="music-track-select">Choose Background Music</label>
              <select
                id="music-track-select"
                className="form-input"
                value={videoSettings.musicTrack}
                onChange={(e) => handleMusicTrackChange(e.target.value as any)}
              >
                <optgroup label="Instrumental Tracks (Offline-First Synth)">
                  <option value="romantic-piano">Piano Reverie (Synthesized)</option>
                  <option value="acoustic-guitar">Acoustic Pluck (Synthesized)</option>
                  <option value="cinematic-strings">Enchanted Bows (Synthesized)</option>
                  <option value="upbeat-indie">Sweet Beginnings (Synthesized)</option>
                </optgroup>
                <optgroup label="Orchestral MP3 Tracks (Requires Internet)">
                  <option value="piano-mp3">Piano Reverie (MP3)</option>
                  <option value="guitar-mp3">Acoustic Sunsets (MP3)</option>
                  <option value="strings-mp3">Enchanted Symphony (MP3)</option>
                  <option value="indie-mp3">Sweet Beginnings (MP3)</option>
                </optgroup>
              </select>
            </div>
            {/* Simple Audio Player Mock */}
            <div className="audio-preview-player">
              <button
                id="play-audio-preview"
                className="btn btn-icon-only btn-secondary"
                title={isPlayingAudio ? 'Pause Music' : 'Play Music'}
                onClick={toggleAudio}
              >
                {isPlayingAudio ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <div className="audio-progress-bar">
                <div
                  className="audio-progress-fill"
                  style={{ width: `${audioProgress}%` }}
                ></div>
              </div>
              <span className="audio-time">
                {audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}
              </span>
            </div>
            {/* Audio elements for actual playback */}
            <audio ref={audioRef} id="bg-audio-player" loop />
          </div>
        </div>

        {/* Video Player Preview */}
        <div className="video-preview-panel">
          <div className="panel-header">
            <h3>Interactive Love Story Video Player</h3>
            <div className="video-badges">
              <span className="badge" id="video-length-badge">
                {totalTimeText} Duration
              </span>
            </div>
          </div>

          <div className="video-canvas-container">
            <CanvasSlideshow
              canvasId="slideshow-canvas"
              media={media}
              isPlaying={isPlayingVideo}
              videoSettings={videoSettings}
              couple={couple}
              design={design}
              onProgressUpdate={handleProgress}
              resetTrigger={resetTrigger}
              onEnded={() => {
                setIsPlayingVideo(false);
                stopAudio();
              }}
            />

            <div className="video-controls-overlay">
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button
                  id="video-reset-btn"
                  type="button"
                  className="btn btn-icon-only btn-circle"
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: 'rgba(30, 41, 59, 0.75)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    borderRadius: '50%',
                    backdropFilter: 'blur(4px)',
                    transition: 'all 0.2s ease',
                  }}
                  onClick={resetPlayback}
                  disabled={media.length === 0}
                  title="Go back to beginning"
                >
                  <RotateCcw size={18} />
                </button>
                <button
                  id="video-play-btn"
                  className="btn btn-icon-only btn-circle-lg"
                  onClick={toggleVideo}
                  disabled={media.length === 0}
                >
                  {isPlayingVideo ? <Pause size={24} /> : <Play size={24} />}
                </button>
              </div>
              <div className="video-timeline">
                <span className="time-label" id="video-current-time">
                  {currentTimeText}
                </span>
                <div className="video-progress" id="video-progress-container">
                  <div
                    className="video-progress-fill"
                    id="video-progress-fill"
                    style={{ width: `${videoProgress}%` }}
                  ></div>
                </div>
                <span className="time-label" id="video-total-time">
                  {totalTimeText}
                </span>
              </div>
            </div>
          </div>

          {/* Transition Randomness Slider */}
          <div className="form-group" style={{ marginTop: '20px', padding: '0 10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label htmlFor="video-transition-randomness" style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                Transition Randomness
              </label>
              <span className="badge" style={{ backgroundColor: 'var(--color-gold-light)', color: 'var(--color-gold-hover)', padding: '4px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '600' }}>
                {Math.round((videoSettings.transitionRandomness ?? 0) * 100)}% Random
              </span>
            </div>
            <input
              type="range"
              id="video-transition-randomness"
              min="0"
              max="1"
              step="0.1"
              value={videoSettings.transitionRandomness ?? 0}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onVideoSettingsChange({
                  ...videoSettings,
                  transitionRandomness: val,
                });
              }}
              style={{
                width: '100%',
                accentColor: 'var(--color-gold)',
                cursor: 'pointer',
              }}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: '1.4' }}>
              Drag left for smooth cross-fades only. Drag right to mix in random wipes, slides, and zoom transitions between photos.
            </p>
          </div>

          <div className="panel-section font-style-section">
            <h3>Video Text Overlays</h3>
            <div className="form-group">
              <label htmlFor="video-intro-text">Intro Message (Slide 1)</label>
              <input
                type="text"
                id="video-intro-text"
                className="form-input"
                value={localIntroText}
                onChange={(e) => setLocalIntroText(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="video-outro-text">Outro Message (Last Slide)</label>
              <input
                type="text"
                id="video-outro-text"
                className="form-input"
                value={localOutroText}
                onChange={(e) => setLocalOutroText(e.target.value)}
              />
            </div>
            <button
              id="save-video-text-btn"
              className={`btn btn-full ${syncSuccess ? 'bg-gold' : 'btn-primary'}`}
              onClick={handleSyncTexts}
            >
              <Save size={16} />
              <span>{syncSuccess ? 'Synced Successfully!' : 'Sync Video Details'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
