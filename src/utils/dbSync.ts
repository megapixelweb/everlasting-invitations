import { getSupabaseClient, isDbConfigured } from './supabaseClient';
import type { CoupleDetails, DesignSettings, MediaItem, VideoSettings, Guest, OrderSettings } from '../types';

let dbHasScheduleColumn = false;
let dbHasRsvpFieldsColumn = false;
let dbHasCustomAnswersColumn = false;

/**
 * Fetches the first invitation, returns null if it doesn't exist.
 */
export const getInvitationId = async (): Promise<string | null> => {
  if (!isDbConfigured()) return null;
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;

    if (!userId) return null;

    const { data, error } = await supabase
      .from('invitations')
      .select('id')
      .eq('user_id', userId)
      .limit(1);

    if (error) {
      console.error('Error fetching invitation ID:', error);
      return null;
    }

    if (data && data.length > 0) {
      return data[0].id;
    }

    return null;
  } catch (err) {
    console.error('Exception in getInvitationId:', err);
    return null;
  }
};

/**
 * Creates a new invitation project for the logged-in user.
 */
export const createInvitation = async (partner1: string, partner2: string, date: string): Promise<string | null> => {
  if (!isDbConfigured()) return null;
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;

    const insertPayload = {
      user_id: userId,
      couple_partner1: partner1,
      couple_partner2: partner2,
      event_date: date,
    };

    const { data: insertData, error: insertError } = await supabase
      .from('invitations')
      .insert([insertPayload])
      .select('id')
      .single();

    if (insertError) {
      console.error('Error creating new invitation:', insertError);
      return null;
    }

    return insertData.id;
  } catch (err) {
    console.error('Exception in createInvitation:', err);
    return null;
  }
};

/**
 * Fetches all project tables linked to invitationId.
 */
export const fetchProjectData = async (invitationId: string) => {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Database not configured');

  const { data: invData, error: invError } = await supabase
    .from('invitations')
    .select('*')
    .eq('id', invitationId)
    .single();

  if (invError) throw invError;

  if (invData && 'schedule' in invData) {
    dbHasScheduleColumn = true;
  }
  if (invData && 'rsvp_fields' in invData) {
    dbHasRsvpFieldsColumn = true;
  }

  const rsvpFieldsData = invData.rsvp_fields
    ? (typeof invData.rsvp_fields === 'string' ? JSON.parse(invData.rsvp_fields) : invData.rsvp_fields)
    : undefined;

  const couple: CoupleDetails = {
    partner1: invData.couple_partner1,
    partner2: invData.couple_partner2,
    date: invData.event_date,
    time: invData.event_time,
    venue: invData.venue,
    location: invData.location,
    headline: invData.headline,
    backReception: invData.back_reception,
    backAccommodations: invData.back_accommodations,
    backRegistry: invData.back_registry,
    backRsvpDeadline: invData.back_rsvp_deadline,
    backRsvpUrl: invData.back_rsvp_url,
    schedule: invData.schedule
      ? (typeof invData.schedule === 'string' ? JSON.parse(invData.schedule) : invData.schedule)
      : undefined,
    showDietary: rsvpFieldsData?.showDietary !== false,
    showMessage: rsvpFieldsData?.showMessage !== false,
    customRsvpFields: rsvpFieldsData?.customRsvpFields || [],
  };

  const design: DesignSettings = {
    template: invData.template as any,
    showQR: invData.show_qr,
    qrPosition: invData.qr_position as any,
    fontPackage: (invData.font_package || 'classic-serif') as any,
  };

  // Fetch video settings
  const { data: videoData } = await supabase
    .from('video_settings')
    .select('*')
    .eq('invitation_id', invitationId)
    .maybeSingle();

  let videoSettings: VideoSettings = {
    introText: 'Our Love Story Begins...',
    outroText: 'Join Us On Our Big Day',
    musicTrack: 'romantic-piano',
    transitionRandomness: 0,
  };

  if (videoData) {
    videoSettings = {
      introText: videoData.intro_text,
      outroText: videoData.outro_text,
      musicTrack: videoData.music_track as any,
      transitionRandomness: videoData.transition_randomness || 0,
    };
  }

  // Fetch media items
  const { data: mediaData, error: mediaError } = await supabase
    .from('media_items')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('display_order', { ascending: true });

  if (mediaError) throw mediaError;

  const media: MediaItem[] = (mediaData || []).map((item) => ({
    id: item.id,
    type: item.type as 'image' | 'video',
    url: item.url,
    name: item.name,
  }));

  // Fetch guests
  const { data: guestData, error: guestError } = await supabase
    .from('guests')
    .select('*')
    .eq('invitation_id', invitationId);

  if (guestError) throw guestError;

  if (guestData && guestData.length > 0 && 'custom_answers' in guestData[0]) {
    dbHasCustomAnswersColumn = true;
  }

  const guests: Guest[] = (guestData || []).map((item) => ({
    id: item.id,
    name: item.name,
    email: item.email || '',
    address: item.address || '',
    city: item.city || '',
    state: item.state || '',
    zip: item.zip || '',
    plusOnes: item.plus_ones,
    status: item.status as any,
    response: item.response as any,
    message: item.message || '',
    dietary: item.dietary || '',
    customAnswers: item.custom_answers 
      ? (typeof item.custom_answers === 'string' ? JSON.parse(item.custom_answers) : item.custom_answers)
      : undefined,
  }));

  // Fetch orders
  const { data: orderData } = await supabase
    .from('orders')
    .select('*')
    .eq('invitation_id', invitationId)
    .maybeSingle();

  let order: OrderSettings = {
    paper: 'pearl-matte',
    envelope: 'plain',
    addressing: 'ship-guest',
    quantity: 0,
  };

  if (orderData) {
    order = {
      paper: orderData.paper as any,
      envelope: orderData.envelope as any,
      addressing: orderData.addressing as any,
      quantity: orderData.quantity,
    };
  }

  return {
    couple,
    design,
    videoSettings,
    media,
    guests,
    order,
  };
};

