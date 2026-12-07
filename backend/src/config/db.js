const dns = require('dns');
const mongoose = require('mongoose');

const isSrvDnsError = (err) => {
  const msg = err?.message || '';
  return (
    err?.code === 'ESERVFAIL' ||
    err?.code === 'ETIMEOUT' ||
    /query(?:Txt|Srv)/i.test(msg)
  );
};

const connectDB = async () => {
  const mongoUrl = process.env.MONGODB_URL;
  if (!mongoUrl) {
    throw new Error('MONGODB_URL environment variable is required');
  }

  const clientOptions = {
    serverApi: { version: '1', strict: false, deprecationErrors: true },
    serverSelectionTimeoutMS: 10000,
  };

  try {
    await mongoose.connect(mongoUrl, clientOptions);
    console.log('MongoDB connected successfully');
  } catch (err) {
    if (!isSrvDnsError(err)) {
      throw err;
    }
    console.warn(
      `MongoDB SRV DNS lookup failed (${err.message}); retrying with public DNS fallback...`
    );
    dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
    await mongoose.connect(mongoUrl, clientOptions);
    console.log('MongoDB connected successfully');
  }
};

module.exports = connectDB;
