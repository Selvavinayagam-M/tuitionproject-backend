const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const verifyData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB Atlas...');
        console.log('Database Name:', mongoose.connection.name);
        console.log('Host:', mongoose.connection.host);

        const collections = await mongoose.connection.db.listCollections().toArray();

        console.log('\n--- Collection Stats ---');
        for (let col of collections) {
            const count = await mongoose.connection.db.collection(col.name).countDocuments();
            console.log(`${col.name}: ${count} documents`);
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

verifyData();
