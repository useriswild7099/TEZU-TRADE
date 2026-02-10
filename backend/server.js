const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

app.use(cors());
app.use(helmet());
app.use(express.json());

// Rate Limiting: 100 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please slow down.' }
});
app.use('/api/', limiter);

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tezu_trade_db';
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// --- MODELS ---

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  phone: String,
  rollNo: String,
  hostel: String,
  trustScore: { type: Number, default: 5.0 },
  earnings: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);

const ListingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: Number,
  category: String,
  description: String,
  image_url: String, // Primary image
  image_urls: [String], // Array of all images
  hostel: String,
  seller_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  buyer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  runner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['Available', 'Sold', 'Awaiting Pickup', 'In-Transit', 'Delivered'], default: 'Available' },
  delivery_type: { type: String, enum: ['Self-Pickup', 'Runner'], default: 'Self-Pickup' },
  is_urgent: { type: Boolean, default: false },
  pickup_otp: String,
  delivery_otp: String,
  createdAt: { type: Date, default: Date.now }
});
const Listing = mongoose.model('Listing', ListingSchema);

const OfferSchema = new mongoose.Schema({
  listing_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
  buyer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: Number,
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});
const Offer = mongoose.model('Offer', OfferSchema);

const ReviewSchema = new mongoose.Schema({
  reviewer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewee_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: Number,
  comment: String,
  createdAt: { type: Date, default: Date.now }
});
const Review = mongoose.model('Review', ReviewSchema);