/**
 * Saves couple and design settings.
 */
export const saveCoupleAndDesign = async (
  invitationId: string,
  couple: CoupleDetails,
  design: DesignSettings
) => {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const updatePayload: any = {
    couple_partner1: couple.partner1,
    couple_partner2: couple.partner2,
    event_date: couple.date,
    event_time: couple.time,
    venue: couple.venue,
    location: couple.location,
    headline: couple.headline,
    back_reception: couple.backReception,
    back_accommodations: couple.backAccommodations,
    back_registry: couple.backRegistry,
    back_rsvp_deadline: couple.backRsvpDeadline,
    back_rsvp_url: couple.backRsvpUrl,
    template: design.template,
    show_qr: design.showQR,
    qr_position: design.qrPosition,
    font_package: design.fontPackage || 'classic-serif',
    updated_at: new Date().toISOString(),
  };

  if (dbHasScheduleColumn) {
    updatePayload.schedule = couple.schedule;
  }
  if (dbHasRsvpFieldsColumn) {
    updatePayload.rsvp_fields = {
      showDietary: couple.showDietary,
      showMessage: couple.showMessage,
      customRsvpFields: couple.customRsvpFields,
    };
  }

  const { error } = await supabase
    .from('invitations')
    .update(updatePayload)
    .eq('id', invitationId);

  if (error) console.error('Error saving invitation settings:', error);
};

/**
 * Saves video/slideshow settings.
 */
export const saveVideoSettings = async (invitationId: string, settings: VideoSettings) => {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase
    .from('video_settings')
    .upsert({
      invitation_id: invitationId,
      intro_text: settings.introText,
      outro_text: settings.outroText,
      music_track: settings.musicTrack,
      transition_randomness: settings.transitionRandomness || 0,
    });

  if (error) console.error('Error saving video settings:', error);
};

/**
 * Re-synchronizes media items in order.
 */
