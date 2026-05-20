/* ==========================================================================
   EVERLASTING INVITATIONS - CORE APPLICATION SCRIPT
   ========================================================================== */

// Global State Object
const STATE = {
  theme: 'light',
  currentView: 'dashboard',
  couple: {
    partner1: 'Sarah Jenkins',
    partner2: 'James Miller',
    date: '2026-10-24',
    time: '4:00 PM',
    venue: 'The Grand Conservatory',
    location: 'Portland, Oregon',
    headline: 'Together with their families, invite you to celebrate their wedding'
  },
  design: {
    template: 'royal-gold',
    showQR: true,
    qrPosition: 'bottom-center' // bottom-center, bottom-right, back-center
  },
  media: [], // Array of { id, type, url, file, name }
  videoSettings: {
    introText: 'Our Love Story Begins...',
    outroText: 'Join Us On Our Big Day',
    musicTrack: 'romantic-piano'
  },
  guests: [], // Array of { id, name, email, address, city, state, zip, plusOnes, status, response, message, dietary }
  order: {
    paper: 'pearl-matte',
    envelope: 'plain',
    addressing: 'ship-guest',
    quantity: 0
  }
};

// Demo Assets Config
const DEMO_PHOTOS = [
  { id: 'demo1', type: 'image', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800', name: 'Engagement Hands.jpg' },
  { id: 'demo2', type: 'image', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800', name: 'Stroll in Park.jpg' },
  { id: 'demo3', type: 'image', url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800', name: 'First Date.jpg' },
  { id: 'demo4', type: 'image', url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=800', name: 'Rings.jpg' }
];

const DEMO_GUESTS = [
  { id: 'g1', name: 'Robert Jenkins', email: 'grandpaj@email.com', address: '128 Pine Road', city: 'Seattle', state: 'WA', zip: '98101', plusOnes: 1, status: 'sent', response: '-', message: '', dietary: '' },
  { id: 'g2', name: 'Chloe Miller', email: 'chloebestie@email.com', address: '445 Oak Ave', city: 'San Francisco', state: 'CA', zip: '94102', plusOnes: 1, status: 'accepted', response: 'accepted', message: 'Can\'t wait to dance the night away!', dietary: 'Gluten Free' },
  { id: 'g3', name: 'Uncle Arthur Miller', email: 'arthur.miller@email.com', address: '789 Birch Court', city: 'Portland', state: 'OR', zip: '97201', plusOnes: 0, status: 'declined', response: 'declined', message: 'Sending you both love from afar.', dietary: '' },
  { id: 'g4', name: 'Elena Rostova', email: 'elena.r@email.com', address: '101 Maple Drive', city: 'Boston', state: 'MA', zip: '02108', plusOnes: 2, status: 'sent', response: '-', message: '', dietary: '' }
];

// Audio URL List (tries Pixabay or standard paths, with Web Audio Synth as fallback)
const AUDIO_TRACKS = {
  'romantic-piano': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Backup demo MP3s
  'acoustic-guitar': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'cinematic-strings': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  'upbeat-indie': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
};

// Web Audio API Synthesizer Class (provides beautiful offline fallback music)
class WeddingSynth {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25]; // C major scale
    this.chords = [
      [261.63, 329.63, 392.00, 523.25], // C Major
      [220.00, 261.63, 329.63, 440.00], // A Minor
      [349.23, 440.00, 523.25, 698.46], // F Major
      [293.66, 392.00, 493.88, 587.33]  // G Major
    ];
    this.activeChordIdx = 0;
    this.step = 0;
    this.timer = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  play() {
    this.init();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.ctx.resume();
    this.activeChordIdx = 0;
    this.step = 0;
    this.scheduler();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) clearTimeout(this.timer);
  }

  playNote(freq, time, duration) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    // Smooth soft triangle wave for warm acoustic sound
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.12, time + 0.08); // Soft attack
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration); // Long release
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(time);
    osc.stop(time + duration);
  }

  scheduler() {
    if (!this.isPlaying) return;
    
    const chord = this.chords[this.activeChordIdx];
    const baseFreq = chord[this.step % chord.length];
    
    // Play notes arpeggiated
    const duration = 0.8;
    this.playNote(baseFreq, this.ctx.currentTime, duration);
    
    // Sometimes play a high harmony note
    if (this.step % 2 === 0) {
      const highFreq = chord[(this.step + 2) % chord.length] * 2;
      this.playNote(highFreq, this.ctx.currentTime + 0.2, 0.4);
    }

    this.step++;
    if (this.step % 8 === 0) {
      this.activeChordIdx = (this.activeChordIdx + 1) % this.chords.length;
    }
    
    this.timer = setTimeout(() => this.scheduler(), 350); // Speed of arpeggio
  }
}

const synthPlayer = new WeddingSynth();

