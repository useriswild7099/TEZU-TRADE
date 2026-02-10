/**
 * localizedPhrases.ts
 * A collection of 100+ wits, localized, and Tezpur-specific phrases 
 * to give the app its unique Tu-Trade personality.
 */

export const LOCAL_PHRASES = {
  loading: [
    "Walking from KBR to Patkai...",
    "Waiting for the Power Cut to end...",
    "Loading faster than a cycle downhill from the Admin building.",
    "Catching the 9:00 AM bus... (almost missed it).",
    "Boiling water in a hostel kettle... please wait.",
    "Searching for items like a fresher searching for their department.",
    "Polishing the UI like the shoes on Convocation day.",
    "Syncing data faster than hostel gossip.",
    "Waiting for the mess bell to ring.",
    "Buffering... as slow as the Wi-Fi during a storm.",
    "Taking a shortcut through the medicinal garden.",
    "Finding deals in the corners of Napam.",
    "Refreshing like the breeze at the Tezpur Ghat.",
    "Waking up for an 8:00 AM lab...",
    "Loading your future favorite cycle."
  ],
  marketing: [
    "Sell it before you graduate.",
    "One man's 'Final Year junk' is another man's 'Fresher treasure.'",
    "Don't take it home, sell it here!",
    "Your kettle deserves a new hostel.",
    "Pricing so low, even the mess food feels expensive.",
    "Negotiation is an art; practice it here.",
    "Pass the torch (and the mattress).",
    "Declutter your room, fill your wallet.",
    "From Dhansiri to Kopili, we’ve got it all.",
    "Listing faster than a 'Mass Bunk' plan.",
    "Get it before the Senior leaves!",
    "Why buy new when you can buy 'TU-Verified'?",
    "Trade your drafter; your engineering days are over.",
    "A second-hand book with first-class notes.",
    "Your cycle is waiting for its next adventure."
  ],
  runner: [
    "The 'Lazy Student's' Best Friend.",
    "Why walk when a Runner can?",
    "Our Runners know the shortcuts you don't.",
    "From North Campus to South Campus in a flash.",
    "The only thing faster than our Runners is the mess queue.",
    "Earn while you learn (and burn calories).",
    "Bicycle-powered deliveries.",
    "Your item is on its way (and the Runner isn't even tired).",
    "Skipping the walk, not the deal.",
    "The ultimate campus side-hustle.",
    "Middlemen who actually make life easier.",
    "Delivery so fast, it’ll beat the 10 PM hostel deadline.",
    "No shipping, just 'Cycling.'",
    "A Runner is just a student with a mission.",
    "Fuelled by Koka’s Chai and determination."
  ],
  success: {
    dealClosed: "Success: Deal closed! Now go get some Momos at the ShopCom.",
    itemLive: "Success: Your item is live! Higher than the Water Tank.",
    payment: "Success: Payment received. Pocket money +100!",
    delivery: "Success: Delivery completed! Give that Runner a 5-star rating.",
    verified: "Success: Profile verified. Welcome to the TU Inner Circle."
  },
  error: {
    quiet: "Error: Oops! Even the Library is quieter than this error.",
    cable: "Error: Connection lost. Did a monkey pull the LAN cable?",
    exam: "Error: Something went wrong. Like a failed Internal Exam.",
    lost: "Error: Item not found. Did it get lost in the SoE building?",
    domain: "Error: Access Denied. You need that @tezu.ac.in magic."
  },
  slogans: [
    "Tezu-Trade: By the Students, For the Students.",
    "Don't let your stuff rot in the hostel trunk.",
    "The heartbeat of Napam commerce.",
    "From Lab Coats to Laptops.",
    "Built in TU, for TU.",
    "Your one-stop shop for 'Campus Survival.'",
    "Why OLX when you have Tezu-Trade?",
    "Making student life affordable, one deal at a time.",
    "The smart way to 'Hand-me-down.'",
    "Join the 4,000+ strong trade network.",
    "Your room is small; sell the extra stuff!",
    "Connect. Trade. Repeat.",
    "The official unofficial marketplace of Tezpur University.",
    "Empowering the TU economy.",
    "Say goodbye to cluttered WhatsApp groups."
  ],
  categories: {
    cycle: "The Pedal Hub",
    books: "The Scholar's Shelf",
    appliances: "Hostel Hacks",
    electronics: "The Tech Lab",
    clothing: "Convocation Corner",
    other: "The 'Last Minute' Store",
    legacy: "Seniors' Legacy",
    fresher: "Freshers' Essentials",
    lab: "The Lab Rat Section",
    music: "The Music Room"
  },
  gems: [
    "Works better than the Library AC.",
    "More reliable than a Friday afternoon class.",
    "Clearer than the view from the Brahmaputra bridge.",
    "Stronger than the smell of the Bio-Tech labs.",
    "As famous as the 'Pink' hostel.",
    "Easier than getting a signature from the HOD.",
    "Faster than the run to the mess when there's Paneer.",
    "Your pocket's best friend during Festivanza.",
    "The only thing more 'TU' is the clock tower."
  ]
};

export const getRandomPhrase = (category: keyof typeof LOCAL_PHRASES) => {
  const list = LOCAL_PHRASES[category];
  if (Array.isArray(list)) {
    return list[Math.floor(Math.random() * list.length)];
  }
  return "";
};
