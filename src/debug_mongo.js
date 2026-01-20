const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const uri = process.env.MONGO_URI;

console.log('--- MongoDB Debug Script ---');
console.log(`1. Checking MONGO_URI from .env...`);
if (!uri) {
    console.error('❌ ERROR: MONGO_URI is missing in .env file!');
    process.exit(1);
}

// Mask password for display
// Handles standard mongodb://user:pass@host format
const maskedUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
console.log(`   URI Found: ${maskedUri}`);

if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
    console.warn('⚠️  WARNING: You are using a LOCALHOST connection string:');
    console.warn(`   "${uri}"`);
    console.warn('   If you expect to see data in MongoDB Atlas (Cloud), you must update MONGO_URI in .env');
} else {
    console.log('✅ URI looks like a remote connection (Atlas).');
}

const run = async () => {
    try {
        console.log('\n2. Attempting to connect to MongoDB...');
        // Set short timeout for testing
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log('✅ Connected successfully!');

        // Define a simple independent schema for testing
        // Using a unique collection name to avoid conflicts
        const TestSchema = new mongoose.Schema({
            name: String,
            testId: String,
            createdAt: { type: Date, default: Date.now }
        });
        // Mongoose pluralizes this to '__debug_test_items'
        const TestModel = mongoose.models.__Debug_Test_Item || mongoose.model('__Debug_Test_Item', TestSchema);

        console.log('\n3. Attempting to insert a test document...');
        const doc = await TestModel.create({
            name: 'Debug Test Entry',
            testId: `test-${Date.now()}`
        });
        console.log('✅ Document inserted successfully!');
        console.log('   Document ID:', doc._id);
        console.log('   Collection Name: __debug_test_items');

        console.log('\n4. Verifying document existence...');
        const found = await TestModel.findById(doc._id);
        if (found) {
            console.log('✅ Verified! Document found in database.');
        } else {
            console.error('❌ ERROR: Document was created but could not be found immediately.');
        }

        console.log('\n5. Cleaning up...');
        await TestModel.findByIdAndDelete(doc._id);
        console.log('✅ Cleanup complete.');

    } catch (err) {
        console.error('\n❌ ERROR OCCURRED:');
        console.error(err.message);
        if (err.name === 'MongooseServerSelectionError') {
            console.error('\nPOSSIBLE CAUSES:');
            console.error('- IP Address not whitelisted in MongoDB Atlas (Network Access tab)');
            console.error('- Incorrect Username/Password in URI');
            console.error('- Firewall issues');
        }
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
        process.exit();
    }
};

run();
