export interface ScheduleItem {
  id: string;
  time: string;
  event: string;
}

export interface CustomRSVPField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select';
  required: boolean;
  options?: string[];
}

export interface CoupleDetails {
  partner1: string;
  partner2: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  headline: string;
  // Card back details
  backReception?: string;
  backAccommodations?: string;
  backRegistry?: string;
  backRsvpDeadline?: string;
  backRsvpUrl?: string;
  schedule?: ScheduleItem[];
  // RSVP Form Customization Settings
  showDietary?: boolean;
  showMessage?: boolean;
  customRsvpFields?: CustomRSVPField[];
}

export interface DesignSettings {
  template: 'royal-gold' | 'sage-meadow' | 'midnight-star' | 'rustic-lace' | 'cherry-blossom' | 'emerald-luxe' | 'classic-navy' | 'lavender-fields';
  showQR: boolean;
  qrPosition: 'bottom-center' | 'back-center';
  fontPackage?: 'classic-serif' | 'modern-minimalist' | 'luxury-gold' | 'romantic-script';
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string; // Base64 data URL or external URL
  name: string;
}

export interface VideoSettings {
  introText: string;
  outroText: string;
  musicTrack: 
    | 'romantic-piano' 
    | 'acoustic-guitar' 
    | 'cinematic-strings' 
    | 'upbeat-indie'
    | 'piano-mp3'
    | 'guitar-mp3'
    | 'strings-mp3'
    | 'indie-mp3';
  transitionRandomness?: number; // 0 (pure fade) to 1 (highly random transition styles)
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  plusOnes: number;
  status: 'sent' | 'accepted' | 'declined';
  response: 'accepted' | 'declined' | '-';
  message: string;
  dietary: string;
  customAnswers?: Record<string, string>;
}

export interface OrderSettings {
  paper: 'pearl-matte' | 'linen-texture' | 'velvet-cotton' | 'gold-foil';
  envelope: 'plain' | 'gold-glitter' | 'floral-print';
  addressing: 'ship-guest' | 'ship-couple';
  quantity: number;
}

export interface AppState {
  theme: 'light' | 'dark';
  currentView: 'dashboard' | 'invitation' | 'media' | 'guests' | 'checkout' | 'portal';
  couple: CoupleDetails;
  design: DesignSettings;
  media: MediaItem[];
  videoSettings: VideoSettings;
  guests: Guest[];
  order: OrderSettings;
}
