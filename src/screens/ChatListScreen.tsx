import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, StatusBar } from 'react-native';
import { MessageCircle, ShoppingBag, ChevronRight } from 'lucide-react-native';
import { DataService } from '../utils/dataService';

export const ChatListScreen = ({ navigation, theme, user }: any) => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const data = await DataService.getConversations(user.id);
      setConversations(data);
    } catch (e) {
      console.warn('Chat list fetch error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const sub = DataService.subscribe('chat', 'messages', fetchConversations);
    return () => sub.unsubscribe();
  }, []);

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.convItem, { borderBottomColor: theme.border }]}
      onPress={() => navigation.navigate('Chat', { listing: item.listing, otherUser: item.otherUser })}
    >
      <View style={[styles.listingIcon, { backgroundColor: theme.border }]}>
        {item.listing?.image_url ? (
          <Image source={{ uri: item.listing.image_url }} style={styles.image} />
        ) : (
          <ShoppingBag size={20} color="gray" />
        )}
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.userName, { color: theme.text }]}>{item.otherUser?.name || 'User'}</Text>
          <Text style={styles.date}>{new Date(item.lastDate).toLocaleDateString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <Text style={[styles.listingTitle, { color: theme.textSecondary || 'gray' }]} numberOfLines={1}>
          Ref: {item.listing?.title || 'Item'}
        </Text>
        <Text style={[styles.lastText, { color: theme.text }]} numberOfLines={1}>{item.lastText}</Text>
      </View>
      <ChevronRight size={18} color="gray" />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.bg === '#121212' ? 'light-content' : 'dark-content'} />
      <View style={styles.headerBar}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Messages</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#800000" style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MessageCircle size={64} color="gray" style={{ opacity: 0.2, marginBottom: 16 }} />
              <Text style={{ color: 'gray', fontWeight: '800' }}>No conversations yet</Text>
              <Text style={{ color: 'gray', fontSize: 12, marginTop: 8 }}>Found something you like? Start a chat!</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: { padding: 24, paddingBottom: 12 },
  headerTitle: { fontSize: 24, fontWeight: '900' },
  list: { paddingHorizontal: 16 },
  convItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1 },
  listingIcon: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  content: { flex: 1, marginLeft: 16, marginRight: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  userName: { fontSize: 16, fontWeight: '700' },
  date: { fontSize: 11, color: 'gray' },
  listingTitle: { fontSize: 12, marginBottom: 2 },
  lastText: { fontSize: 14, opacity: 0.8 },
  empty: { flex: 1, marginTop: 100, alignItems: 'center' }
});
