export const CONFIG = {
  // Using LAN IP for mobile accessibility (Expo Go)
  // Update this to your local machine IP
  // API_URL: 'http://10.55.19.156:5000/api', // Local Development
  API_URL: 'https://tezu-trade-backend.onrender.com/api', 

  
  CAMPUS: {
    NAME: 'Tezpur University',
    DOMAIN: 'tezu.ac.in',
    HOSTELS: ['Nilachal', 'Kanchanjunga', 'Patkai', 'Saraighat', 'Dhansiri', 'Subansiri', 'Kopili', 'Bordoichila', 'Charaideo'],
    CATEGORIES: ['All', 'Electronics', 'Books', 'Cycles', 'Furniture', 'Hostel Gear', 'Others']
  },
  
  FEES: {
    PLATFORM_FEE: 5,
    RUNNER_COMMISSION_PCT: 0.10, // 10%
    MIN_RUNNER_PAYOUT: 15
  }
};
