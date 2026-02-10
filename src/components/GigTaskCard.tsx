import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Package, ArrowRight, CheckCircle } from 'lucide-react-native';

interface GigTask {
  id: string;
  itemTitle: string;
  pickupLocation: string;
  dropLocation: string;
  payout: number;
  status: 'available' | 'ongoing' | 'completed';
}

export const GigTaskCard = ({ task, onAccept, theme }: { task: GigTask, onAccept: () => void, theme: any }) => {
  return (
    <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
      <View style={styles.header}>
        <Package size={20} color="#800000" />
        <Text style={[styles.itemTitle, { color: theme.text }]}>{task.itemTitle}</Text>
        <Text style={styles.payout}>₹{task.payout}</Text>
      </View>

      <View style={styles.routeContainer}>
        <View style={styles.point}>
          <Text style={styles.pointLabel}>PICKUP</Text>
          <Text style={[styles.pointValue, { color: theme.text }]}>{task.pickupLocation}</Text>
        </View>
        <ArrowRight size={16} color="gray" style={{ marginHorizontal: 10 }} />
        <View style={styles.point}>
          <Text style={styles.pointLabel}>DROP</Text>
          <Text style={[styles.pointValue, { color: theme.text }]}>{task.dropLocation}</Text>
        </View>
      </View>

      {task.status === 'available' ? (
        <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
          <Text style={styles.acceptBtnText}>Slide to Accept</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.statusIndicator}>
          <CheckCircle size={16} color="green" />
          <Text style={styles.statusText}>{task.status.toUpperCase()}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  payout: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#008080', // Teal for profit
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  point: {
    flex: 1,
  },
  pointLabel: {
    fontSize: 10,
    color: 'gray',
    fontWeight: 'bold',
  },
  pointValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  acceptBtn: {
    backgroundColor: '#FFFF00', // Electric Yellow
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  acceptBtnText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  statusText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: 'bold',
    color: 'green',
  }
});
