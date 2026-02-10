import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ShoppingBag, Target, PlusCircle, MessageCircle, User } from 'lucide-react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet, View, Text, useColorScheme } from 'react-native';
import { DataService } from './src/utils/dataService';
import { MarketScreen } from './src/screens/MarketScreen';
import { GigsScreen } from './src/screens/GigsScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SellScreen } from './src/screens/SellScreen';
import { ProductDetailsScreen } from './src/screens/ProductDetailsScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { ChatListScreen } from './src/screens/ChatListScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Navigation Theme & Constants
const COLORS = {
  maroon: '#800000',
  teal: '#008080',
  yellow: '#FFD700',
  darkBg: '#121212',
  lightBg: '#F8F9FA',
};

const MainTabs = ({ theme, user, onLogout }: any) => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Market') return <ShoppingBag size={size} color={color} />;
          if (route.name === 'Gigs') return <Target size={size} color={color} />;
          if (route.name === 'Sell') return <PlusCircle size={size} color={color} />;
          if (route.name === 'Chats') return <MessageCircle size={size} color={color} />;
          if (route.name === 'Profile') return <User size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.maroon,
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: { backgroundColor: theme.bg, borderTopColor: theme.cardBg }
      })}
    >
      <Tab.Screen name="Market" options={{ title: 'Tezu-Trade' }}>
        {(props) => <MarketScreen {...props} theme={theme} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Gigs" options={{ title: 'Runner Board' }}>
        {(props) => <GigsScreen {...props} theme={theme} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Sell" options={{ title: 'List Item' }}>
        {(props) => <SellScreen {...props} theme={theme} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Chats" options={{ title: 'Messages' }}>
        {(props) => <ChatListScreen {...props} theme={theme} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" options={{ title: 'My Profile' }}>
        {(props) => <ProfileScreen {...props} theme={theme} user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default function App() {
  const systemColorScheme = useColorScheme();
  const [isNightMode, setIsNightMode] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Session Management & Auto-Night Mode
  useEffect(() => {
    const checkTime = () => {
      const hour = new Date().getHours();
      if (hour >= 19 || hour < 6) {
        setIsNightMode(true);
      } else {
        setIsNightMode(false);
      }
    };
    checkTime();
    const interval = setInterval(checkTime, 1000 * 60); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const theme = isNightMode ? darkTheme : lightTheme;

  if (!user) {
    return (
      <SafeAreaProvider>
        <AuthScreen onLogin={setUser} theme={theme} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main">
            {(props: any) => <MainTabs {...props} theme={theme} user={user} onLogout={() => setUser(null)} />}
          </Stack.Screen>
          <Stack.Screen name="ProductDetails">
            {(props: any) => <ProductDetailsScreen {...props} theme={theme} user={user} />}
          </Stack.Screen>
          <Stack.Screen name="Chat">
            {(props: any) => <ChatScreen {...props} theme={theme} user={user} />}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}


const lightTheme = {
  bg: COLORS.lightBg,
  text: '#1A1A1A',
  subText: '#666666',
  cardBg: '#FFFFFF',
  border: '#E5E5E5',
};

const darkTheme = {
  bg: COLORS.darkBg,
  text: '#FFFFFF',
  subText: '#A0A0A0',
  cardBg: '#1E1E1E',
  border: '#2C2C2E',
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
