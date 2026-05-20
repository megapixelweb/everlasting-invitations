import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { PreviewModal } from './components/PreviewModal';
import { DashboardView } from './views/DashboardView';
import { InvitationCanvasView } from './views/InvitationCanvasView';
import { MediaStudioView } from './views/MediaStudioView';
import { GuestHubView } from './views/GuestHubView';
import { CheckoutView } from './views/CheckoutView';
import { LiveGuestPortalView } from './views/LiveGuestPortalView';
import { LandingPageView } from './views/LandingPageView';
import { OnboardingView } from './views/OnboardingView';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient, isDbConfigured } from './utils/supabaseClient';
import {
  getInvitationId,
  fetchProjectData,
  saveCoupleAndDesign,
  saveVideoSettings,
  saveMediaItems,
  syncGuestsWithDb,
  saveOrder
} from './utils/dbSync';
import type { CoupleDetails, DesignSettings, MediaItem, VideoSettings, Guest, OrderSettings } from './types';

const INITIAL_COUPLE: CoupleDetails = {
  partner1: 'Sarah Jenkins',
  partner2: 'James Miller',
  date: '2026-10-24',
  time: '4:00 PM',
  venue: 'The Grand Conservatory',
  location: 'Portland, Oregon',
  headline: 'Together with their families, invite you to celebrate their wedding',
  backReception: 'Reception to follow immediately after ceremony',
  backAccommodations: 'Accommodations: Hotel Monaco, blocks booked under "Jenkins-Miller"',
  backRegistry: 'Registry: Target & Crate & Barrel',
  backRsvpDeadline: 'Kindly RSVP by September 1, 2026',
  backRsvpUrl: 'www.everlasting.love/sarah-and-james',
  schedule: [
    { id: '1', time: '4:00 PM', event: 'Wedding Ceremony' },
    { id: '2', time: '5:00 PM', event: 'Cocktails & Mingling' },
    { id: '3', time: '6:30 PM', event: 'Grand Dinner & Speeches' },
    { id: '4', time: '8:30 PM', event: 'Dancing & Sparkler Send-off' },
  ],
};

const INITIAL_DESIGN: DesignSettings = {
  template: 'royal-gold',
  showQR: true,
  qrPosition: 'bottom-center',
  fontPackage: 'classic-serif',
};

const INITIAL_VIDEO_SETTINGS: VideoSettings = {
  introText: 'Our Journey Together Begins',
  outroText: 'Save the Date',
  musicTrack: 'romantic-piano',
  transitionRandomness: 0,
};

const INITIAL_ORDER: OrderSettings = {
  paper: 'pearl-matte',
  envelope: 'plain',
  addressing: 'ship-guest',
  quantity: 0,
};

