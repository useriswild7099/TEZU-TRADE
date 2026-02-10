import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Alert, ActivityIndicator, TextInput, Dimensions, Platform, StatusBar, FlatList } from 'react-native';
import { ChevronLeft, Share2, Heart, Shield, Star, MessageCircle, Wallet, Zap, Clock, MapPin, Info, ShoppingBag } from 'lucide-react-native';
import { DataService } from '../utils/dataService';
import { getOptimizedImage } from '../utils/imageUtils';

const { width } = Dimensions.get('window');
import { LOCAL_PHRASES } from '../utils/localizedPhrases';

export const ProductDetailsScreen = ({ route, navigation, theme, user }: any) => {
  const { listing } = route.params;
  const [seller, setSeller] = useState<any>(null);
  const [offerAmount, setOfferAmount] = useState('');
  const [showOfferInput, setShowOfferInput] = useState(false);
  const [hasOffer, setHasOffer] = useState(false); // Track if user has an offer for privacy wall
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if current user has an offer pending
    const checkOffer = async () => {
      try {
        const offers = await DataService.getOffers(listing._id);
        const myOffer = offers.find((o: any) => o.buyer_id._id === user.id);
        if (myOffer) setHasOffer(true);
      } catch (e) { console.log(e); }
    };
    checkOffer();
  }, [listing._id]);

  useEffect(() => {
    fetchSeller();
  }, []);

  const fetchSeller = async () => {
    try {
      const data = await DataService.getProfile(listing.seller_id);
      setSeller(data);
    } catch (e) {
      console.warn('Could not fetch seller');
    }
  };

  const handleMakeOffer = async () => {
    if (!offerAmount || isNaN(parseFloat(offerAmount))) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    setLoading(true);
    try {
      await DataService.makeOffer(listing._id, user.id, parseFloat(offerAmount));
      Alert.alert('Offer Sent!', 'The seller will be notified of your offer.');
      setShowOfferInput(false);
    } catch (e) {
      Alert.alert('Error', 'Could not send offer.');
    } finally {
      setLoading(false);
    }
  };

  const handleReport = () => {
    Alert.alert(
      'Report Listing',
      'Why are you reporting this item?',
      [
        { text: 'Spam', onPress: () => submitReport('Spam') },
        { text: 'Inappropriate', onPress: () => submitReport('Inappropriate') },
        { text: 'Suspicious/Scam', onPress: () => submitReport('Suspicious') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const submitReport = async (reason: string) => {
    try {
      await DataService.reportListing(listing._id, reason, user.id);
      Alert.alert('Thank You', 'Your report has been sent to campus admins for review.');
    } catch (e) {
      Alert.alert('Error', 'Failed to send report.');
    }
  };

  const handleBuy = () => {
    Alert.prompt(
      'Enter Delivery Details',
      'Please provide your Room Number for precise delivery (e.g. 102 Patkai)',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Next', 
          onPress: (roomNo: string | undefined) => {
            if (!roomNo) {
              Alert.alert('Required', 'Room number is needed for delivery.');
              return;
            }
            showDeliveryOptions(roomNo);
          }
        }
      ]
    );
  };

  const showDeliveryOptions = (roomNo: string) => {
    Alert.alert(
      'Delivery Options',
      'How would you like to receive this item?',
      [
        { text: 'Self Pickup (Free)', onPress: () => processPurchase(false, roomNo) },
        { text: 'Campus Runner (₹10-20)', onPress: () => processPurchase(true, roomNo) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const processPurchase = async (withRunner: boolean, roomNumber: string) => {
    setLoading(true);
    try {
      await DataService.buyItem(listing._id, user.id, withRunner, roomNumber);
      Alert.alert('Success!', withRunner ? 'Runner requested. Check your active orders.' : 'Item reserved. Contact seller for location.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Could not process purchase.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Full Image Gallery */}
        <View style={styles.imageContainer}>
          <FlatList
            data={listing.image_urls && Array.isArray(listing.image_urls) && listing.image_urls.length > 0 ? listing.image_urls : (listing.image_url ? [listing.image_url] : [])}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <Image 
                source={{ uri: getOptimizedImage(item, 'detail') }} 
                style={{ width, height: 300, resizeMode: 'cover' }} 
              />
            )}
            keyExtractor={(item, index) => index.toString()}
            ListEmptyComponent={
              <View style={[styles.image, { backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' }]}>
                <ShoppingBag size={64} color="#CCC" />
              </View>
            }
          />
          
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ChevronLeft color="#FFF" />
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.actionBtn}><Share2 size={20} color="#FFF" /></TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}><Heart size={20} color="#FFF" /></TouchableOpacity>
          </View>

          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>
              {(LOCAL_PHRASES.categories as any)[listing.category] || listing.category}
            </Text>
          </View>
        </View>

        <View style={[styles.content, { backgroundColor: theme.cardBg }]}>
          <View style={styles.priceContainer}>
            <View>
              <Text style={[styles.priceLabel, { color: theme.subText }]}>Price</Text>
              <Text style={[styles.price, { color: '#800000' }]}>₹{listing.price}</Text>
            </View>
            {listing.is_urgent && (
              <View style={styles.urgentTag}>
                <Zap size={14} color="#FFF" fill="#FFF" />
                <Text style={styles.urgentText}>Quick Sale</Text>
              </View>
            )}
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{listing.title}</Text>
          
          <View style={styles.metaInfo}>
            <View style={styles.metaItem}>
              <Clock size={14} color="gray" />
              <Text style={styles.metaValue}>2 hours ago</Text>
            </View>
            <View style={styles.metaItem}>
              <MapPin size={14} color="gray" />
              <Text style={styles.metaValue}>{listing.hostel}</Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Description */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Info size={18} color="#800000" />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Description</Text>
            </View>
            <Text style={[styles.description, { color: theme.text + 'CC' }]}>{listing.description || 'No description provided.'}</Text>
          </View>

          {/* Seller Card */}
          <TouchableOpacity 
            style={[styles.sellerCard, { backgroundColor: theme.bg, borderColor: theme.border }]}
            activeOpacity={0.7}
          >
            <View style={styles.sellerHeader}>
              <View style={[styles.avatar, { backgroundColor: '#800000' }]}>
                <Text style={styles.avatarText}>{seller?.name?.charAt(0) || '?'}</Text>
              </View>
              <View style={styles.sellerInfo}>
                <Text style={[styles.sellerName, { color: theme.text }]}>{seller?.name || 'Loading...'}</Text>
                <Text style={styles.sellerJoinDate}>Member since {new Date(seller?.createdAt || Date.now()).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                <View style={[styles.trustBadge, { marginBottom: 8 }]}>
                  <Star size={14} color="#FFD700" fill="#FFD700" />
                  <Text style={styles.trustScore}>{seller?.trustScore || '4.8'}</Text>
                </View>
                <TouchableOpacity onPress={handleReport}>
                  <Text style={{ color: '#FF3B30', fontSize: 12, fontWeight: '600' }}>Report 🚩</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>

          {!hasOffer && listing.seller_id !== user.id && (
            <View style={{ backgroundColor: '#FFF9C4', padding: 12, borderRadius: 12, marginBottom: 20 }}>
              <Text style={{ fontSize: 12, color: '#827717', fontWeight: '500' }}>
                🔒 Seller contact info is hidden until you make an offer.
              </Text>
            </View>
          )}

          <View style={styles.safetyCard}>
            <Shield size={20} color="#008080" />
            <Text style={styles.safetyText}>Secure transaction inside campus. Always meet in public areas.</Text>
          </View>
        </View>
      </ScrollView>

      {/* Modern Sticky Footer */}
      <View style={[styles.footer, { backgroundColor: theme.cardBg, borderTopColor: theme.border }]}>
        <TouchableOpacity 
          style={[styles.offerBtn, { backgroundColor: theme.bg, borderColor: theme.border }]} 
          onPress={() => setShowOfferInput(!showOfferInput)}
        >
          <Wallet size={20} color={theme.text} />
          <Text style={[styles.offerBtnText, { color: theme.text }]}>Make Offer</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.chatBtn}
          onPress={() => navigation.navigate('Chat', { listing, otherUser: seller })}
        >
          <MessageCircle size={20} color="#FFF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.buyBtn, { opacity: listing.status === 'Available' ? 1 : 0.6 }]} 
          onPress={handleBuy}
          disabled={listing.status !== 'Available'}
        >
          <Text style={styles.buyBtnText}>{listing.status === 'Available' ? 'Buy Now' : 'Sold Out'}</Text>
        </TouchableOpacity>
      </View>

      {/* Offer Modal Overlay */}
      {showOfferInput && (
        <View style={styles.modalOverlay}>
          <View style={[styles.offerModal, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>What's your offer?</Text>
            <TextInput
              style={[styles.offerInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
              placeholder="Enter amount (₹)"
              placeholderTextColor="gray"
              keyboardType="numeric"
              autoFocus
              value={offerAmount}
              onChangeText={setOfferAmount}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setShowOfferInput(false)} style={styles.cancelLink}>
                <Text style={{ color: 'gray' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleMakeOffer} style={styles.submitOfferBtn}>
                <Text style={styles.submitOfferText}>Send Offer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageContainer: { width: width, height: 450, position: 'relative' },
  image: { width: '100%', height: '100%' },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.1)' },
  backBtn: { position: 'absolute', top: 60, left: 20, backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: 15 },
  headerActions: { position: 'absolute', top: 60, right: 20, flexDirection: 'row' },
  actionBtn: { backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: 15, marginLeft: 12 },
  categoryBadge: { position: 'absolute', bottom: 30, left: 20, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  categoryBadgeText: { fontSize: 13, fontWeight: '700', color: '#800000' },
  content: { padding: 24, marginTop: -20, borderTopLeftRadius: 30, borderTopRightRadius: 30, flex: 1 },
  priceContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  priceLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginBottom: 4 },
  price: { fontSize: 32, fontWeight: '900' },
  urgentTag: { backgroundColor: '#FF4500', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  urgentText: { color: '#FFF', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 16, lineHeight: 30 },
  metaInfo: { flexDirection: 'row', marginBottom: 24 },
  metaItem: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  metaValue: { fontSize: 13, color: 'gray', marginLeft: 6, fontWeight: '500' },
  divider: { height: 1, marginBottom: 24 },
  section: { marginBottom: 30 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginLeft: 10 },
  description: { fontSize: 15, lineHeight: 24 },
  sellerCard: { padding: 20, borderRadius: 24, borderWidth: 1, marginBottom: 24 },
  sellerHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 56, height: 56, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  sellerInfo: { flex: 1, marginLeft: 16 },
  sellerName: { fontSize: 18, fontWeight: '700' },
  sellerJoinDate: { fontSize: 12, color: 'gray', marginTop: 2 },
  trustBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFD70022', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  trustScore: { marginLeft: 4, fontWeight: '800', color: '#DAA520' },
  safetyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#00808011', padding: 16, borderRadius: 20 },
  safetyText: { flex: 1, marginLeft: 12, fontSize: 13, color: '#008080', fontWeight: '500' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 20, flexDirection: 'row', borderTopWidth: 1, alignItems: 'center' },
  offerBtn: { flex: 1.5, height: 56, borderRadius: 16, borderWidth: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  offerBtnText: { marginLeft: 8, fontWeight: '700' },
  chatBtn: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#008080', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  buyBtn: { flex: 2, height: 56, borderRadius: 16, backgroundColor: '#800000', justifyContent: 'center', alignItems: 'center' },
  buyBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  offerModal: { padding: 24, borderRadius: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 20 },
  offerInput: { height: 60, borderWidth: 1, borderRadius: 16, paddingHorizontal: 20, fontSize: 20, fontWeight: '700', marginBottom: 24 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  cancelLink: { marginRight: 24 },
  submitOfferBtn: { backgroundColor: '#800000', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14 },
  submitOfferText: { color: '#FFF', fontWeight: '800' }
});
