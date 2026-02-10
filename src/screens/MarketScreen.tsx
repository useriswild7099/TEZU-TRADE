import React, { useEffect, useState } from 'react';
import { CONFIG } from '../config';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl, TextInput, SafeAreaView, Platform, StatusBar, Dimensions } from 'react-native';
const { width } = Dimensions.get('window');
import { Search, MapPin, Zap, Filter, Heart, ShoppingBag } from 'lucide-react-native';
import { DataService } from '../utils/dataService';
import { LOCAL_PHRASES, getRandomPhrase } from '../utils/localizedPhrases';
import { getOptimizedImage } from '../utils/imageUtils';

export const MarketScreen = ({ theme, user, navigation }: { theme: any, user: any, navigation: any }) => {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = CONFIG.CAMPUS.CATEGORIES;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const data = await DataService.getListings({
        category: activeCategory,
        q: debouncedSearch
      });
      setListings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
    const subscription = DataService.subscribe('listings', 'listings', () => {
      fetchListings();
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    fetchListings();
  }, [activeCategory, debouncedSearch]);

  const getTimeAgo = (date: any) => {
    if (!date) return 'Just now';
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const ItemCard = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
      onPress={() => navigation.navigate('ProductDetails', { listing: item })}
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        {item.image_url ? (
          <Image 
            source={{ uri: getOptimizedImage(item.image_url, 'thumb') || '' }} 
            style={styles.cardImage} 
          />
        ) : (
          <View style={[styles.cardImage, { backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' }]}>
            <ShoppingBag size={32} color="#CCC" />
          </View>
        )}
        {item.is_urgent && (
          <View style={styles.urgentBadge}>
            <Zap size={10} color="#FFF" fill="#FFF" />
            <Text style={styles.urgentText}>Urgent</Text>
          </View>
        )}
        <TouchableOpacity style={styles.favoriteBtn}>
          <Heart size={18} color="#FF6347" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.cardContent}>
        <Text style={[styles.price, { color: '#800000' }]}>₹{item.price}</Text>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>{item.title}</Text>
        
        <View style={styles.cardFooter}>
          <View style={styles.locationContainer}>
            <MapPin size={12} color="gray" />
            <Text style={styles.locationText} numberOfLines={1}>{item.hostel || 'Campus'}</Text>
          </View>
          <Text style={styles.dateText}>{getTimeAgo(item.createdAt)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.bg === '#121212' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View>
            <Text style={[styles.welcomeText, { color: 'gray' }]}>Welcome to</Text>
            <Text style={[styles.brandText, { color: theme.text }]}>TezuTrade</Text>
          </View>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <Filter size={20} color={theme.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.searchContainer, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <Search size={20} color="gray" />
          <TextInput
            placeholder="Search electronics, books..."
            placeholderTextColor="gray"
            style={[styles.searchInput, { color: theme.text }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.categoryContainer}>
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const mappedTitle = {
              'Electronics': LOCAL_PHRASES.categories.electronics,
              'Books': LOCAL_PHRASES.categories.books,
              'Cycles': LOCAL_PHRASES.categories.cycle,
              'Hostel Gear': LOCAL_PHRASES.categories.appliances,
              'Others': LOCAL_PHRASES.categories.other,
              'All': 'All Deals'
            }[item] || item;

            return (
              <TouchableOpacity 
                style={[
                  styles.categoryChip, 
                  { backgroundColor: activeCategory === item ? '#800000' : theme.cardBg, borderColor: theme.border }
                ]}
                onPress={() => setActiveCategory(item)}
              >
                <Text style={[
                  styles.categoryText, 
                  { color: activeCategory === item ? '#FFF' : 'gray' }
                ]}>{mappedTitle}</Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={listings}
        renderItem={({ item }) => <ItemCard item={item} />}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={6}
        maxToRenderPerBatch={10}
        windowSize={5}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchListings} tintColor="#800000" />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ShoppingBag size={64} color="gray" style={{ marginBottom: 16, opacity: 0.3 }} />
            <Text style={{ color: 'gray', fontSize: 16, fontWeight: '800', textAlign: 'center', paddingHorizontal: 40 }}>
              {getRandomPhrase('gems')}
            </Text>
            <Text style={{ color: 'gray', fontSize: 12, marginTop: 8 }}>
              (No items found in {activeCategory})
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 40 : 10, paddingBottom: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  welcomeText: { fontSize: 13, fontWeight: '500' },
  brandText: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 52, borderRadius: 16, borderWidth: 1 },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, fontWeight: '500' },
  categoryContainer: { marginVertical: 10 },
  categoryList: { paddingHorizontal: 20, paddingBottom: 10 },
  categoryChip: { paddingHorizontal: 20, height: 40, borderRadius: 12, marginRight: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  categoryText: { fontWeight: '700', fontSize: 13 },
  grid: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 100 },
  gridRow: { justifyContent: 'space-between' },
  card: { width: (width - 40) / 2, marginBottom: 16, borderRadius: 20, borderWidth: 1, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
  imageContainer: { width: '100%', height: 160 },
  cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  urgentBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: '#FF4500', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  urgentText: { color: '#FFF', fontSize: 10, fontWeight: 'bold', marginLeft: 4 },
  favoriteBtn: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(255,255,255,0.9)', padding: 7, borderRadius: 12 },
  cardContent: { padding: 12 },
  price: { fontSize: 18, fontWeight: '900', marginBottom: 4 },
  title: { fontSize: 14, fontWeight: '600', marginBottom: 12, height: 40, lineHeight: 18 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  locationContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  locationText: { fontSize: 11, color: 'gray', marginLeft: 4, flex: 1 },
  dateText: { fontSize: 10, color: 'lightgray' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
});