function App() {
  // Database Configuration & Loading State
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialHydrated, setIsInitialHydrated] = useState(false);

  // LocalStorage state hooks
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [currentView, setCurrentView] = useState<string>(() => {
    if (window.location.hash === '#guest-portal') {
      return 'guest-portal';
    }
    if (window.location.hash === '#portal') {
      return 'portal';
    }
    return 'dashboard';
  });

  const [couple, setCouple] = useState<CoupleDetails>(INITIAL_COUPLE);
  const [design, setDesign] = useState<DesignSettings>(INITIAL_DESIGN);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [videoSettings, setVideoSettings] = useState<VideoSettings>(INITIAL_VIDEO_SETTINGS);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [order, setOrder] = useState<OrderSettings>(INITIAL_ORDER);

  const [projectStatus, setProjectStatus] = useState<'draft' | 'ordered'>(() => {
    return (localStorage.getItem('projectStatus') as 'draft' | 'ordered') || 'draft';
  });

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthBypassed, setIsAuthBypassed] = useState(false);
  const [isAuthInitializing, setIsAuthInitializing] = useState(true);
  const [isOnboarding, setIsOnboarding] = useState(false);

  // Supabase Auth Listener
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setIsAuthInitializing(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsAuthInitializing(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch / Hydrate data on app startup
  useEffect(() => {
    if (isAuthInitializing) return; // Wait until auth state is known
    // If DB is configured, require either session or bypass
    if (isDbConfigured() && !session && !isAuthBypassed) return;

    const hydrateData = async () => {
      if (isDbConfigured()) {
        setIsLoading(true);
        try {
          const invId = await getInvitationId();
          if (!invId) {
            setCouple(INITIAL_COUPLE);
            setDesign(INITIAL_DESIGN);
            setVideoSettings(INITIAL_VIDEO_SETTINGS);
            setMedia([]);
            setGuests([]);
            setOrder(INITIAL_ORDER);
            setProjectStatus('draft');
            setIsOnboarding(true);
          } else {
            setInvitationId(invId);
            const dbData = await fetchProjectData(invId);
            setCouple(dbData.couple);
            setDesign(dbData.design);
            setVideoSettings(dbData.videoSettings);
            setMedia(dbData.media);
            setGuests(dbData.guests);
            setOrder(dbData.order);
          }
        } catch (err) {
          console.error('Failed to load database project data:', err);
        } finally {
          setIsLoading(false);
          setIsInitialHydrated(true);
        }
      } else {
        // Fallback: Read initial values from localStorage if DB not connected
        const savedCouple = localStorage.getItem('couple');
        if (savedCouple) setCouple(JSON.parse(savedCouple));
        const savedDesign = localStorage.getItem('design');
        if (savedDesign) setDesign(JSON.parse(savedDesign));
        const savedMedia = localStorage.getItem('media');
        if (savedMedia) setMedia(JSON.parse(savedMedia));
        const savedVideo = localStorage.getItem('videoSettings');
        if (savedVideo) setVideoSettings(JSON.parse(savedVideo));
        const savedGuests = localStorage.getItem('guests');
        if (savedGuests) setGuests(JSON.parse(savedGuests));
        const savedOrder = localStorage.getItem('order');
        if (savedOrder) setOrder(JSON.parse(savedOrder));

        setIsInitialHydrated(true);
      }
    };

    hydrateData();
  }, [isAuthInitializing, session, isAuthBypassed]);

  // Sync to localStorage & Supabase
  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.body.className = theme === 'dark' ? 'theme-dark' : 'theme-light';
  }, [theme]);

  useEffect(() => {
    if (!isInitialHydrated) return;
    try {
      localStorage.setItem('couple', JSON.stringify(couple));
    } catch (e) {
      console.warn('Failed to save couple to localStorage', e);
    }
    if (invitationId) {
      saveCoupleAndDesign(invitationId, couple, design);
    }
  }, [couple, invitationId, isInitialHydrated]);

  useEffect(() => {
    if (!isInitialHydrated) return;
    try {
      localStorage.setItem('design', JSON.stringify(design));
    } catch (e) {
      console.warn('Failed to save design to localStorage', e);
    }
    if (invitationId) {
      saveCoupleAndDesign(invitationId, couple, design);
    }
  }, [design, invitationId, isInitialHydrated]);

  useEffect(() => {
    if (!isInitialHydrated) return;
    try {
      localStorage.setItem('media', JSON.stringify(media));
    } catch (e) {
      console.warn('Failed to save media to localStorage', e);
      // Only warn if they aren't using the database backend
      if (!invitationId) {
        alert('Local Storage limit reached. Some media items could not be saved to your browser cache, but are loaded in this session. Try uploading smaller photos.');
      }
    }
    if (invitationId) {
      saveMediaItems(invitationId, media);
    }
  }, [media, invitationId, isInitialHydrated]);

  useEffect(() => {
    if (!isInitialHydrated) return;
    try {
      localStorage.setItem('videoSettings', JSON.stringify(videoSettings));
    } catch (e) {
      console.warn('Failed to save videoSettings to localStorage', e);
    }
    if (invitationId) {
      saveVideoSettings(invitationId, videoSettings);
    }
  }, [videoSettings, invitationId, isInitialHydrated]);

  useEffect(() => {
    if (!isInitialHydrated) return;
    try {
      localStorage.setItem('guests', JSON.stringify(guests));
    } catch (e) {
      console.warn('Failed to save guests to localStorage', e);
    }
    if (invitationId) {
      syncGuestsWithDb(invitationId, guests);
    }
  }, [guests, invitationId, isInitialHydrated]);

  useEffect(() => {
    if (!isInitialHydrated) return;
    try {
      localStorage.setItem('order', JSON.stringify(order));
    } catch (e) {
      console.warn('Failed to save order to localStorage', e);
    }
    if (invitationId) {
      saveOrder(invitationId, order);
    }
  }, [order, invitationId, isInitialHydrated]);

  useEffect(() => {
    if (!isInitialHydrated) return;
    try {
      localStorage.setItem('projectStatus', projectStatus);
    } catch (e) {
      console.warn('Failed to save projectStatus to localStorage', e);
    }
  }, [projectStatus, isInitialHydrated]);

  // Handle portal hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const view = window.location.hash.replace('#', '');
      if (view === 'guest-portal') {
        setCurrentView('guest-portal');
      } else if (view === 'portal') {
        setCurrentView('portal');
      } else if (view === 'dashboard' || view === 'invitation' || view === 'media' || view === 'guests' || view === 'checkout') {
        setCurrentView(view);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleViewChange = (view: string) => {
    setCurrentView(view);
    window.location.hash = `#${view}`;
  };

  const handleThemeToggle = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleOrderSubmit = () => {
    setProjectStatus('ordered');
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
    });
    alert('Thank you! Your wedding print order has been placed. We are compiling your cards!');
    handleViewChange('dashboard');
  };

  const qrLink = window.location.origin + window.location.pathname + '#portal';

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView
            couple={couple}
            design={design}
            media={media}
            guests={guests}
            projectStatus={projectStatus}
            onNavigate={handleViewChange}
          />
        );
      case 'invitation':
        return (
          <InvitationCanvasView
            couple={couple}
            onCoupleChange={setCouple}
            design={design}
            onDesignChange={setDesign}
            qrLink={qrLink}
          />
        );
      case 'media':
        return (
          <MediaStudioView
            media={media}
            onMediaChange={setMedia}
            videoSettings={videoSettings}
            onVideoSettingsChange={setVideoSettings}
            couple={couple}
            design={design}
          />
        );
      case 'guests':
        return (
          <GuestHubView
            guests={guests}
            onGuestsChange={setGuests}
            couple={couple}
          />
        );
      case 'checkout':
        return (
          <CheckoutView
            guests={guests}
            order={order}
            onOrderChange={setOrder}
            onOrderSubmit={handleOrderSubmit}
          />
        );
      case 'guest-portal':
        return (
          <LiveGuestPortalView
            guests={guests}
            onGuestsChange={setGuests}
            media={media}
            videoSettings={videoSettings}
            couple={couple}
            design={design}
            isStandalone={true}
          />
        );
      case 'portal':
        return (
          <LiveGuestPortalView
            guests={guests}
            onGuestsChange={setGuests}
            media={media}
            videoSettings={videoSettings}
            couple={couple}
            onCoupleChange={setCouple}
            design={design}
            isStandalone={false}
          />
        );
      default:
        return (
          <DashboardView
            couple={couple}
            design={design}
            media={media}
            guests={guests}
            projectStatus={projectStatus}
            onNavigate={handleViewChange}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100vw',
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-main)',
        gap: '16px',
        fontFamily: 'var(--font-sans)'
      }}>
        <div className="animate-spin" style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          border: '3px solid var(--border-color)',
          borderTopColor: 'var(--color-gold)'
        }} />
        <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}>Connecting to Database...</span>
      </div>
    );
  }

  if (currentView === 'guest-portal') {
    return renderView();
  }

  // Auth Guard
  if (isDbConfigured() && !session && !isAuthBypassed) {
    return (
      <LandingPageView 
        onLoginBypass={() => setIsAuthBypassed(true)} 
      />
    );
  }  // Onboarding Guard
  if (isOnboarding) {
    return (
      <OnboardingView 
        onComplete={(invId, initCouple) => {
          setInvitationId(invId);
          setCouple(prev => ({ ...prev, ...initCouple }));
          setIsOnboarding(false);
        }} 
      />
    );
  }

  return (
    <div className="app-container">
      <Sidebar
        currentView={currentView}
        onViewChange={handleViewChange}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        couple={couple}
      />
      <main className="main-content">
        <Topbar
          currentView={currentView}
          projectStatus={projectStatus}
          onPreviewClick={() => setIsPreviewOpen(true)}
        />
        <div className="view-viewport">{renderView()}</div>
      </main>
      
      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        couple={couple}
        design={design}
        qrLink={qrLink}
      />
    </div>
  );
}

export default App;
