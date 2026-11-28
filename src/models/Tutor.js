const { Schema, model } = require('mongoose');

const tutorSchema = new Schema(
  {
    nome: { type: String, required: [true, 'Informe o nome.'], trim: true },
    telefone: { type: String, required: [true, 'Informe o telefone.'], trim: true },
    email: { type: String, trim: true, lowercase: true },
    endereco: { type: String, trim: true },
    ativo: { type: Boolean, required: true, default: true }
  },
  { timestamps: true }
);

module.exports = model('Tutor', tutorSchema, 'tutores');