export const saveMediaItems = async (invitationId: string, media: MediaItem[]) => {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  // Clear existing items for the project
  const { error: deleteError } = await supabase
    .from('media_items')
    .delete()
    .eq('invitation_id', invitationId);

  if (deleteError) {
    console.error('Error clearing media items:', deleteError);
    return;
  }

  if (media.length === 0) return;

  const insertRows = media.map((item, idx) => ({
    id: item.id,
    invitation_id: invitationId,
    type: item.type,
    url: item.url,
    name: item.name,
    display_order: idx,
  }));

  const { error: insertError } = await supabase
    .from('media_items')
    .insert(insertRows);

  if (insertError) console.error('Error inserting media items:', insertError);
};

/**
 * Synchronizes the react state guest list with the database.
 * Detects deleted guests (deletes them from DB) and upserts current guests.
 */
export const syncGuestsWithDb = async (invitationId: string, guestsList: Guest[]) => {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    // 1. Fetch current IDs in database
    const { data: dbGuests, error: fetchError } = await supabase
      .from('guests')
      .select('id')
      .eq('invitation_id', invitationId);

    if (fetchError) {
      console.error('Error fetching DB guest IDs for sync:', fetchError);
      return;
    }

    const dbGuestIds = (dbGuests || []).map((g) => g.id);
    const reactGuestIds = guestsList.map((g) => g.id);

    // 2. Delete guests that are in DB but missing in React state
    const idsToDelete = dbGuestIds.filter((id) => !reactGuestIds.includes(id));
    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('guests')
        .delete()
        .in('id', idsToDelete);
      if (deleteError) {
        console.error('Error deleting orphaned guests:', deleteError);
      }
    }

    // 3. Upsert current React guests
    if (guestsList.length === 0) return;

    const upsertRows = guestsList.map((guest) => {
      // Check if ID is a temp client-side ID (usually has '-' or prefix)
      // Supabase UUID requires standard uuid format. If it doesn't match uuid structure,
      // or if it's a simple number string like '1', we omit it to let pg generate a real UUID
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(guest.id);
      const row: any = {
        id: isUUID ? guest.id : undefined,
        invitation_id: invitationId,
        name: guest.name,
        email: guest.email,
        address: guest.address,
        city: guest.city,
        state: guest.state,
        zip: guest.zip,
        plus_ones: guest.plusOnes,
        status: guest.status,
        response: guest.response,
        message: guest.message,
        dietary: guest.dietary,
        updated_at: new Date().toISOString(),
      };
      if (dbHasCustomAnswersColumn && guest.customAnswers) {
        row.custom_answers = guest.customAnswers;
      }
      return row;
    });

    const { error: upsertError } = await supabase
      .from('guests')
      .upsert(upsertRows);

    if (upsertError) {
      console.error('Error upserting guests list:', upsertError);
    }
  } catch (err) {
    console.error('Exception in syncGuestsWithDb:', err);
  }
};

/**
 * Saves order settings.
 */
export const saveOrder = async (invitationId: string, order: OrderSettings) => {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase
    .from('orders')
    .upsert({
      invitation_id: invitationId,
      paper: order.paper,
      envelope: order.envelope,
      addressing: order.addressing,
      quantity: order.quantity,
    });

  if (error) console.error('Error saving order details:', error);
};

/**
 * Uploads a compressed binary image to Supabase Storage bucket ('media').
 * Returns the public access URL of the file.
 */
export const uploadMediaFile = async (file: Blob | File, fileName: string): Promise<string> => {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Database not configured');

  // Sanitize file path
  const sanitizedName = fileName.replace(/[^a-zA-Z0-9.]/g, '_');
  const path = `${Date.now()}_${sanitizedName}`;

  const { error } = await supabase.storage
    .from('media')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (error) throw error;

  const { data: publicUrlData } = supabase.storage
    .from('media')
    .getPublicUrl(path);

  return publicUrlData.publicUrl;
};
