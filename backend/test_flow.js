const http = require('http');

const sellerId = '698b09b0fffc8c25189f1c49';
const buyerId = '698b09b0fffc8c25189f1c4a';

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          console.error('JSON Parse Error. Raw Body:', body);
          reject(e);
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function testFlow() {
  console.log('--- 1. Posting Listing ---');
  const listing = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/listings',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    title: 'Giant Mountain Bike',
    price: 4500,
    category: 'Cycles',
    hostel: 'Nilachal',
    seller_id: sellerId,
    is_urgent: true
  });
  console.log('Posted Listing ID:', listing._id);

  console.log('--- 2. Buying Listing (Runner Mode) ---');
  const boughtListing = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/listings/${listing._id}/buy`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    buyer_id: buyerId,
    delivery_type: 'Runner'
  });
  console.log('Bought Listing Status:', boughtListing.status);
  console.log('Delivery Type:', boughtListing.delivery_type);

  console.log('--- 3. Verifying Gig Board ---');
  const gigs = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/gigs',
    method: 'GET'
  });
  console.log('Total Available Gigs:', gigs.length);
  const myGig = gigs.find(g => g._id === listing._id);
  console.log('My Gig found on Board:', !!myGig);
  
  if (myGig) {
    console.log('SUCCESS: All systems operational! Listing is on the Gig Board.');
  } else {
    console.log('FAILURE: Listing not found on Gig Board.');
  }
}

testFlow().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
