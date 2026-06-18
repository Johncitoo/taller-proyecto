const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.development' });

const uri = process.env.URI_MONGODB;
if (!uri) {
  throw new Error('URI_MONGODB no está configurada.');
}

console.log('Probando conexión a MongoDB...');
mongoose.connect(uri, {
  dbName: process.env.MONGODB_DB_NAME || 'test',
  serverSelectionTimeoutMS: 10000,
  tlsAllowInvalidCertificates:
    process.env.MONGODB_TLS_ALLOW_INVALID_CERTIFICATES === 'true',
})
  .then(() => {
    console.log(`Conexión exitosa a la base ${mongoose.connection.db.databaseName}.`);
    process.exit(0);
  })
  .catch(err => {
    console.error('Falló la conexión:');
    console.error(err);
    process.exit(1);
  });
