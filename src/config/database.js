const mongoose = require('mongoose');

module.exports = function conectarBanco() {
  if (!process.env.MONGODB_URI) {
    return Promise.reject(new Error('Defina a variável MONGODB_URI (veja .env.example).'));
  }
  return mongoose.connect(process.env.MONGODB_URI);
};
