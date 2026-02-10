import { CONFIG } from '../config';
const API_URL = CONFIG.API_URL;

export const DataService = {
  // Auth & Session
  async login(email: string) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  async register(profileData: any) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Registration failed');
    }
    return res.json();
  },

  async signOut() {
    // Local session managed in App.tsx by setting user state to null
  },

  async getUserRating(userId: string) {
    const res = await fetch(`${API_URL}/users/${userId}/rating`);
    if (!res.ok) return 5.0; // Default
    const data = await res.json();
    return data.rating;
  },

  // Profiles
  async getProfile(userId: string) {
    const res = await fetch(`${API_URL}/users/${userId}`);
    return res.json();
  },

  async updateProfile(userId: string, profile: any) {
    // Register endpoint handles upsert
    return this.register({ ...profile, id: userId });
  },

  // Listings
  async getListings(filters?: { category?: string, q?: string, minPrice?: number, maxPrice?: number }) {
    let url = `${API_URL}/listings`;
    if (filters) {
      const params = new URLSearchParams(filters as any);
      url += `?${params.toString()}`;
    }
    const res = await fetch(url);
    return res.json();
  },

  async createListing(userId: string, item: any) {
    const res = await fetch(`${API_URL}/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seller_id: userId, ...item })
    });
    return res.json();
  },

  async buyItem(listingId: string, buyerId: string, withRunner: boolean, roomNumber?: string) {
    const res = await fetch(`${API_URL}/listings/${listingId}/buy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        buyer_id: buyerId, 
        delivery_type: withRunner ? 'Runner' : 'Self-Pickup',
        room_number: roomNumber
      })
    });
    return res.json();
  },

  // Orders & Gigs
  async getAvailableGigs() {
    const res = await fetch(`${API_URL}/gigs`);
    return res.json();
  },

  async acceptGig(listingId: string, runnerId: string) {
    const res = await fetch(`${API_URL}/listings/${listingId}/accept-gig`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runner_id: runnerId })
    });
    return res.json();
  },

  async verifyPickup(listingId: string, otp: string) {
    const res = await fetch(`${API_URL}/listings/${listingId}/verify-pickup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ otp })
    });
    if (!res.ok) throw new Error('Invalid OTP');
    return res.json();
  },

  async verifyDelivery(listingId: string, otp: string) {
    const res = await fetch(`${API_URL}/listings/${listingId}/verify-delivery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ otp })
    });
    if (!res.ok) throw new Error('Invalid OTP');
    return res.json();
  },

  async deleteListing(listingId: string) {
    const res = await fetch(`${API_URL}/listings/${listingId}`, { method: 'DELETE' });
    return res.json();
  },

  async getMyListings(userId: string) {
    const res = await fetch(`${API_URL}/listings/my/${userId}`);
    return res.json();
  },

  async getBoughtItems(userId: string) {
    const res = await fetch(`${API_URL}/listings/bought/${userId}`);
    return res.json();
  },

  // Bidding
  async makeOffer(listingId: string, buyerId: string, amount: number) {
    const res = await fetch(`${API_URL}/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listing_id: listingId, buyer_id: buyerId, amount })
    });
    return res.json();
  },

  async getOffers(listingId: string) {
    const res = await fetch(`${API_URL}/offers/listing/${listingId}`);
    return res.json();
  },

  async getSellerOffers(sellerId: string) {
    const res = await fetch(`${API_URL}/offers/seller/${sellerId}`);
    return res.json();
  },

  async reportListing(listingId: string, reason: string, userId: string) {
    const res = await fetch(`${API_URL}/listings/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId, reason, userId })
    });
    return res.json();
  },

  async respondToOffer(offerId: string, status: 'Accepted' | 'Rejected') {
    const res = await fetch(`${API_URL}/offers/${offerId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Chat
  async getMessages(u1: string, u2: string, listingId: string) {
    const res = await fetch(`${API_URL}/chat/messages?u1=${u1}&u2=${u2}&listingId=${listingId}`);
    return res.json();
  },

  async sendMessage(msgData: { sender_id: string, receiver_id: string, listing_id: string, text: string }) {
    const res = await fetch(`${API_URL}/chat/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msgData)
    });
    return res.json();
  },

  async getConversations(userId: string) {
    const res = await fetch(`${API_URL}/chat/conversations/${userId}`);
    return res.json();
  },

  // Reviews
  async postReview(reviewData: { reviewer_id: string, reviewee_id: string, rating: number, comment: string }) {
    const res = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
    return res.json();
  },

  subscribe(channel: string, table: string, callback: (payload: any) => void) {
    // Real background polling for a "working" live experience
    const interval = setInterval(async () => {
      try {
        // Trigger a generic refresh signal
        callback({ refresh: true });
      } catch (e) {
        console.warn('Poll error', e);
      }
    }, 4000);
    return { unsubscribe: () => clearInterval(interval) };
  }
};
