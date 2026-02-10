import React, { useEffect, useState } from 'react';
import { Star, Wallet, Shield, LogOut, ChevronRight, ShoppingBag, Target, Trash2, Check, X, Phone, MessageSquare, Award, Clock } from 'lucide-react-native';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Image, ActivityIndicator, Modal, TextInput, Platform, StatusBar, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
import { DataService } from '../utils/dataService';
import { getRandomPhrase } from '../utils/localizedPhrases';

export const ProfileScreen = ({ theme, user, onLogout, toggleTheme, isNightMode }: { theme: any, user: any, onLogout: () => void, toggleTheme: () => void, isNightMode: boolean }) => {
  const [myListings, setMyListings] = useState<any[]>([]);
  const [sellerOffers, setSellerOffers] = useState<any[]>([]);
  const [boughtItems, setBoughtItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('ads'); // ads, offers, bought

  const [showReview, setShowReview] = useState(false);
  const [targetSellerId, setTargetSellerId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [listings, offers, bought] = await Promise.all([
        DataService.getMyListings(user.id),
        DataService.getSellerOffers(user.id),
        DataService.getBoughtItems(user.id)
      ]);
      setMyListings(listings);
      setSellerOffers(offers);
      setBoughtItems(bought);
    } catch (e) {
      console.warn('Could not fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (offerId: string, status: 'Accepted' | 'Rejected') => {
    try {
      await DataService.respondToOffer(offerId, status);
      Alert.alert('Success', `Offer ${status.toLowerCase()} successfully.`);
      fetchData();
    } catch (e) {
      Alert.alert('Error', 'Could not respond to offer.');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Listing', 'Are you sure you want to remove this item?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await DataService.deleteListing(id);
          fetchData();
        } catch (e) {
          Alert.alert('Error', 'Could not delete listing');
        }
      }}
    ]);
  };

  const handlePostReview = async () => {
    if (!targetSellerId) return;
    try {
      await DataService.postReview({
        reviewer_id: user.id,
        reviewee_id: targetSellerId,
        rating,
        comment
      });
      Alert.alert('Thank you!', 'Your review helps keep the TU community safe.');
      setShowReview(false);
      setComment('');
      fetchData();
    } catch (e) {
      Alert.alert('Error', 'Could not post review');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.bg === '#121212' ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.headerSection}>
          <View style={[styles.avatarContainer, { borderColor: '#800000' }]}>
            <View style={[styles.avatar, { backgroundColor: '#800000' }]}>
              <Text style={styles.avatarText}>{user.name?.charAt(0) || 'U'}</Text>
            </View>
            <View style={styles.verifyBadge}>
              <Shield size={12} color="#FFF" fill="#FFF" />
            </View>
          </View>
          
          <Text style={[styles.userName, { color: theme.text }]}>{user.name}</Text>
          <Text style={[styles.userRoll, { color: 'gray' }]}>{user.rollNo} • {user.hostel}</Text>
          <Text style={[styles.gemQuote, { color: 'gray' }]}>"{getRandomPhrase('gems')}"</Text>
          
          <TouchableOpacity style={[styles.editProfileBtn, { borderColor: theme.border }]}>
            <Text style={[styles.editProfileText, { color: theme.text }]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <View style={[styles.statIcon, { backgroundColor: '#FFD70022' }]}>
              <Star size={20} color="#DAA520" fill="#DAA520" />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {user.trustScore ? user.trustScore.toString() : '5.0'}
            </Text>
            <Text style={styles.statLabel}>Trust Score</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <View style={[styles.statIcon, { backgroundColor: '#00808022' }]}>
              <Wallet size={20} color="#008080" />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>₹{user.earnings || '0'}</Text>
            <Text style={styles.statLabel}>Total Earnings</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <View style={[styles.statIcon, { backgroundColor: '#80000022' }]}>
              <ShoppingBag size={20} color="#800000" />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>{myListings.length}</Text>
            <Text style={styles.statLabel}>Total Ads</Text>
          </View>
        </View>

        <View style={styles.tabsContainer}>
          <View style={[styles.tabBar, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            {[
              { id: 'ads', label: 'My Ads', icon: <ShoppingBag size={16} /> },
              { id: 'offers', label: 'Offers', icon: <Target size={16} /> },
              { id: 'bought', label: 'Purchases', icon: <Award size={16} /> }
            ].map((t) => (
              <TouchableOpacity 
                key={t.id}
                style={[styles.tabItem, activeTab === t.id && styles.activeTab]}
                onPress={() => setActiveTab(t.id)}
              >
                <Text style={[styles.tabText, activeTab === t.id && styles.activeTabText]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.tabContent}>
            {activeTab === 'ads' && (
              <View>
                {myListings.length === 0 ? (
                  <View style={styles.emptyState}>
                    <ShoppingBag size={48} color="gray" style={{ opacity: 0.3, marginBottom: 12 }} />
                    <Text style={{ color: 'gray' }}>You haven't listed anything yet.</Text>
                  </View>
                ) : (
                  myListings.map(item => (
                    <View key={item._id} style={[styles.itemCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                      <Image source={{ uri: item.image_url || 'https://via.placeholder.com/100' }} style={styles.itemThumb} />
                      <View style={styles.itemInfo}>
                        <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
                        <Text style={styles.itemPrice}>₹{item.price}</Text>
                        <View style={styles.statusRow}>
                           <Clock size={10} color="gray" />
                           <Text style={styles.statusText}>{item.status}</Text>
                        </View>
                      </View>
                      <TouchableOpacity onPress={() => handleDelete(item._id)} style={styles.deleteBtn}>
                        <Trash2 size={20} color="#FF6347" />
                      </TouchableOpacity>
                      {(item.status === 'Awaiting Pickup' || (item.status === 'Sold' && item.delivery_type === 'Self-Pickup')) && (
                        <View style={styles.otpTag}>
                          <Text style={styles.otpTagText}>OTP: {item.pickup_otp || item.delivery_otp}</Text>
                        </View>
                      )}
                    </View>
                  ))
                )}
              </View>
            )}

            {activeTab === 'offers' && (
              <View>
                {sellerOffers.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Target size={48} color="gray" style={{ opacity: 0.3, marginBottom: 12 }} />
                    <Text style={{ color: 'gray' }}>No offers received yet.</Text>
                  </View>
                ) : (
                  sellerOffers.map(offer => (
                    <View key={offer._id} style={[styles.offerCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                      <View style={styles.offerHeader}>
                        <View style={styles.buyerInfo}>
                          <View style={[styles.smallAvatar, { backgroundColor: '#008080' }]}>
                             <Text style={styles.smallAvatarText}>{offer.buyer_id?.name?.charAt(0)}</Text>
                          </View>
                          <View style={{ marginLeft: 10 }}>
                            <Text style={[styles.buyerName, { color: theme.text }]}>{offer.buyer_id?.name}</Text>
                            <Text style={styles.offerFor} numberOfLines={1}>for {offer.listing_id?.title}</Text>
                          </View>
                        </View>
                        <Text style={styles.offerAmount}>₹{offer.amount}</Text>
                      </View>
                      
                      {offer.status === 'Pending' ? (
                        <View style={styles.offerActions}>
                          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#800000' }]} onPress={() => handleRespond(offer._id, 'Accepted')}>
                            <Text style={styles.actionBtnText}>Accept</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'gray' }]} onPress={() => handleRespond(offer._id, 'Rejected')}>
                            <Text style={styles.actionBtnText}>Decline</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <View style={styles.statusBadge}>
                           <Text style={[styles.statusBadgeText, { color: offer.status === 'Accepted' ? '#008080' : '#FF6347' }]}>{offer.status}</Text>
                        </View>
                      )}
                    </View>
                  ))
                )}
              </View>
            )}

            {activeTab === 'bought' && (
              <View>
                {boughtItems.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Award size={48} color="gray" style={{ opacity: 0.3, marginBottom: 12 }} />
                    <Text style={{ color: 'gray' }}>No purchases recorded yet.</Text>
                  </View>
                ) : (
                  boughtItems.map(item => (
                    <View key={item._id} style={[styles.itemCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                      <Image source={{ uri: item.image_url || 'https://via.placeholder.com/100' }} style={styles.itemThumb} />
                      <View style={styles.itemInfo}>
                        <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
                        <Text style={styles.itemPrice}>₹{item.price}</Text>
                        <Text style={styles.itemSeller}>from {item.seller_id?.name || 'Seller'}</Text>
                      </View>
                      <TouchableOpacity 
                        onPress={() => {
                          setTargetSellerId(item.seller_id);
                          setShowReview(true);
                        }} 
                        style={styles.reviewBtn}
                      >
                        <MessageSquare size={16} color="#800000" />
                        <Text style={styles.reviewBtnText}>Rate</Text>
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 12, marginLeft: 16 }]}>SETTINGS & APPEARANCE</Text>
          <TouchableOpacity 
            style={[styles.settingsItem, { backgroundColor: theme.cardBg, borderColor: theme.border, marginBottom: 12 }]} 
            onPress={toggleTheme}
          >
            <Clock size={20} color={isNightMode ? "#FFD700" : "#800000"} />
            <Text style={[styles.logoutText, { color: theme.text }]}>Appearance: {isNightMode ? 'Dark' : 'Light'}</Text>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <ChevronRight size={20} color="gray" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.settingsItem, { backgroundColor: theme.cardBg, borderColor: theme.border }]} onPress={onLogout}>
            <LogOut size={20} color="#FF6347" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Review Modal */}
      <Modal visible={showReview} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Share your experience</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(s => (
                <TouchableOpacity key={s} onPress={() => setRating(s)}>
                  <Star size={36} color={s <= rating ? '#FFD700' : 'gray'} fill={s <= rating ? '#FFD700' : 'transparent'} />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={[styles.reviewInput, { color: theme.text, backgroundColor: theme.bg, borderColor: theme.border }]}
              placeholder="What did you think of the seller?"
              placeholderTextColor="gray"
              multiline
              value={comment}
              onChangeText={setComment}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowReview(false)}>
                <Text style={{ color: 'gray', fontWeight: 'bold' }}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmit} onPress={handlePostReview}>
                <Text style={styles.modalSubmitText}>Post Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSection: { alignItems: 'center', paddingTop: 60, paddingBottom: 30 },
  avatarContainer: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, padding: 4, position: 'relative' },
  avatar: { width: '100%', height: '100%', borderRadius: 45, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 40, fontWeight: '900' },
  verifyBadge: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#008080', padding: 6, borderRadius: 12, borderWidth: 3, borderColor: '#F8F9FA' },
  userName: { fontSize: 24, fontWeight: '800', marginTop: 16 },
  userRoll: { fontSize: 14, marginTop: 4, fontWeight: '500' },
  editProfileBtn: { marginTop: 15, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  editProfileText: { fontSize: 13, fontWeight: '700' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 24, justifyContent: 'space-between', marginBottom: 30 },
  statCard: { width: (width - 64) / 3, padding: 16, borderRadius: 20, borderWidth: 1, alignItems: 'center' },
  statIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 18, fontWeight: '900' },
  statLabel: { fontSize: 10, color: 'gray', fontWeight: '600', textTransform: 'uppercase', marginTop: 2 },
  tabsContainer: { flex: 1 },
  tabBar: { flexDirection: 'row', marginHorizontal: 24, borderRadius: 16, padding: 6, borderWidth: 1 },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12 },
  activeTab: { backgroundColor: '#800000' },
  tabText: { fontSize: 13, fontWeight: '700', color: 'gray' },
  activeTabText: { color: '#FFF' },
  tabContent: { padding: 24 },
  itemCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20, borderWidth: 1, marginBottom: 12 },
  itemThumb: { width: 70, height: 70, borderRadius: 15 },
  itemInfo: { flex: 1, marginLeft: 16 },
  itemTitle: { fontSize: 15, fontWeight: '700' },
  itemPrice: { fontSize: 16, fontWeight: '900', color: '#800000', marginTop: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  statusText: { fontSize: 11, color: 'gray', marginLeft: 4, fontWeight: '500' },
  deleteBtn: { padding: 10 },
  otpTag: { position: 'absolute', top: 12, right: 12, backgroundColor: '#FFFF00', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  otpTagText: { fontSize: 10, fontWeight: '900', color: '#800000' },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  offerCard: { padding: 16, borderRadius: 20, borderWidth: 1, marginBottom: 12 },
  offerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  buyerInfo: { flexDirection: 'row', alignItems: 'center' },
  smallAvatar: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  smallAvatarText: { color: '#FFF', fontWeight: 'bold' },
  buyerName: { fontSize: 14, fontWeight: '700' },
  offerFor: { fontSize: 11, color: 'gray', width: 120 },
  offerAmount: { fontSize: 18, fontWeight: '900', color: '#008080' },
  offerActions: { flexDirection: 'row' },
  reviewBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: '#80000011' },
  reviewBtnText: { marginLeft: 6, fontSize: 13, fontWeight: '700', color: '#800000' },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#F0F0F0' },
  statusBadgeText: { fontSize: 11, fontWeight: '800' },
  actionBtn: { flex: 1, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  actionBtnText: { color: '#FFF', fontWeight: '700' },
  settingsSection: { padding: 24, paddingBottom: 60 },
  settingsItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1 },
  logoutText: { marginLeft: 12, fontSize: 15, fontWeight: '700', color: '#FF6347' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 },
  modalContent: { padding: 24, borderRadius: 30 },
  modalTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 20 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 24 },
  reviewInput: { height: 120, borderRadius: 20, borderWidth: 1, padding: 16, fontSize: 15, textAlignVertical: 'top', marginBottom: 24 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalCancel: { flex: 1, alignItems: 'center' },
  modalSubmit: { flex: 2, backgroundColor: '#800000', height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  modalSubmitText: { color: '#FFF', fontWeight: '800' },
  itemSeller: { fontSize: 11, color: 'gray', marginTop: 2 },
  gemQuote: { fontSize: 12, fontStyle: 'italic', marginTop: 12, textAlign: 'center', paddingHorizontal: 40, opacity: 0.7 },
});
