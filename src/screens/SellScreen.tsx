import React, { useState } from 'react';
import { CONFIG } from '../config';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Tag, IndianRupee, MapPin, Sparkles } from 'lucide-react-native';
import { DataService } from '../utils/dataService';
import { LOCAL_PHRASES, getRandomPhrase } from '../utils/localizedPhrases';

export const SellScreen = ({ theme, user }: { theme: any, user: any }) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState(50); // 0 to 100
  const [isUrgent, setIsUrgent] = useState(false);
  const [category, setCategory] = useState('Others');
  const [image, setImage] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  
  const categories = CONFIG.CAMPUS.CATEGORIES.filter(c => c !== 'All');

  const pickImage = async () => {
    if (images.length >= 4) {
      Alert.alert('Limit Reached', 'You can only upload up to 4 images.');
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets && result.assets[0].base64) {
      setImages([...images, `data:image/jpeg;base64,${result.assets[0].base64}`]);
    }
  };

  const getConditionLabel = (val: number) => {
    if (val < 25) return 'Final Year Survival Mode 💀';
    if (val < 50) return 'Well Used but Working';
    if (val < 75) return 'Sophomore Scratches';
    return 'Freshman Year New ✨';
  };

  const handlePost = async () => {
    if (!title || !price) {
      Alert.alert('Incomplete', 'Please add a title and price.');
      return;
    }
    
    setLoading(true);
    try {
      await DataService.createListing(user.id, {
        title,
        price: parseFloat(price),
        category,
        images, // Sending multiple images
        is_urgent: isUrgent,
        hostel: user.hostel,
        status: 'Available'
      });
      Alert.alert('Success', `Item listed from ${user.hostel}! ${isUrgent ? '₹30 Urgent fee applied.' : ''}`);
      setTitle('');
      setPrice('');
      setImage(null);
      setIsUrgent(false);
      setCategory('Others');
    } catch (e) {
      Alert.alert('Error', 'Failed to post listing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.content}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.imageScroll}
          contentContainerStyle={{ alignItems: 'center' }}
        >
          <TouchableOpacity 
            style={[styles.cameraBox, { backgroundColor: theme.cardBg, width: images.length > 0 ? 100 : '100%' }]} 
            onPress={pickImage}
          >
            <Camera size={images.length > 0 ? 24 : 40} color="#800000" />
            {images.length === 0 && (
              <>
                <Text style={styles.cameraText}>Tap to Scan Item or Photo</Text>
                <Text style={styles.cameraSub}>Max 4 photos as per PRD</Text>
              </>
            )}
          </TouchableOpacity>

          {images.map((img, index) => (
            <View key={index} style={styles.previewItem}>
              <Image source={{ uri: img }} style={styles.imagePreviewSmall} />
              <TouchableOpacity 
                style={styles.removeBtn} 
                onPress={() => setImages(images.filter((_, i) => i !== index))}
              >
                <Text style={{ color: 'white', fontWeight: 'bold' }}>X</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Tag size={18} color="gray" />
            <TextInput 
              style={[styles.input, { color: theme.text }]}
              placeholder="What are you selling?"
              placeholderTextColor="gray"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.inputGroup}>
            <IndianRupee size={18} color="gray" />
            <TextInput 
              style={[styles.input, { color: theme.text }]}
              placeholder="Price (₹)"
              placeholderTextColor="gray"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          <Text style={[styles.label, { color: theme.text }]}>Category</Text>
          <View style={styles.categoryGrid}>
            {categories.map(c => {
               const mappedTitle = {
                'Electronics': LOCAL_PHRASES.categories.electronics,
                'Books': LOCAL_PHRASES.categories.books,
                'Cycles': LOCAL_PHRASES.categories.cycle,
                'Hostel Gear': LOCAL_PHRASES.categories.appliances,
                'Others': LOCAL_PHRASES.categories.other
              }[c] || c;
              
              return (
                <TouchableOpacity 
                  key={c} 
                  style={[styles.categoryChip, category === c && styles.categoryActive, { backgroundColor: theme.cardBg }]}
                  onPress={() => setCategory(c)}
                >
                  <Text style={[styles.categoryText, { color: category === c ? '#FFF' : theme.text }]}>{mappedTitle}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.text }]}>Condition: {getConditionLabel(condition)}</Text>
          <View style={styles.sliderContainer}>
            <TouchableOpacity 
              style={styles.sliderTrack} 
              activeOpacity={1}
              onPress={(e) => setCondition(Math.round((e.nativeEvent.locationX / 300) * 100))}
            >
              <View style={[styles.sliderFill, { width: `${condition}%` }]} />
              <View style={[styles.sliderThumb, { left: `${condition}%` }]} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[styles.urgentToggle, isUrgent && styles.urgentActive, { backgroundColor: theme.cardBg }]}
            onPress={() => setIsUrgent(!isUrgent)}
          >
            <Sparkles size={20} color={isUrgent ? '#000' : '#800000'} />
            <View style={styles.urgentInfo}>
              <Text style={[styles.urgentTitle, { color: isUrgent ? '#000' : theme.text }]}>Boost Visibility (Urgent)</Text>
              <Text style={[styles.urgentSub, { color: isUrgent ? '#333' : 'gray' }]}>Pin to top for 48h • ₹30 fee</Text>
            </View>
            <View style={[styles.check, isUrgent && styles.checkActive]} />
          </TouchableOpacity>

          <View style={[styles.tipCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
             <Sparkles size={16} color="#DAA520" />
             <Text style={[styles.tipText, { color: theme.textSecondary || 'gray' }]}>
                Tip: {getRandomPhrase('marketing')}
             </Text>
          </View>

          <TouchableOpacity style={styles.postBtn} onPress={handlePost} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.postBtnText}>Post Listing</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  cameraBox: { height: 180, borderRadius: 20, borderWidth: 2, borderColor: '#80000033', borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  cameraText: { fontSize: 16, fontWeight: 'bold', marginTop: 10, color: '#800000' },
  cameraSub: { fontSize: 12, color: 'gray', marginTop: 4 },
  imageScroll: { marginBottom: 20 },
  previewItem: { marginLeft: 10, position: 'relative' },
  imagePreviewSmall: { width: 100, height: 100, borderRadius: 12 },
  removeBtn: { 
    position: 'absolute', 
    top: -5, 
    right: -5, 
    backgroundColor: '#FF3B30', 
    borderRadius: 10, 
    width: 20, 
    height: 20, 
    justifyContent: 'center', 
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41
  },
  imagePreview: { width: '100%', height: '100%', borderRadius: 12 },
  form: { paddingHorizontal: 8 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#ddd', marginBottom: 24, paddingBottom: 8 },
  input: { flex: 1, marginLeft: 10, fontSize: 16 },
  label: { fontSize: 14, fontWeight: 'bold', marginBottom: 12 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, marginBottom: 8, borderWidth: 1, borderColor: '#ddd' },
  categoryActive: { backgroundColor: '#800000', borderColor: '#800000' },
  categoryText: { fontSize: 12, fontWeight: '500' },
  sliderContainer: { height: 40, justifyContent: 'center', marginBottom: 30 },
  sliderTrack: { height: 6, backgroundColor: '#ddd', borderRadius: 3, position: 'relative' },
  sliderFill: { height: '100%', backgroundColor: '#800000', borderRadius: 3 },
  sliderThumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFF', borderWidth: 4, borderColor: '#800000', position: 'absolute', top: -9, marginLeft: -12, elevation: 3 },
  urgentToggle: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 30, elevation: 1 },
  urgentActive: { backgroundColor: '#FFFF00' },
  urgentInfo: { flex: 1, marginLeft: 12 },
  urgentTitle: { fontSize: 15, fontWeight: 'bold' },
  urgentSub: { fontSize: 12 },
  check: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#ddd' },
  checkActive: { backgroundColor: '#800000', borderColor: '#800000' },
  postBtn: { backgroundColor: '#800000', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  postBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  tipCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 20, borderStyle: 'dashed' },
  tipText: { flex: 1, marginLeft: 10, fontSize: 12, fontWeight: '500' },
});