// HTML5 Video Slide Canvas Player Class
class CanvasSlideshow {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.isPlaying = false;
    this.images = []; // Loaded HTMLImageElement list
    this.loadedCount = 0;
    this.currentIdx = 0;
    this.durationPerSlide = 4000; // ms
    this.transitionDuration = 1000; // ms
    this.lastTime = 0;
    this.elapsedTime = 0;
    this.animationId = null;
    this.introText = '';
    this.outroText = '';
  }

  setMedia(mediaArray) {
    this.images = [];
    this.loadedCount = 0;
    this.currentIdx = 0;
    this.elapsedTime = 0;
    
    if (mediaArray.length === 0) {
      this.drawPlaceholder();
      return;
    }

    mediaArray.forEach((item, index) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        this.loadedCount++;
        if (this.loadedCount === mediaArray.length && !this.isPlaying) {
          this.drawFrame();
        }
      };
      img.src = item.url;
      this.images.push(img);
    });
  }

  setTexts(intro, outro) {
    this.introText = intro;
    this.outroText = outro;
    if (!this.isPlaying) this.drawFrame();
  }

  drawPlaceholder() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    ctx.fillStyle = '#111520';
    ctx.fillRect(0, 0, w, h);
    
    // Elegance overlay
    ctx.strokeStyle = '#c5a26c';
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, w - 30, h - 30);
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.font = '24px "Playfair Display", Georgia, serif';
    ctx.fillStyle = '#dfc293';
    ctx.textAlign = 'center';
    ctx.fillText('Your Love Story Video Canvas', w / 2, h / 2 - 10);
    
    ctx.font = '13px "Outfit", sans-serif';
    ctx.fillStyle = '#8b92a1';
    ctx.fillText('Upload photos & videos to begin slideshow simulation', w / 2, h / 2 + 20);
  }

  start() {
    if (this.images.length === 0) return;
    this.isPlaying = true;
    this.lastTime = performance.now();
    this.loop();
  }

  stop() {
    this.isPlaying = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.drawFrame();
  }

  reset() {
    this.currentIdx = 0;
    this.elapsedTime = 0;
    this.drawFrame();
  }

  loop() {
    if (!this.isPlaying) return;
    const now = performance.now();
    const delta = now - this.lastTime;
    this.lastTime = now;

    this.elapsedTime += delta;
    const totalDuration = this.images.length * this.durationPerSlide;
    
    if (this.elapsedTime >= totalDuration) {
      this.elapsedTime = 0;
      this.currentIdx = 0;
      // Loop or stop
    } else {
      this.currentIdx = Math.floor(this.elapsedTime / this.durationPerSlide);
    }

    this.drawFrame();
    this.updateProgressBar();

    this.animationId = requestAnimationFrame(() => this.loop());
  }

  drawFrame() {
    if (this.images.length === 0) {
      this.drawPlaceholder();
      return;
    }

    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const slideTime = this.elapsedTime % this.durationPerSlide;
    const currentImg = this.images[this.currentIdx];
    
    ctx.save();
    
    // Ken Burns effect zoom/pan calculator
    const scaleFactor = 1.05 + 0.05 * (slideTime / this.durationPerSlide);
    const xOffset = -5 * (slideTime / this.durationPerSlide);

    // If fading in from previous slide
    if (slideTime < this.transitionDuration && this.images.length > 1) {
      const prevIdx = (this.currentIdx - 1 + this.images.length) % this.images.length;
      const prevImg = this.images[prevIdx];
      const opacity = slideTime / this.transitionDuration;
      
      // Draw previous image
      if (prevImg && prevImg.complete) {
        this.drawImageScaled(prevImg, ctx, w, h, 1.1, 0);
      }
      
      // Draw current image with transition opacity
      ctx.globalAlpha = opacity;
      if (currentImg && currentImg.complete) {
        this.drawImageScaled(currentImg, ctx, w, h, scaleFactor, xOffset);
      }
    } else {
      // Normal single slide rendering
      if (currentImg && currentImg.complete) {
        this.drawImageScaled(currentImg, ctx, w, h, scaleFactor, xOffset);
      }
    }
    
    ctx.restore();

    // Overlay text check
    this.drawTextOverlay(ctx, w, h, slideTime);
  }

  drawImageScaled(img, ctx, w, h, scale, xOffset) {
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let dWidth, dHeight;

    if (imgRatio > canvasRatio) {
      dHeight = h * scale;
      dWidth = dHeight * imgRatio;
    } else {
      dWidth = w * scale;
      dHeight = dWidth / imgRatio;
    }

    const dx = (w - dWidth) / 2 + xOffset;
    const dy = (h - dHeight) / 2;

    ctx.drawImage(img, dx, dy, dWidth, dHeight);
  }

  drawTextOverlay(ctx, w, h, slideTime) {
    // Elegant frame border overlay
    ctx.strokeStyle = 'rgba(197, 162, 108, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Vignette gradient
    const grad = ctx.createRadialGradient(w/2, h/2, h/3, w/2, h/2, w/2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Captions Text
    ctx.textAlign = 'center';
    
    if (this.currentIdx === 0 && this.introText) {
      // Intro Text (Slide 1)
      const alpha = Math.min(1, slideTime < 1000 ? slideTime/1000 : (this.durationPerSlide - slideTime)/1000);
      ctx.fillStyle = `rgba(223, 194, 147, ${alpha})`;
      ctx.font = 'italic 22px "Playfair Display", Georgia, serif';
      ctx.fillText(this.introText, w / 2, h - 50);
    } else if (this.currentIdx === this.images.length - 1 && this.outroText) {
      // Outro Text (Last Slide)
      const alpha = Math.min(1, slideTime < 1000 ? slideTime/1000 : (this.durationPerSlide - slideTime)/1000);
      ctx.fillStyle = `rgba(223, 194, 147, ${alpha})`;
      ctx.font = '24px "Playfair Display", Georgia, serif';
      ctx.fillText(this.outroText, w / 2, h / 2 - 10);
      ctx.font = '12px "Outfit", sans-serif';
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
      ctx.fillText(`${STATE.couple.partner1} & ${STATE.couple.partner2}`, w / 2, h / 2 + 15);
      ctx.fillText(formatDateString(STATE.couple.date), w / 2, h / 2 + 35);
    } else {
      // Ambient middle caption
      const alpha = Math.min(0.6, slideTime < 1000 ? slideTime/1000 : (this.durationPerSlide - slideTime)/1000);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.font = 'italic 16px "Playfair Display", Georgia, serif';
      ctx.fillText(`${STATE.couple.partner1} & ${STATE.couple.partner2}`, w / 2, h - 45);
    }
  }

  updateProgressBar() {
    const totalDuration = this.images.length * this.durationPerSlide;
    const pct = totalDuration > 0 ? (this.elapsedTime / totalDuration) * 100 : 0;
    
    // Update local video control timelines
    const currentProgressFill = document.getElementById('video-progress-fill');
    const currentTimeText = document.getElementById('video-current-time');
    const totalTimeText = document.getElementById('video-total-time');
    
    if (currentProgressFill) currentProgressFill.style.width = `${pct}%`;
    if (currentTimeText) currentTimeText.textContent = formatVideoTime(this.elapsedTime / 1000);
    if (totalTimeText) totalTimeText.textContent = formatVideoTime(totalDuration / 1000);

    // Sync with guest portal simulator elements too
    const portalProgressFill = document.querySelector('#portal-view .video-progress-fill');
    if (portalProgressFill) portalProgressFill.style.width = `${pct}%`;
  }
}

