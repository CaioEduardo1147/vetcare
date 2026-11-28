const router = require('express').Router();
const Consulta = require('../models/Consulta');
const Animal = require('../models/Animal');
const { assincrono, contem, texto, lerDataHora, intervaloDoDia, mensagensDeErro } = require('../utils/helpers');

const lerFormulario = (body) => ({
  animalId: body.animalId || null,
  dataHora: lerDataHora(body.dataHora),
  motivo: body.motivo,
  veterinario: body.veterinario,
  situacao: body.situacao
});

const mostrarFormulario = async (res, consulta, erros = []) => {
  const animais = await Animal.find().sort({ nome: 1 }).populate('tutorId', 'nome');
  res.status(erros.length ? 400 : 200).render('consultas/form', {
    titulo: consulta._id ? 'Editar consulta' : 'Nova consulta',
    consulta, animais, situacoes: Consulta.SITUACOES, erros
  });
};

const validar = async (dados) => {
  const erro = new Consulta(dados).validateSync();
  if (erro) return mensagensDeErro(erro);
  if (!(await Animal.exists({ _id: dados.animalId }))) return ['Animal não encontrado.'];
  return [];
};

// Listagem com filtros combinados: animal, veterinário, data e situação
router.get('/', assincrono(async (req, res) => {
  const filtros = {
    animal: texto(req.query.animal),
    veterinario: texto(req.query.veterinario),
    data: texto(req.query.data),
    situacao: texto(req.query.situacao)
  };
  const consulta = {};
  if (filtros.animal) {
    consulta.animalId = { $in: await Animal.find({ nome: contem(filtros.animal) }).distinct('_id') };
  }
  if (filtros.veterinario) consulta.veterinario = contem(filtros.veterinario);
  if (filtros.data && intervaloDoDia(filtros.data)) consulta.dataHora = intervaloDoDia(filtros.data);
  if (filtros.situacao) consulta.situacao = filtros.situacao;

  const consultas = await Consulta.find(consulta).sort({ dataHora: -1 }).populate('animalId', 'nome');
  res.render('consultas/lista', {
    titulo: 'Consultas', consultas, filtros, situacoes: Consulta.SITUACOES
  });
}));

router.get('/novo', assincrono(async (req, res) => mostrarFormulario(res, { situacao: 'Agendada' })));

router.post('/', assincrono(async (req, res) => {
  const dados = lerFormulario(req.body);
  const erros = await validar(dados);
  if (erros.length) return mostrarFormulario(res, dados, erros);
  await Consulta.create(dados);
  res.redirect('/consultas?sucesso=Consulta cadastrada.');
}));

router.get('/:id', assincrono(async (req, res, next) => {
  const consulta = await Consulta.findById(req.params.id)
    .populate({ path: 'animalId', populate: { path: 'tutorId' } });
  if (!consulta) return next();
  res.render('consultas/detalhes', { titulo: 'Detalhes da consulta', consulta });
}));

router.get('/:id/editar', assincrono(async (req, res, next) => {
  const consulta = await Consulta.findById(req.params.id);
  if (!consulta) return next();
  await mostrarFormulario(res, consulta);
}));

router.put('/:id', assincrono(async (req, res, next) => {
  const dados = lerFormulario(req.body);
  const erros = await validar(dados);
  if (erros.length) return mostrarFormulario(res, { ...dados, _id: req.params.id }, erros);
  const consulta = await Consulta.findByIdAndUpdate(req.params.id, dados, { runValidators: true });
  if (!consulta) return next();
  res.redirect('/consultas?sucesso=Consulta atualizada.');
}));

router.delete('/:id', assincrono(async (req, res) => {
  await Consulta.findByIdAndDelete(req.params.id);
  res.redirect('/consultas?sucesso=Consulta excluída.');
}));

module.exports = router;
