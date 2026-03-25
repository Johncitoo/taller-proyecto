const mongoose = require('mongoose');

const uri = 'mongodb+srv://cokke:jrg666jrg@cluster0.32bho.mongodb.net/?appName=Cluster0';

console.log('Testing MongoDB connection...');
mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('Connected successfully!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection failed:');
    console.error(err);
    process.exit(1);
  });