// Initializing slideshow instances
let mainSlideshow = null;
let portalSlideshow = null;

/* ==========================================================================
   INITIALIZATION & DATA LOADING
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Load data from LocalStorage if exists
  loadLocalStorage();

  // Create UI views and trigger icon creation
  initViewRouter();
  initInvitationCanvasEditor();
  initMediaStudio();
  initGuestHub();
  initCheckoutFlow();
  initGuestPortalSimulator();
  
  // Theme initialization
  initTheme();

  // Setup generic action buttons
  setupGeneralActions();

  // Sync details initially
  syncUIWithState();
  
  // Quick initial icons pass
  lucide.createIcons();
});

function loadLocalStorage() {
  const savedState = localStorage.getItem('everlasting_wedding_state');
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      Object.assign(STATE, parsed);
    } catch (e) {
      console.error('Failed to load local storage, starting fresh', e);
    }
  } else {
    // Pre-populate with guest demo data on absolute fresh start so app is interactive
    STATE.guests = [...DEMO_GUESTS];
    STATE.media = [...DEMO_PHOTOS];
  }
}

function saveLocalStorage() {
  localStorage.setItem('everlasting_wedding_state', JSON.stringify(STATE));
  updateDashboardWidgets();
}

function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  const applyTheme = () => {
    document.body.className = STATE.theme === 'dark' ? 'theme-dark' : 'theme-light';
    const icon = themeToggleBtn.querySelector('i');
    if (STATE.theme === 'dark') {
      icon.setAttribute('data-lucide', 'sun');
    } else {
      icon.setAttribute('data-lucide', 'moon');
    }
    lucide.createIcons();
  };

  themeToggleBtn.addEventListener('click', () => {
    STATE.theme = STATE.theme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveLocalStorage();
  });

  applyTheme();
}

/* ==========================================================================
   VIEW ROUTER
   ========================================================================== */
function initViewRouter() {
  const navItems = document.querySelectorAll('.nav-item');
  const viewPanels = document.querySelectorAll('.view-panel');
  const pageTitle = document.getElementById('page-title');

  const switchView = (targetView) => {
    STATE.currentView = targetView;
    
    // Stop any active canvas video loops or audio
    if (mainSlideshow) mainSlideshow.stop();
    if (portalSlideshow) portalSlideshow.stop();
    stopAudioPlayback();

    viewPanels.forEach(panel => {
      panel.classList.remove('active');
      if (panel.id === `${targetView}-view`) {
        panel.classList.add('active');
      }
    });

    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('data-view') === targetView) {
        item.classList.add('active');
      }
    });

    // Update Topbar Title
    let titleStr = 'Project Dashboard';
    switch (targetView) {
      case 'dashboard': titleStr = 'Project Dashboard'; break;
      case 'invitation': titleStr = 'Invitation Design Canvas'; break;
      case 'media': titleStr = 'Media Studio & Video Creator'; break;
      case 'guests': titleStr = 'Guest Hub & RSVP Registry'; break;
      case 'checkout': titleStr = 'Review Order & Place Print'; break;
      case 'portal': titleStr = 'Live Guest Experience Simulator'; break;
    }
    pageTitle.textContent = titleStr;

    // View specific activation logic
    if (targetView === 'media') {
      setTimeout(() => {
        if (!mainSlideshow) mainSlideshow = new CanvasSlideshow('slideshow-canvas');
        mainSlideshow.setMedia(STATE.media);
        mainSlideshow.setTexts(STATE.videoSettings.introText, STATE.videoSettings.outroText);
      }, 50);
    } else if (targetView === 'portal') {
      setTimeout(() => {
        if (!portalSlideshow) portalSlideshow = new CanvasSlideshow('portal-slideshow-canvas');
        portalSlideshow.setMedia(STATE.media);
        portalSlideshow.setTexts(STATE.videoSettings.introText, STATE.videoSettings.outroText);
      }, 50);
      syncGuestPortalSelectors();
    } else if (targetView === 'checkout') {
      syncCheckoutDetails();
    }

    lucide.createIcons();
  };

  // Listen for nav clicks
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = item.getAttribute('data-view');
      switchView(targetView);
    });
  });

  // Listen for hashchange
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (['dashboard', 'invitation', 'media', 'guests', 'checkout', 'portal'].includes(hash)) {
      switchView(hash);
    }
  });

  // Load from hash if available
  const initialHash = window.location.hash.replace('#', '');
  if (initialHash) {
    switchView(initialHash);
  }
}

