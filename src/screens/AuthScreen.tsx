import React, { useState } from 'react';
import { CONFIG } from '../config';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, Alert, KeyboardAvoidingView, Platform, ActivityIndicator, Dimensions } from 'react-native';
import { Mail, ShieldCheck, GraduationCap, Building, Phone, ArrowRight, CheckCircle2 } from 'lucide-react-native';
import { DataService } from '../utils/dataService';
import { getRandomPhrase } from '../utils/localizedPhrases';

const { width } = Dimensions.get('window');

export const AuthScreen = ({ onLogin, theme }: { onLogin: (userData: any) => void, theme: any }) => {
  const [email, setEmail] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({ name: '', rollNo: '', phone: '', hostel: 'Nilachal' });

  const hostels = CONFIG.CAMPUS.HOSTELS;

  const handleLogin = async () => {
    const sanitizedEmail = email.trim().toLowerCase();
    if (!sanitizedEmail.endsWith('@tezu.ac.in')) {
      Alert.alert('Restricted Access', 'Registration is only allowed for the @tezu.ac.in domain.');
      return;
    }
    
    setEmail(sanitizedEmail); // Store sanitized version
    
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsVerifying(true);
    }, 1200);
  };

  const finalizeProfile = async () => {
    if (!profile.name || !profile.rollNo) {
      Alert.alert('Required Info', 'Please provide your name and roll number.');
      return;
    }

    setLoading(true);
    try {
      const sanitizedEmail = email.trim().toLowerCase();
      const userData = await DataService.register({
        email: sanitizedEmail,
        name: profile.name,
        rollNo: profile.rollNo,
        hostel: profile.hostel,
        phone: profile.phone
      });

      if (!userData || !userData._id) throw new Error('Authentication failed');
      onLogin({ ...userData, id: userData._id });
    } catch (e: any) {
      console.error('Registration Client Error:', e);
      Alert.alert('Error', `Could not create profile: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.bg }]}
    >
      <View style={styles.content}>
        <View style={styles.headerSection}>
          <View style={[styles.glow, { backgroundColor: '#80000033' }]} />
          <Text style={styles.brandTitle}>TezuTrade</Text>
          <Text style={styles.brandTagline}>{getRandomPhrase('slogans')}</Text>
        </View>

        {!isVerifying ? (
          <View style={styles.formContainer}>
            <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Welcome Back</Text>
              <Text style={[styles.cardSubtitle, { color: theme.subText }]}>Enter your institutional email to get started</Text>
              
              <View style={[styles.inputGroup, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Mail size={20} color={theme.subText} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="name@tezu.ac.in"
                  placeholderTextColor={theme.subText}
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <TouchableOpacity 
                style={[styles.primaryBtn, { opacity: loading ? 0.7 : 1 }]} 
                onPress={handleLogin} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>Continue</Text>
                    <ArrowRight size={18} color="#FFF" style={{ marginLeft: 8 }} />
                  </>
                )}
              </TouchableOpacity>
            </View>
            <View style={styles.footerInfo}>
              <ShieldCheck size={14} color={theme.subText} />
              <Text style={[styles.footerText, { color: theme.subText }]}>Verified academic members only</Text>
            </View>
          </View>
        ) : (
          <View style={styles.formContainer}>
            <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Complete Profile</Text>
              <Text style={[styles.cardSubtitle, { color: theme.subText }]}>Help us build a trusted campus community</Text>
              
              <View style={[styles.inputGroup, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <GraduationCap size={20} color={theme.subText} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Full Name"
                  placeholderTextColor={theme.subText}
                  value={profile.name}
                  onChangeText={(v) => setProfile({...profile, name: v})}
                />
              </View>

              <View style={[styles.inputGroup, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Building size={20} color={theme.subText} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Roll No (e.g. CSB22001)"
                  placeholderTextColor={theme.subText}
                  autoCapitalize="characters"
                  value={profile.rollNo}
                  onChangeText={(v) => setProfile({...profile, rollNo: v})}
                />
              </View>

              <View style={[styles.inputGroup, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                <Phone size={20} color={theme.subText} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Mobile Number"
                  placeholderTextColor={theme.subText}
                  value={profile.phone}
                  onChangeText={(text) => setProfile({ ...profile, phone: text })}
                  keyboardType="phone-pad"
                />
              </View>

              <Text style={[styles.label, { color: theme.text }]}>Select Hostel</Text>
              <View style={styles.hostelGrid}>
                {hostels.map(h => (
                  <TouchableOpacity 
                    key={h} 
                    style={[
                      styles.hostelChip, 
                      { borderColor: theme.border },
                      profile.hostel === h && styles.activeHostel
                    ]}
                    onPress={() => setProfile({...profile, hostel: h})}
                  >
                    <Text style={[
                      styles.hostelText, 
                      { color: theme.subText },
                      profile.hostel === h && styles.activeHostelText
                    ]}>{h}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity 
                style={styles.primaryBtn} 
                onPress={finalizeProfile} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Start Trading</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  headerSection: { alignItems: 'center', marginBottom: 40 },
  glow: { position: 'absolute', width: 200, height: 200, borderRadius: 100, top: -50, zIndex: -1 },
  brandTitle: { fontSize: 40, fontWeight: '900', color: '#800000', letterSpacing: -1 },
  brandTagline: { fontSize: 16, color: 'gray', fontWeight: '500', marginTop: 4 },
  formContainer: { width: '100%' },
  card: { padding: 24, borderRadius: 24, borderWidth: 1, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
  cardTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  cardSubtitle: { fontSize: 14, marginBottom: 24, lineHeight: 20 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 56, borderRadius: 16, borderWidth: 1, marginBottom: 16 },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 15, fontWeight: '500' },
  label: { fontSize: 13, fontWeight: 'bold', marginBottom: 12, marginTop: 8 },
  hostelGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 },
  hostelChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1, marginRight: 8, marginBottom: 8 },
  activeHostel: { backgroundColor: '#800000', borderColor: '#800000' },
  hostelText: { fontSize: 12, fontWeight: '600' },
  activeHostelText: { color: '#FFF' },
  primaryBtn: { backgroundColor: '#800000', height: 56, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#800000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  primaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  footerInfo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 12, marginLeft: 6, fontWeight: '500' }
});
