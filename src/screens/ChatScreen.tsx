import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, Image, StatusBar } from 'react-native';
import { Send, ChevronLeft, Shield, MoreVertical, Phone, Info, ShoppingBag } from 'lucide-react-native';
import { DataService } from '../utils/dataService';

export const ChatScreen = ({ route, navigation, theme, user }: any) => {
  const { listing, otherUser } = route.params;
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const fetchMessages = async () => {
    try {
      const data = await DataService.getMessages(user.id, otherUser._id, listing._id);
      setMessages(data);
    } catch (e) {
      console.warn('Chat fetch error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const sub = DataService.subscribe('chat', 'messages', fetchMessages);
    return () => sub.unsubscribe();
  }, []);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const msg = {
      sender_id: user.id,
      receiver_id: otherUser._id,
      listing_id: listing._id,
      text: inputText.trim()
    };
    setInputText('');
    try {
      await DataService.sendMessage(msg);
      fetchMessages();
    } catch (e) {
      console.warn('Send error');
    }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMe = item.sender_id === user.id;
    return (
      <View style={[styles.msgWrapper, isMe ? styles.myMsgWrapper : styles.theirMsgWrapper]}>
        <View style={[
          styles.msgBubble, 
          isMe ? styles.myBubble : [styles.theirBubble, { backgroundColor: theme.cardBg }]
        ]}>
          <Text style={[styles.msgText, { color: isMe ? '#FFF' : theme.text }]}>{item.text}</Text>
          <Text style={[styles.msgTime, { color: isMe ? '#FFFA' : 'gray' }]}>
            {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.bg === '#121212' ? 'light-content' : 'dark-content'} />
      
      <View style={[styles.header, { borderBottomColor: theme.cardBg, backgroundColor: theme.cardBg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color={theme.text} size={28} />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <View style={styles.headerUserRow}>
            <View style={[styles.avatar, { backgroundColor: '#80000022' }]}>
               <Text style={styles.avatarText}>{otherUser.name?.charAt(0)}</Text>
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.headerName, { color: theme.text }]}>{otherUser.name}</Text>
              <Text style={styles.statusText}>Online</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
           <TouchableOpacity style={styles.headerIcon}>
              <Phone size={20} color={theme.text} />
           </TouchableOpacity>
           <TouchableOpacity style={styles.headerIcon}>
              <Info size={20} color={theme.text} />
           </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.listingBanner, { backgroundColor: theme.bg, borderColor: theme.border }]}>
         {listing.image_url ? (
            <Image source={{ uri: listing.image_url }} style={styles.bannerThumb} />
         ) : (
            <View style={[styles.bannerThumb, { backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' }]}>
               <ShoppingBag size={20} color="#CCC" />
            </View>
         )}
         <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.bannerTitle, { color: theme.text }]} numberOfLines={1}>{listing.title}</Text>
            <Text style={styles.bannerPrice}>₹{listing.price}</Text>
         </View>
         <View style={styles.listingStatus}>
            <Shield size={12} color="#008080" />
            <Text style={styles.safeText}>Secure Trade</Text>
         </View>
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#800000" style={{ flex: 1 }} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
            showsVerticalScrollIndicator={false}
          />
        )}

        <View style={[styles.inputContainer, { backgroundColor: theme.cardBg, borderTopColor: theme.border }]}>
          <TextInput
            style={[styles.input, { color: theme.text, backgroundColor: theme.bg }]}
            placeholder="Type a message..."
            placeholderTextColor="gray"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendBtn, { opacity: inputText.trim() ? 1 : 0.6 }]} 
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <View style={styles.sendIconBg}>
               <Send size={18} color="#FFF" />
            </View>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingTop: Platform.OS === 'ios' ? 60 : 40, 
    paddingBottom: 15, 
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  backBtn: { padding: 4 },
  headerInfo: { flex: 1, marginLeft: 12 },
  headerUserRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#800000', fontWeight: '800', fontSize: 18 },
  headerName: { fontSize: 16, fontWeight: '800' },
  statusText: { fontSize: 11, color: '#008080', fontWeight: '600' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: { padding: 8, marginLeft: 4 },
  listingBanner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 12, 
    margin: 12, 
    borderRadius: 16, 
    borderWidth: 1,
    borderStyle: 'dashed'
  },
  bannerThumb: { width: 44, height: 44, borderRadius: 10 },
  bannerTitle: { fontSize: 13, fontWeight: '700' },
  bannerPrice: { fontSize: 14, fontWeight: '800', color: '#800000' },
  listingStatus: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#00808011', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  safeText: { fontSize: 10, fontWeight: '700', color: '#008080', marginLeft: 4 },
  listContent: { padding: 16, paddingBottom: 24 },
  msgWrapper: { marginBottom: 12, maxWidth: '85%' },
  myMsgWrapper: { alignSelf: 'flex-end' },
  theirMsgWrapper: { alignSelf: 'flex-start' },
  msgBubble: { padding: 12, borderRadius: 20, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
  myBubble: { backgroundColor: '#800000', borderBottomRightRadius: 4 },
  theirBubble: { borderBottomLeftRadius: 4 },
  msgText: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
  msgTime: { fontSize: 9, marginTop: 4, alignSelf: 'flex-end', fontWeight: '600' },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 12, 
    paddingBottom: Platform.OS === 'ios' ? 40 : 12,
    borderTopWidth: 1
  },
  input: { 
    flex: 1, 
    maxHeight: 120, 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    fontSize: 15, 
    borderRadius: 24,
    fontWeight: '500'
  },
  sendBtn: { marginLeft: 10 },
  sendIconBg: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#800000', alignItems: 'center', justifyContent: 'center' }
});
