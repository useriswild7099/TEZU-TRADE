import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin } from 'lucide-react-native';

interface Listing {
  id: string;
  title: string;
  price: number;
  hostel: string;
  image: string;
  isUrgent: boolean;
  distance?: string;
}

export const ItemCard = ({ item, theme }: { item: Listing, theme: any }) => {
  return (
    <TouchableOpacity style={[styles.card, { backgroundColor: theme.cardBg }]}>
      <Image source={{ uri: item.image }} style={styles.image} />
      
      {item.isUrgent && (
        <View style={styles.urgentBadge}>
          <Text style={styles.urgentText}>URGENT</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={[styles.price, { color: theme.text }]}>₹{item.price}</Text>
        <Text numberOfLines={1} style={[styles.title, { color: theme.subText }]}>{item.title}</Text>
        
        <View style={styles.locationContainer}>
          <MapPin size={12} color="#800000" />
          <Text style={styles.locationText}>{item.hostel}</Text>
          {item.distance && <Text style={styles.distanceText}> • {item.distance}</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    margin: 6,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  urgentBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFF00',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  urgentText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  info: {
    padding: 10,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 14,
    marginVertical: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  locationText: {
    fontSize: 11,
    color: '#800000',
    marginLeft: 2,
  },
  distanceText: {
    fontSize: 11,
    color: 'gray',
  }
});