const MessageSchema = new mongoose.Schema({
  buyer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  runner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  buyer_room_no: String,
  delivery_type: { type: String, enum: ['Self-Pickup', 'Runner'], default: 'Self-Pickup' },
  pickup_otp: String,
  delivery_otp: String,
  is_urgent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
const Message = mongoose.model('Message', MessageSchema);


// --- INDEXES FOR SCALING (1000+ Users) ---
UserSchema.index({ email: 1 });
ListingSchema.index({ status: 1, delivery_type: 1 });
ListingSchema.index({ seller_id: 1 });
ListingSchema.index({ is_urgent: -1, createdAt: -1 });
OfferSchema.index({ listing_id: 1, buyer_id: 1 });


// --- ROUTES ---

// Auth
app.post('/api/auth/login', async (req, res) => {
  const { email } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  console.log('--- Register Request ---');
  let { email, name, rollNo, hostel, phone } = req.body;
  email = email?.trim().toLowerCase();
  
  if (!email || !email.endsWith('@tezu.ac.in')) {
    console.warn('Register Rejection: Invalid email domain', email);
    return res.status(403).json({ message: 'Only @tezu.ac.in emails allowed' });
  }
  try {
    let user = await User.findOne({ email });
    if (user) {
      // For demo, just update
      user.name = name;
      user.rollNo = rollNo;
      user.hostel = hostel;
      user.phone = phone;
      await user.save();
    } else {
      user = new User({ email, name, rollNo, hostel, phone });
      await user.save();
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listings
app.get('/api/listings', async (req, res) => {
  const { category, q, minPrice, maxPrice } = req.query;
  let filter = {};
  if (category && category !== 'All') filter.category = category;
  if (q) filter.title = { $regex: q, $options: 'i' };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  try {
    const listings = await Listing.find(filter).sort({ is_urgent: -1, createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/listings/my/:userId', async (req, res) => {
  try {
    const listings = await Listing.find({ seller_id: req.params.userId });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/listings/bought/:userId', async (req, res) => {
  try {
    const listings = await Listing.find({ buyer_id: req.params.userId, status: 'Sold' });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/api/listings', async (req, res) => {
  try {
    const { image_url, ...rest } = req.body;
    let final_image_url = image_url;

    // If image_url is a base64 string, upload to Cloudinary
    if (image_url && image_url.startsWith('data:image')) {
      const uploadRes = await cloudinary.uploader.upload(image_url, {
        folder: 'tezu_trade_listings',
        resource_type: 'image'
      });
      final_image_url = uploadRes.secure_url;
    }

    const listing = new Listing({ ...rest, image_url: final_image_url, createdAt: new Date() });
    await listing.save();
    res.json(listing);
  } catch (err) {
    console.error('Listing Upload Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- REPORTING SYSTEM (Discord Webhook) ---
app.post('/api/listings/report', async (req, res) => {
  const { listingId, reason, userId } = req.body;
  const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK_URL;

  if (!DISCORD_WEBHOOK) {
    console.warn('Discord Webhook not configured, report skipped.');
    return res.json({ success: true, message: 'Reported locally' });
  }

  try {
    const listing = await Listing.findById(listingId);
    const user = await User.findById(userId);

    await fetch(DISCORD_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title: "🚨 ITEM REPORTED",
          color: 15158332,
          fields: [
            { name: "Item", value: listing?.title || listingId },
            { name: "Reason", value: reason },
            { name: "Reported By", value: user?.email || userId }
          ],
          timestamp: new Date().toISOString()
        }]
      })
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/listings/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('seller_id', 'name hostel trustScore');
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/listings/:id/buy', async (req, res) => {
  const { buyer_id, delivery_type, room_number } = req.body;
  try {
    const delivery_otp = delivery_type === 'Self-Pickup' 
      ? Math.floor(1000 + Math.random() * 9000).toString() 
      : null;

    const listing = await Listing.findByIdAndUpdate(req.params.id, {
      buyer_id,
      delivery_type,
      buyer_room_no: room_number,
      status: 'Sold',
      delivery_otp // For Self-Pickup, this is generated now. For Runner, it's generated at pickup.
    }, { new: true });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bidding
app.post('/api/offers', async (req, res) => {
  try {
    const offer = new Offer(req.body);
    await offer.save();
    res.json(offer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/offers/seller/:userId', async (req, res) => {
  try {
    const listings = await Listing.find({ seller_id: req.params.userId }).select('_id');
    const listingIds = listings.map(l => l._id);
    const offers = await Offer.find({ listing_id: { $in: listingIds } })
      .populate('buyer_id', 'name phone')
      .populate('listing_id', 'title');
    res.json(offers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/offers/listing/:listingId', async (req, res) => {
  try {
    const offers = await Offer.find({ listing_id: req.params.listingId })
      .populate('buyer_id', 'name hostel trustScore');
    res.json(offers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/offers/:id', async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(offer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Runner Flow
app.get('/api/gigs', async (req, res) => {
  try {
    const gigs = await Listing.find({ 
      status: 'Sold', 
      delivery_type: 'Runner', 
      runner_id: null 
    });
    res.json(gigs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/listings/:id/accept-gig', async (req, res) => {
  try {
    const pickup_otp = Math.floor(1000 + Math.random() * 9000).toString();
    const listing = await Listing.findByIdAndUpdate(req.params.id, {
      runner_id: req.body.runner_id,
      status: 'Awaiting Pickup',
      pickup_otp
    }, { new: true });
    res.json({ listing, pickup_otp });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/listings/:id/verify-pickup', async (req, res) => {
  const { otp } = req.body;
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing || listing.pickup_otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    const delivery_otp = Math.floor(1000 + Math.random() * 9000).toString();
    listing.status = 'In-Transit';
    listing.delivery_otp = delivery_otp;
    await listing.save();
    res.json({ message: 'Pickup Verified', delivery_otp });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/listings/:id/verify-delivery', async (req, res) => {
  const { otp } = req.body;
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing || listing.delivery_otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    listing.status = 'Delivered';
    await listing.save();

    // Update Runner Earnings
    if (listing.runner_id) {
      const payout = Math.max(15, listing.price * 0.05); // Simulated commision
      await User.findByIdAndUpdate(listing.runner_id, { $inc: { earnings: payout } });
    }

    res.json({ message: 'Delivery Complete' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Chat Routes
app.get('/api/chat/messages', async (req, res) => {
  const { u1, u2, listingId } = req.query;
  try {
    const msgs = await Message.find({
      listing_id: listingId,
      $or: [
        { sender_id: u1, receiver_id: u2 },
        { sender_id: u2, receiver_id: u1 }
      ]
    }).sort({ createdAt: 1 });
    res.json(msgs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/chat/conversations/:userId', async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.params.userId);
    const conversations = await Message.aggregate([
      { 
        $match: { 
          $or: [{ sender_id: userId }, { receiver_id: userId }] 
        } 
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [
              { $gt: ["$sender_id", "$receiver_id"] },
              { s: "$sender_id", r: "$receiver_id", l: "$listing_id" },
              { s: "$receiver_id", r: "$sender_id", l: "$listing_id" }
            ]
          },
          lastText: { $first: "$text" },
          lastDate: { $first: "$createdAt" },
          otherUserId: { 
            $first: {
              $cond: [
                { $eq: ["$sender_id", userId] },
                "$receiver_id",
                "$sender_id"
              ]
            }
          },
          listingId: { $first: "$listing_id" }
        }
      }
    ]);

    // Populate listing and other user info
    const populated = await Promise.all(conversations.map(async (c) => {
      const otherUser = await User.findById(c.otherUserId).select('name');
      const listing = await Listing.findById(c.listingId).select('title image_url price');
      return { ...c, otherUser, listing };
    }));

    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chat/messages', async (req, res) => {
  try {
    const msg = new Message(req.body);
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Review Routes
app.post('/api/reviews', async (req, res) => {
  try {
    const review = new Review(req.body);
    await review.save();
    
    // Recalculate Trust Score
    const reviews = await Review.find({ reviewee_id: req.body.reviewee_id });
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    await User.findByIdAndUpdate(req.body.reviewee_id, { trustScore: avg.toFixed(1) });
    
    res.json(review);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/users/:id/rating', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('trustScore');
    res.json({ rating: user.trustScore });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
