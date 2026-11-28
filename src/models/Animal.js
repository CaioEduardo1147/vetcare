const { Schema, model } = require('mongoose');

const animalSchema = new Schema(
  {
    nome: { type: String, required: [true, 'Informe o nome.'], trim: true },
    especie: { type: String, required: [true, 'Informe a espécie.'], trim: true },
    raca: { type: String, trim: true },
    dataNascimento: { type: Date },
    tutorId: { type: Schema.Types.ObjectId, ref: 'Tutor', required: [true, 'Selecione o tutor.'] }
  },
  { timestamps: true }
);

module.exports = model('Animal', animalSchema, 'animais');