function setupGeneralActions() {
  // Hero action buttons
  document.querySelector('.start-designing-btn').addEventListener('click', () => {
    window.location.hash = '#invitation';
  });
  document.querySelector('.upload-media-btn').addEventListener('click', () => {
    window.location.hash = '#media';
  });

  // Quick Preview modal trigger
  const previewModal = document.getElementById('preview-modal');
  const quickPreviewBtn = document.getElementById('quick-preview-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const modalFlipBtn = document.getElementById('modal-flip-btn');
  const modalCardPlaceholder = document.getElementById('modal-card-placeholder');

  quickPreviewBtn.addEventListener('click', () => {
    // Clone invitation card 3d design
    modalCardPlaceholder.innerHTML = '';
    const mainCard = document.getElementById('card-3d');
    const clone = mainCard.cloneNode(true);
    clone.id = 'modal-card-clone';
    clone.classList.remove('flipped'); // Reset
    modalCardPlaceholder.appendChild(clone);

    previewModal.classList.add('active');
    lucide.createIcons();
  });

  closeModalBtn.addEventListener('click', () => {
    previewModal.classList.remove('active');
  });

  modalFlipBtn.addEventListener('click', () => {
    const clone = document.getElementById('modal-card-clone');
    if (clone) clone.classList.toggle('flipped');
  });

  // Close modal on click outside card
  previewModal.addEventListener('click', (e) => {
    if (e.target === previewModal) {
      previewModal.classList.remove('active');
    }
  });
}

/* ==========================================================================
   INVITATION CANVAS EDITOR (DESIGN STUDIO)
   ========================================================================== */
let qrCodeFront = null;
let qrCodeBack = null;

function initInvitationCanvasEditor() {
  // Inputs
  const p1Input = document.getElementById('invite-partner-1');
  const p2Input = document.getElementById('invite-partner-2');
  const dateInput = document.getElementById('invite-date');
  const timeInput = document.getElementById('invite-time');
  const venueInput = document.getElementById('invite-venue');
  const locInput = document.getElementById('invite-location');
  const headlineInput = document.getElementById('invite-custom-msg');
  
  const showQrCheckbox = document.getElementById('show-qr');
  const qrPosSelect = document.getElementById('qr-position');
  
  // Flip button
  const flipBtn = document.getElementById('flip-card-btn');
  const card3d = document.getElementById('card-3d');

  // Load STATE data to input controls
  p1Input.value = STATE.couple.partner1;
  p2Input.value = STATE.couple.partner2;
  dateInput.value = STATE.couple.date;
  timeInput.value = STATE.couple.time;
  venueInput.value = STATE.couple.venue;
  locInput.value = STATE.couple.location;
  headlineInput.value = STATE.couple.headline;
  
  showQrCheckbox.checked = STATE.design.showQR;
  qrPosSelect.value = STATE.design.qrPosition;

  // Add listeners to sync values with preview in real-time
  const updateDetailsFromInputs = () => {
    STATE.couple.partner1 = p1Input.value;
    STATE.couple.partner2 = p2Input.value;
    STATE.couple.date = dateInput.value;
    STATE.couple.time = timeInput.value;
    STATE.couple.venue = venueInput.value;
    STATE.couple.location = locInput.value;
    STATE.couple.headline = headlineInput.value;
    
    STATE.design.showQR = showQrCheckbox.checked;
    STATE.design.qrPosition = qrPosSelect.value;
    
    syncCardPreview();
    saveLocalStorage();
  };

  [p1Input, p2Input, dateInput, timeInput, venueInput, locInput, headlineInput].forEach(inp => {
    inp.addEventListener('input', updateDetailsFromInputs);
  });
  
  showQrCheckbox.addEventListener('change', updateDetailsFromInputs);
  qrPosSelect.addEventListener('change', updateDetailsFromInputs);

  // Template Option selection
  const templateOptions = document.querySelectorAll('.template-option');
  templateOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      templateOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      STATE.design.template = opt.getAttribute('data-template');
      syncCardPreview();
      saveLocalStorage();
    });
  });

  // Card flipping trigger
  flipBtn.addEventListener('click', () => {
    card3d.classList.toggle('flipped');
    const isFlipped = card3d.classList.contains('flipped');
    flipBtn.querySelector('span').textContent = isFlipped ? 'Flip to Front' : 'Flip to Back';
  });

  // Setup initial QR Generator
  initQRCodes();
}

function initQRCodes() {
  const qrLink = `file:///C:/Users/Owner/.gemini/antigravity/scratch/everlasting-invitations/index.html#portal`;
  
  // Front Code
  qrCodeFront = new QRCode(document.getElementById("front-qrcode"), {
    text: qrLink,
    width: 65,
    height: 65,
    colorDark : "#000000",
    colorLight : "#ffffff",
    correctLevel : QRCode.CorrectLevel.H
  });

  // Back Code
  qrCodeBack = new QRCode(document.getElementById("back-qrcode"), {
    text: qrLink,
    width: 65,
    height: 65,
    colorDark : "#000000",
    colorLight : "#ffffff",
    correctLevel : QRCode.CorrectLevel.H
  });
}

function syncCardPreview() {
  // Sync Names
  document.getElementById('preview-names').textContent = `${STATE.couple.partner1} & ${STATE.couple.partner2}`;
  document.getElementById('portal-guest-title-names').textContent = `${STATE.couple.partner1} & ${STATE.couple.partner2}`;

  // Sync Date / Time
  const formattedDate = formatDateString(STATE.couple.date);
  document.getElementById('preview-date-time').innerHTML = `${formattedDate}<br>at ${STATE.couple.time}`;
  document.getElementById('portal-guest-date-loc').textContent = `${formattedDate} • ${STATE.couple.location}`;
  document.getElementById('portal-detail-date').textContent = formattedDate;
  document.getElementById('portal-detail-time').textContent = STATE.couple.time;

  // Sync Venue / Location
  document.getElementById('preview-venue-loc').innerHTML = `${STATE.couple.venue}<br>${STATE.couple.location}`;
  document.getElementById('portal-detail-venue').textContent = STATE.couple.venue;
  document.getElementById('portal-detail-location').textContent = STATE.couple.location;
  document.getElementById('portal-map-label-name').textContent = STATE.couple.venue;
  document.getElementById('portal-map-label-loc').textContent = STATE.couple.location;

  // Sync Headline
  document.getElementById('preview-headline').textContent = STATE.couple.headline;

  // Sync Template Theme Styling Classes
  const frontCard = document.getElementById('card-front-content');
  const backCard = document.getElementById('card-back-content');
  
  // Clear previous themes
  const classes = ['theme-royal-gold', 'theme-sage-meadow', 'theme-midnight-star', 'theme-rustic-lace'];
  classes.forEach(c => {
    frontCard.classList.remove(c);
    backCard.classList.remove(c);
  });

  // Apply target theme
  const activeClass = `theme-${STATE.design.template}`;
  frontCard.classList.add(activeClass);
  backCard.classList.add(activeClass);

  // Sync QR display positioning
  const frontQRContainer = document.getElementById('front-qr-container');
  const backQRContainer = document.getElementById('back-qr-container');

  frontQRContainer.classList.add('hide');
  backQRContainer.classList.add('hide');

  if (STATE.design.showQR) {
    if (STATE.design.qrPosition === 'bottom-center' || STATE.design.qrPosition === 'bottom-right') {
      frontQRContainer.classList.remove('hide');
      frontQRContainer.style.alignSelf = STATE.design.qrPosition === 'bottom-right' ? 'flex-end' : 'center';
    } else if (STATE.design.qrPosition === 'back-center') {
      backQRContainer.classList.remove('hide');
    }
  }

  // Update profile in sidebar
  document.querySelector('.profile-name').textContent = `${STATE.couple.partner1.split(' ')[0]} & ${STATE.couple.partner2.split(' ')[0]}`;
  document.querySelector('.profile-role').textContent = formatDateStringShort(STATE.couple.date);

  // Redraw QR code just in case
  const qrLink = `file:///C:/Users/Owner/.gemini/antigravity/scratch/everlasting-invitations/index.html#portal`;
  if (qrCodeFront) {
    qrCodeFront.clear();
    qrCodeFront.makeCode(qrLink);
  }
  if (qrCodeBack) {
    qrCodeBack.clear();
    qrCodeBack.makeCode(qrLink);
  }
}

