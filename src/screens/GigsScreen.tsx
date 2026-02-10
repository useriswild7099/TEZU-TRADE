import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { GigTaskCard } from '../components/GigTaskCard';
import { ShieldCheck, Info, Sparkles } from 'lucide-react-native';
import { DataService } from '../utils/dataService';
import { getRandomPhrase } from '../utils/localizedPhrases';

export const GigsScreen = ({ theme, user }: { theme: any, user: any }) => {
  const [gigs, setGigs] = useState<any[]>([]);
  const [activeTask, setActiveTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [otp, setOtp] = useState('');
  const [otpStage, setOtpStage] = useState<'pickup' | 'delivery'>('pickup');
  const [generatedPickupOtp, setGeneratedPickupOtp] = useState<string | null>(null);

  useEffect(() => {
    fetchGigs();
  }, []);

  const fetchGigs = async () => {
    setLoading(true);
    try {
      const data = await DataService.getAvailableGigs();
      setGigs(data);
    } catch (e) {
      console.warn('Gigs fetch error');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (task: any) => {
    try {
      // acceptGig now returns the Pickup OTP for the seller to see? 
      // WAIT: The PLAN says "The Seller opens the app, sees the pickup_otp, and tells it to the Runner."
      // So the Runner DOES NOT see the OTP.
      // The Runner just moves to "Active Task" state.
      await DataService.acceptGig(task._id, user.id);
      setActiveTask(task);
      setOtpStage('pickup');
      Alert.alert('Task Accepted!', 'Head to the Seller to pick up the item.');
    } catch (e) {
      Alert.alert('Error', 'Could not accept task. Someone else might have taken it!');
    }
  };

  const handleReport = (listingId: string) => {
    Alert.alert(
      'Report Issue',
      'Describe the problem with this task:',
      [
        { text: 'Seller No-Show', onPress: () => submitReport(listingId, 'Seller No-Show') },
        { text: 'Item Not as Described', onPress: () => submitReport(listingId, 'Item Discrepancy') },
        { text: 'Unsafe Interaction', onPress: () => submitReport(listingId, 'Unsafe Behavior') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const submitReport = async (listingId: string, reason: string) => {
    try {
      await DataService.reportListing(listingId, reason, user.id);
      Alert.alert('Reported', 'Campus admins have been notified.');
    } catch (e) {
      Alert.alert('Error', 'Failed to send report.');
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 4) {
      Alert.alert('Invalid Input', 'Please enter a 4-digit OTP.');
      return;
    }

    try {
      if (otpStage === 'pickup') {
        const success = await DataService.verifyPickup(activeTask._id, otp);
        if (success) {
          setOtpStage('delivery');
          setOtp('');
          Alert.alert('Pickup Verified!', 'Now deliver the item to the Verified Buyer.');
        }
      } else {
        const success = await DataService.verifyDelivery(activeTask._id, otp);
        if (success) {
          Alert.alert('Gig Completed!', `Platform Fee: ₹5 | Payout: ₹${activeTask.price * 0.1}`);
          setActiveTask(null);
          setOtp('');
          fetchGigs();
        }
      }
    } catch (e) {
      Alert.alert('Verification Failed', 'Invalid OTP. Please ask the Seller/Buyer again.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Runner Board</Text>
        <View style={styles.infoBox}>
          <Sparkles size={14} color="#DAA520" />
          <Text style={[styles.infoText, { color: '#DAA520' }]}>{getRandomPhrase('runner')}</Text>
        </View>
        <View style={styles.infoBox}>
          <Info size={14} color="#008080" />
          <Text style={styles.infoText}>₹5 Platform fee applies to successful deliveries.</Text>
        </View>
      </View>

      <ScrollView>
        {loading ? (
          <ActivityIndicator size="large" color="#800000" style={{ marginTop: 50 }} />
        ) : activeTask ? (
          <View style={styles.otpSection}>
            <View style={[styles.otpCard, { backgroundColor: theme.cardBg }]}>
              <ShieldCheck size={40} color="#FFFF00" style={{ alignSelf: 'center', marginBottom: 12 }} />
              <Text style={[styles.otpTitle, { color: theme.text }]}>
                {otpStage === 'pickup' ? 'Enter Pickup OTP' : 'Enter Delivery OTP'}
              </Text>
              <Text style={styles.otpSub}>Ask the {otpStage === 'pickup' ? 'Seller' : 'Buyer'} for their code.</Text>
              
              <TextInput
                style={[styles.otpInput, { color: theme.text, borderColor: theme.subText }]}
                placeholder="0000"
                placeholderTextColor="gray"
                keyboardType="numeric"
                maxLength={4}
                value={otp}
                onChangeText={setOtp}
              />

              <TouchableOpacity style={styles.verifyBtn} onPress={verifyOtp}>
                <Text style={styles.verifyText}>Verify & Proceed</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ marginTop: 16, alignItems: 'center' }} 
                onPress={() => handleReport(activeTask._id)}
              >
                <Text style={{ color: '#FF3B30', fontSize: 13, fontWeight: '600' }}>Report an issue with this task 🚩</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.taskLabel}>ONGOING TASK</Text>
            <GigTaskCard 
              task={{
                id: activeTask._id,
                itemTitle: activeTask.title,
                pickupLocation: activeTask.hostel,
                dropLocation: activeTask.buyer_room_no || 'Buyer Hostel',
                payout: Math.max(15, activeTask.price * 0.05),
                status: 'ongoing'
              }} 
              onAccept={() => {}} 
              theme={theme} 
            />
          </View>
        ) : gigs.length === 0 ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Sparkles size={48} color="gray" style={{ opacity: 0.2, marginBottom: 16 }} />
            <Text style={{ color: 'gray', textAlign: 'center', fontWeight: '800' }}>{getRandomPhrase('gems')}</Text>
            <Text style={{ color: 'gray', fontSize: 12, marginTop: 8 }}>No active gigs available. Check back soon!</Text>
          </View>
        ) : (
          gigs.map(task => (
            <GigTaskCard 
              key={task._id} 
              task={{
                id: task._id,
                itemTitle: task.title,
                pickupLocation: task.hostel,
                dropLocation: 'TBD',
                payout: Math.max(15, task.price * 0.05),
                status: 'available'
              }} 
              onAccept={() => handleAccept(task)} 
              theme={theme} 
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00808022',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#008080',
    marginLeft: 6,
  },
  otpSection: {
    padding: 16,
  },
  otpCard: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
    elevation: 4,
  },
  otpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  otpSub: {
    fontSize: 13,
    color: 'gray',
    textAlign: 'center',
    marginTop: 4,
  },
  otpInput: {
    borderBottomWidth: 2,
    fontSize: 32,
    textAlign: 'center',
    marginVertical: 20,
    letterSpacing: 10,
    paddingBottom: 5,
  },
  verifyBtn: {
    backgroundColor: '#800000',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  verifyText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  taskLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'gray',
    marginBottom: 8,
    marginLeft: 4,
  }
});
