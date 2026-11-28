require('dotenv').config();
const app = require('./src/app');
const conectarBanco = require('./src/config/database');

const PORT = process.env.PORT || 3000;

conectarBanco()
  .then(() => app.listen(PORT, () => console.log(`VetCare rodando na porta ${PORT}`)))
  .catch((erro) => {
    console.error('Erro ao conectar ao MongoDB:', erro.message);
    process.exit(1);
  });