/* ==========================================================================
   MEDIA STUDIO & HTML5 SLIDESHOW GENERATOR
   ========================================================================== */
let audioPlayer = null;

function initMediaStudio() {
  const dropZone = document.getElementById('media-drop-zone');
  const fileInput = document.getElementById('media-file-input');
  const demoMediaBtn = document.getElementById('load-demo-media-btn');
  const musicSelect = document.getElementById('music-track-select');
  const audioPlayBtn = document.getElementById('play-audio-preview');
  const introInput = document.getElementById('video-intro-text');
  const outroInput = document.getElementById('video-outro-text');
  const syncTextsBtn = document.getElementById('save-video-text-btn');
  
  const videoPlayBtn = document.getElementById('video-play-btn');
  const portalVideoPlayBtn = document.getElementById('portal-video-play-btn');

  audioPlayer = document.getElementById('bg-audio-player');

  // Trigger file browse on click
  dropZone.addEventListener('click', () => {
    fileInput.click();
  });

  // File selection
  fileInput.addEventListener('change', (e) => {
    handleMediaUploads(e.target.files);
  });

  // Drag over
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--color-gold-hover)';
    dropZone.style.backgroundColor = 'rgba(197, 162, 108, 0.1)';
  });

  // Drag leave
  dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = 'var(--color-gold)';
    dropZone.style.backgroundColor = 'var(--color-gold-light)';
  });

  // Drop
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--color-gold)';
    dropZone.style.backgroundColor = 'var(--color-gold-light)';
    if (e.dataTransfer.files) {
      handleMediaUploads(e.dataTransfer.files);
    }
  });

  // Demo media load
  demoMediaBtn.addEventListener('click', () => {
    STATE.media = [...DEMO_PHOTOS];
    saveLocalStorage();
    renderMediaGrid();
    if (mainSlideshow) mainSlideshow.setMedia(STATE.media);
    if (portalSlideshow) portalSlideshow.setMedia(STATE.media);
    updateDashboardWidgets();
  });

  // Music selector
  musicSelect.value = STATE.videoSettings.musicTrack;
  musicSelect.addEventListener('change', () => {
    STATE.videoSettings.musicTrack = musicSelect.value;
    saveLocalStorage();
    stopAudioPlayback();
  });

  // Play audio preview
  audioPlayBtn.addEventListener('click', () => {
    toggleAudioPreview();
  });

  // Video play controls
  const toggleVideoPlayback = (slideshowInstance, playBtnElement) => {
    if (!slideshowInstance) return;
    
    if (slideshowInstance.isPlaying) {
      slideshowInstance.stop();
      playBtnElement.innerHTML = '<i data-lucide="play"></i>';
      stopAudioPlayback();
    } else {
      slideshowInstance.start();
      playBtnElement.innerHTML = '<i data-lucide="pause"></i>';
      startAudioPlayback();
    }
    lucide.createIcons();
  };

  videoPlayBtn.addEventListener('click', () => toggleVideoPlayback(mainSlideshow, videoPlayBtn));
  portalVideoPlayBtn.addEventListener('click', () => toggleVideoPlayback(portalSlideshow, portalVideoPlayBtn));

  // Sync intro/outro text settings
  introInput.value = STATE.videoSettings.introText;
  outroInput.value = STATE.videoSettings.outroText;

  syncTextsBtn.addEventListener('click', () => {
    STATE.videoSettings.introText = introInput.value;
    STATE.videoSettings.outroText = outroInput.value;
    saveLocalStorage();
    if (mainSlideshow) mainSlideshow.setTexts(STATE.videoSettings.introText, STATE.videoSettings.outroText);
    if (portalSlideshow) portalSlideshow.setTexts(STATE.videoSettings.introText, STATE.videoSettings.outroText);
    
    // Animate button success states
    const prevText = syncTextsBtn.querySelector('span').textContent;
    syncTextsBtn.querySelector('span').textContent = 'Synced Successfully!';
    syncTextsBtn.classList.remove('btn-primary');
    syncTextsBtn.classList.add('bg-gold');
    setTimeout(() => {
      syncTextsBtn.querySelector('span').textContent = prevText;
      syncTextsBtn.classList.remove('bg-gold');
      syncTextsBtn.classList.add('btn-primary');
    }, 1500);
  });

  // Initialize media grid
  renderMediaGrid();
}

function handleMediaUploads(files) {
  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const id = 'media_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      STATE.media.push({
        id: id,
        type: file.type.startsWith('video/') ? 'video' : 'image',
        url: event.target.result, // Base64 Data URL for persistence & local display
        name: file.name
      });
      saveLocalStorage();
      renderMediaGrid();
      if (mainSlideshow) mainSlideshow.setMedia(STATE.media);
      if (portalSlideshow) portalSlideshow.setMedia(STATE.media);
      updateDashboardWidgets();
    };
    reader.readAsDataURL(file);
  });
}

