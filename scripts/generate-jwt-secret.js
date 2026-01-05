// Quick script to generate a secure JWT_SECRET
// Run with: node scripts/generate-jwt-secret.js

const crypto = require('crypto');

// Generate a random 64-byte (512-bit) secret and convert to base64
const secret = crypto.randomBytes(64).toString('base64');

console.log('Generated JWT_SECRET:');
console.log(secret);
console.log('\nAdd this to your backend/.env file:');
console.log(`JWT_SECRET=${secret}`);

