const { Schema, model } = require('mongoose');

const SITUACOES = ['Agendada', 'Realizada', 'Cancelada'];

const consultaSchema = new Schema(
  {
    animalId: { type: Schema.Types.ObjectId, ref: 'Animal', required: [true, 'Selecione o animal.'] },
    dataHora: { type: Date, required: [true, 'Informe a data e a hora.'] },
    motivo: { type: String, required: [true, 'Informe o motivo.'], trim: true },
    veterinario: { type: String, required: [true, 'Informe o veterinário.'], trim: true },
    situacao: {
      type: String,
      required: true,
      enum: { values: SITUACOES, message: 'Situação inválida.' },
      default: 'Agendada'
    }
  },
  { timestamps: true }
);

const Consulta = model('Consulta', consultaSchema, 'consultas');
Consulta.SITUACOES = SITUACOES;
module.exports = Consulta;