function renderMediaGrid() {
  const container = document.getElementById('media-grid-container');
  if (!container) return;

  if (STATE.media.length === 0) {
    container.innerHTML = '<div class="empty-media-msg">No media uploaded yet. Drag files or load demo media above!</div>';
    return;
  }

  container.innerHTML = '';
  STATE.media.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'media-item';
    div.draggable = true;
    
    // Add drag-drop order variables
    div.dataset.id = item.id;
    div.dataset.index = index;

    div.innerHTML = `
      <img src="${item.url}" alt="${item.name}">
      <button class="media-item-remove" title="Delete">&times;</button>
      <span class="media-item-number">${index + 1}</span>
    `;

    // Remove event
    div.querySelector('.media-item-remove').addEventListener('click', (e) => {
      e.stopPropagation();
      STATE.media = STATE.media.filter(m => m.id !== item.id);
      saveLocalStorage();
      renderMediaGrid();
      if (mainSlideshow) mainSlideshow.setMedia(STATE.media);
      if (portalSlideshow) portalSlideshow.setMedia(STATE.media);
      updateDashboardWidgets();
    });

    // Drag-Drop Ordering logic
    div.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', index);
    });

    div.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    div.addEventListener('drop', (e) => {
      e.preventDefault();
      const dragIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
      const dropIndex = index;
      if (dragIndex !== dropIndex) {
        const movedItem = STATE.media.splice(dragIndex, 1)[0];
        STATE.media.splice(dropIndex, 0, movedItem);
        saveLocalStorage();
        renderMediaGrid();
        if (mainSlideshow) mainSlideshow.setMedia(STATE.media);
        if (portalSlideshow) portalSlideshow.setMedia(STATE.media);
      }
    });

    container.appendChild(div);
  });
}

function startAudioPlayback() {
  const selectedTrack = STATE.videoSettings.musicTrack;
  const audioSrc = AUDIO_TRACKS[selectedTrack];
  
  if (audioPlayer) {
    audioPlayer.src = audioSrc;
    audioPlayer.play()
      .then(() => {
        // Successful play
        document.getElementById('play-audio-preview').innerHTML = '<i data-lucide="pause"></i>';
        lucide.createIcons();
      })
      .catch(err => {
        // Network block or file protocol block on external audio, trigger Synth!
        console.warn('Audio URL playback failed, playing synthesized track instead', err);
        synthPlayer.play();
        document.getElementById('play-audio-preview').innerHTML = '<i data-lucide="pause"></i>';
        lucide.createIcons();
      });
  }
}

function stopAudioPlayback() {
  if (audioPlayer) {
    audioPlayer.pause();
  }
  synthPlayer.stop();
  const playIcon = document.getElementById('play-audio-preview');
  if (playIcon) {
    playIcon.innerHTML = '<i data-lucide="play"></i>';
    lucide.createIcons();
  }
}

function toggleAudioPreview() {
  const isPlaying = !audioPlayer.paused || synthPlayer.isPlaying;
  if (isPlaying) {
    stopAudioPlayback();
  } else {
    startAudioPlayback();
  }
}

/* ==========================================================================
   GUEST HUB (GUEST LIST & RSVP TABLE)
   ========================================================================== */
function initGuestHub() {
  const addForm = document.getElementById('add-guest-form');
  const searchInput = document.getElementById('guest-search');
  const clearBtn = document.getElementById('clear-guests-btn');
  const loadDemoBtn = document.getElementById('load-demo-guests-btn');
  const csvDropZone = document.getElementById('csv-drop-zone');
  const csvFileInput = document.getElementById('csv-file-input');
  const downloadTemplateBtn = document.getElementById('download-template-btn');

  // Direct guest submission
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const guestObj = {
      id: 'guest_' + Date.now(),
      name: document.getElementById('guest-name').value,
      email: document.getElementById('guest-email').value,
      address: document.getElementById('guest-address').value,
      city: document.getElementById('guest-city').value,
      state: document.getElementById('guest-state').value,
      zip: document.getElementById('guest-zip').value,
      plusOnes: parseInt(document.getElementById('guest-plus-ones').value, 10),
      status: 'sent',
      response: '-',
      message: '',
      dietary: ''
    };
    STATE.guests.push(guestObj);
    saveLocalStorage();
    renderGuestTable();
    addForm.reset();
    
    // Blast small confetti on addition
    confetti({ particleCount: 30, spread: 40, origin: { y: 0.8 } });
  });

  // Search filter
  searchInput.addEventListener('input', () => {
    renderGuestTable(searchInput.value);
  });

  // Clear list
  clearBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear your guest database?')) {
      STATE.guests = [];
      saveLocalStorage();
      renderGuestTable();
    }
  });

  // Demo list
  loadDemoBtn.addEventListener('click', () => {
    STATE.guests = [...DEMO_GUESTS];
    saveLocalStorage();
    renderGuestTable();
  });

  // Drag-and-drop CSV upload simulator
  csvDropZone.addEventListener('click', () => csvFileInput.click());
  
  csvFileInput.addEventListener('change', (e) => {
    parseCSVFile(e.target.files[0]);
  });

  csvDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    csvDropZone.style.borderColor = 'var(--color-gold)';
    csvDropZone.style.backgroundColor = 'var(--color-gold-light)';
  });

  csvDropZone.addEventListener('dragleave', () => {
    csvDropZone.style.borderColor = 'var(--border-color)';
    csvDropZone.style.backgroundColor = 'var(--bg-app)';
  });

  csvDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    csvDropZone.style.borderColor = 'var(--border-color)';
    csvDropZone.style.backgroundColor = 'var(--bg-app)';
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      parseCSVFile(e.dataTransfer.files[0]);
    }
  });

  // Download mock CSV template
  downloadTemplateBtn.addEventListener('click', () => {
    const csvContent = "data:text/csv;charset=utf-8,Full Name,Email,Address,City,State,Zip Code,Plus Ones\nJohn Doe,johndoe@email.com,123 Willow Lane,Portland,OR,97205,1\nJane Smith,janesmith@email.com,789 Chestnut Blvd,Seattle,WA,98103,0";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "wedding_guest_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  // Initial table render
  renderGuestTable();
}

function parseCSVFile(file) {
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    const lines = text.split('\n');
    let importedCount = 0;

    for(let i = 1; i < lines.length; i++) {
      const row = lines[i].split(',');
      if (row.length >= 6 && row[0].trim() !== '') {
        STATE.guests.push({
          id: 'guest_' + Date.now() + '_' + i,
          name: row[0].trim(),
          email: row[1].trim(),
          address: row[2].trim(),
          city: row[3].trim(),
          state: row[4].trim(),
          zip: row[5].trim(),
          plusOnes: row[6] ? parseInt(row[6].trim(), 10) || 0 : 0,
          status: 'sent',
          response: '-',
          message: '',
          dietary: ''
        });
        importedCount++;
      }
    }

    if (importedCount > 0) {
      saveLocalStorage();
      renderGuestTable();
      alert(`Successfully imported ${importedCount} guests from CSV!`);
      confetti({ particleCount: 50, spread: 60 });
    } else {
      alert("No valid rows found in CSV. Please ensure you use our template structure.");
    }
  };
  reader.readAsText(file);
}

function renderGuestTable(filter = '') {
  const tbody = document.getElementById('guest-table-body');
  if (!tbody) return;

  const filteredGuests = STATE.guests.filter(g => 
    g.name.toLowerCase().includes(filter.toLowerCase()) ||
    g.email.toLowerCase().includes(filter.toLowerCase()) ||
    g.address.toLowerCase().includes(filter.toLowerCase())
  );

  if (filteredGuests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-table-msg">${filter ? 'No matching guests found.' : 'No guests added yet. Import or add individual guests.'}</td></tr>`;
    return;
  }

  tbody.innerHTML = '';
  filteredGuests.forEach(g => {
    const tr = document.createElement('tr');
    
    // Format Status Badge
    let statusClass = 'status-sent';
    let statusLabel = 'Invitation Sent';
    if (g.response === 'accepted') {
      statusClass = 'status-accepted';
      statusLabel = 'Accepted';
    } else if (g.response === 'declined') {
      statusClass = 'status-declined';
      statusLabel = 'Declined';
    }

    tr.innerHTML = `
      <td><strong>${g.name}</strong></td>
      <td>${g.email}</td>
      <td>${g.address}, ${g.city}, ${g.state} ${g.zip}</td>
      <td class="text-center">${g.plusOnes}</td>
      <td><span class="badge-status ${statusClass}">${statusLabel}</span></td>
      <td>
        <div class="response-note">
          <span class="dietary-tag">${g.dietary ? '🥗 ' + g.dietary : ''}</span>
          <span class="guest-msg-text" title="${g.message}">${g.message ? '"' + truncateString(g.message, 25) + '"' : '-'}</span>
        </div>
      </td>
      <td>
        <button class="guest-action-btn delete-btn" data-id="${g.id}" title="Remove Guest">
          <i data-lucide="trash"></i>
        </button>
      </td>
    `;

    tr.querySelector('.delete-btn').addEventListener('click', () => {
      STATE.guests = STATE.guests.filter(item => item.id !== g.id);
      saveLocalStorage();
      renderGuestTable(filter);
    });

    tbody.appendChild(tr);
  });

  lucide.createIcons();
}

/* ==========================================================================
   ORDER & CHECKOUT FLOW
   ========================================================================== */
function initCheckoutFlow() {
  const paperSelect = document.getElementById('paper-select');
  const envelopeSelect = document.getElementById('envelope-style');
  const addressingSelect = document.getElementById('recipient-option');
  const checkoutForm = document.getElementById('checkout-form');

  const updateCalculations = () => {
    STATE.order.paper = paperSelect.value;
    STATE.order.envelope = envelopeSelect.value;
    STATE.order.addressing = addressingSelect.value;
    
    syncCheckoutDetails();
  };

  [paperSelect, envelopeSelect, addressingSelect].forEach(sel => {
    sel.addEventListener('change', updateCalculations);
  });

  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Simulating checkout success
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });

    // Update status to ordered
    document.getElementById('project-status-text').textContent = 'Order Placed (Shipped to Printer)';
    const statusDot = document.querySelector('.project-badge .badge-dot');
    statusDot.className = 'badge-dot dot-green';

    // Update checklist item to done
    const checkCheckout = document.getElementById('check-checkout');
    checkCheckout.classList.add('done');
    checkCheckout.querySelector('i').setAttribute('data-lucide', 'check');
    
    alert('Congratulations! Your wedding invitation order has been successfully placed. Standard shipping labels, calligraphy designs, and QR link setups are sent directly to the printer. Check your mailbox soon!');
    
    window.location.hash = '#dashboard';
    saveLocalStorage();
    lucide.createIcons();
  });
}

function syncCheckoutDetails() {
  const paperSelect = document.getElementById('paper-select');
  const envelopeSelect = document.getElementById('envelope-style');
  const addressingSelect = document.getElementById('recipient-option');

  const count = STATE.guests.length;
  STATE.order.quantity = count;

  // Pricing values
  const paperPrice = parseFloat(paperSelect.options[paperSelect.selectedIndex].getAttribute('data-price')) || 2.20;
  
  let liningPrice = 0;
  if (STATE.order.envelope === 'gold-glitter') liningPrice = 0.30;
  if (STATE.order.envelope === 'floral-print') liningPrice = 0.40;

  let addressPrice = 0;
  if (STATE.order.addressing === 'ship-guest') addressPrice = 0.80;

  // Calculations
  const baseTotal = count * paperPrice;
  const liningTotal = count * liningPrice;
  const addressTotal = count * addressPrice;
  
  const subtotal = baseTotal + liningTotal + addressTotal;
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  // Update Invoices DOM
  document.getElementById('invoice-base-type').textContent = paperSelect.options[paperSelect.selectedIndex].text.split('(')[0];
  document.getElementById('invoice-unit-details').textContent = `${count} cards @ $${paperPrice.toFixed(2)} each`;
  document.getElementById('invoice-base-total').textContent = `$${baseTotal.toFixed(2)}`;

  document.getElementById('invoice-lining-type').textContent = envelopeSelect.options[envelopeSelect.selectedIndex].text.split('(')[0];
  document.getElementById('invoice-lining-unit').textContent = `${count} cards @ $${liningPrice.toFixed(2)} each`;
  document.getElementById('invoice-lining-total').textContent = `$${liningTotal.toFixed(2)}`;

  document.getElementById('invoice-address-type').textContent = addressingSelect.options[addressingSelect.selectedIndex].text.split(':')[0];
  document.getElementById('invoice-address-unit').textContent = `${count} envelopes @ $${addressPrice.toFixed(2)} each`;
  document.getElementById('invoice-address-total').textContent = `$${addressTotal.toFixed(2)}`;

  document.getElementById('invoice-tax-total').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('invoice-grand-total-val').textContent = `$${total.toFixed(2)}`;
}

/* ==========================================================================
   LIVE GUEST PORTAL SIMULATION
   ========================================================================== */
function initGuestPortalSimulator() {
  const rsvpForm = document.getElementById('portal-rsvp-form');
  const successBox = document.getElementById('portal-rsvp-success');
  const rsvpCardArea = document.getElementById('portal-rsvp-card-area');
  const resetBtn = document.getElementById('rsvp-reset-btn');

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const guestSelect = document.getElementById('portal-guest-select');
    const guestId = guestSelect.value;
    
    if (!guestId) {
      alert('Please select a guest from the dropdown to simulate their RSVP response.');
      return;
    }

    const attendingVal = document.querySelector('input[name="rsvp-attending"]:checked').value;
    const plusOnesVal = parseInt(document.getElementById('portal-plus-ones').value, 10) || 0;
    const dietaryVal = document.getElementById('portal-dietary').value;
    const messageVal = document.getElementById('portal-message').value;

    // Find and update guest in state
    const guestIdx = STATE.guests.findIndex(g => g.id === guestId);
    if (guestIdx !== -1) {
      STATE.guests[guestIdx].response = attendingVal;
      STATE.guests[guestIdx].plusOnes = attendingVal === 'accepted' ? plusOnesVal : 0;
      STATE.guests[guestIdx].dietary = attendingVal === 'accepted' ? dietaryVal : '';
      STATE.guests[guestIdx].message = messageVal;
      
      saveLocalStorage();
      renderGuestTable();

      // Trigger Confetti if accepted!
      if (attendingVal === 'accepted') {
        confetti({
          particleCount: 80,
          spread: 50,
          origin: { y: 0.8 }
        });
      }

      // Show success screen inside portal
      rsvpForm.classList.add('hide');
      successBox.classList.remove('hide');
    }
  });

  resetBtn.addEventListener('click', () => {
    rsvpForm.classList.remove('hide');
    successBox.classList.add('hide');
    rsvpForm.reset();
  });
}

function syncGuestPortalSelectors() {
  const guestSelect = document.getElementById('portal-guest-select');
  if (!guestSelect) return;

  // Clear previous options (except first empty label option)
  guestSelect.innerHTML = '<option value="">-- Choose guest from your guest list --</option>';
  
  STATE.guests.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g.id;
    opt.textContent = `${g.name} (${g.email})`;
    guestSelect.appendChild(opt);
  });
}

/* ==========================================================================
   GLOBAL STATE SYNCRONIZATION
   ========================================================================== */
function syncUIWithState() {
  // Sync Design Template styling check
  syncCardPreview();
  
  // Update Checklist marks
  updateDashboardWidgets();
}

function updateDashboardWidgets() {
  // Checklist Elements
  const checkInvite = document.getElementById('check-invite');
  const checkMedia = document.getElementById('check-media');
  const checkGuests = document.getElementById('check-guests');
  const checkCheckout = document.getElementById('check-checkout');

  // Verify invitation details
  const hasDetails = STATE.couple.partner1 && STATE.couple.partner2 && STATE.couple.venue;
  setCheckItemState(checkInvite, hasDetails);

  // Verify media count
  const mediaCount = STATE.media.length;
  setCheckItemState(checkMedia, mediaCount >= 3);
  document.getElementById('stat-media-count').textContent = `${mediaCount} Media Item${mediaCount === 1 ? '' : 's'}`;
  
  const videoStatusText = document.getElementById('stat-video-status');
  if (mediaCount === 0) {
    videoStatusText.textContent = 'Video Draft Empty';
  } else if (mediaCount < 3) {
    videoStatusText.textContent = 'Needs at least 3 photos';
  } else {
    videoStatusText.textContent = 'Slideshow Generated!';
  }

  // Verify guest count
  const guestCount = STATE.guests.length;
  setCheckItemState(checkGuests, guestCount > 0);
  document.getElementById('stat-guest-count').textContent = `${guestCount} Guest${guestCount === 1 ? '' : 's'}`;

  // RSVP Stats
  const rsvpsCount = STATE.guests.filter(g => g.response === 'accepted').length;
  document.getElementById('stat-rsvps').textContent = `${rsvpsCount} RSVP${rsvpsCount === 1 ? '' : 's'} Confirmed`;

  // Active design title
  const activeTemplateName = STATE.design.template.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
  document.getElementById('stat-design-name').textContent = `${activeTemplateName} Style`;

  // Envelope linigs checkout totals
  syncCheckoutDetails();
}

function setCheckItemState(element, isDone) {
  if (!element) return;
  if (isDone) {
    element.classList.add('done');
    element.querySelector('i').setAttribute('data-lucide', 'check');
  } else {
    element.classList.remove('done');
    element.querySelector('i').setAttribute('data-lucide', 'circle');
  }
  lucide.createIcons();
}

/* ==========================================================================
   UTILITY HELPER FUNCTIONS
   ========================================================================== */
function formatDateString(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function formatDateStringShort(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function formatVideoTime(seconds) {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function truncateString(str, num) {
  if (str.length <= num) return str;
  return str.slice(0, num) + '...';
}
