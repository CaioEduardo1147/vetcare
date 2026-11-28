const router = require('express').Router();
const Animal = require('../models/Animal');
const Tutor = require('../models/Tutor');
const Consulta = require('../models/Consulta');
const { assincrono, contem, texto, mensagensDeErro } = require('../utils/helpers');

const lerFormulario = (body) => ({
  nome: body.nome,
  especie: body.especie,
  raca: body.raca,
  dataNascimento: body.dataNascimento || null,
  tutorId: body.tutorId || null
});

// O formulário precisa da lista de tutores para o campo de seleção
const mostrarFormulario = async (res, animal, erros = []) => {
  const tutores = await Tutor.find().sort({ nome: 1 });
  res.status(erros.length ? 400 : 200).render('animais/form', {
    titulo: animal._id ? 'Editar animal' : 'Novo animal', animal, tutores, erros
  });
};

// Confere as regras do Schema e se o tutor escolhido existe
const validar = async (dados) => {
  const erro = new Animal(dados).validateSync();
  if (erro) return mensagensDeErro(erro);
  if (!(await Tutor.exists({ _id: dados.tutorId }))) return ['Tutor não encontrado.'];
  return [];
};

router.get('/', assincrono(async (req, res) => {
  const busca = texto(req.query.busca);
  let filtro = {};
  if (busca) {
    // Pesquisa por nome do tutor: primeiro busca os IDs dos tutores
    const idsTutores = await Tutor.find({ nome: contem(busca) }).distinct('_id');
    filtro = {
      $or: [{ nome: contem(busca) }, { especie: contem(busca) }, { tutorId: { $in: idsTutores } }]
    };
  }
  const animais = await Animal.find(filtro).sort({ nome: 1 }).populate('tutorId', 'nome');
  res.render('animais/lista', { titulo: 'Animais', animais, busca });
}));

router.get('/novo', assincrono(async (req, res) => mostrarFormulario(res, {})));

router.post('/', assincrono(async (req, res) => {
  const dados = lerFormulario(req.body);
  const erros = await validar(dados);
  if (erros.length) return mostrarFormulario(res, dados, erros);
  await Animal.create(dados);
  res.redirect('/animais?sucesso=Animal cadastrado.');
}));

router.get('/:id', assincrono(async (req, res, next) => {
  const animal = await Animal.findById(req.params.id).populate('tutorId');
  if (!animal) return next();
  const consultas = await Consulta.find({ animalId: animal._id }).sort({ dataHora: -1 });
  res.render('animais/detalhes', { titulo: animal.nome, animal, consultas });
}));

router.get('/:id/editar', assincrono(async (req, res, next) => {
  const animal = await Animal.findById(req.params.id);
  if (!animal) return next();
  await mostrarFormulario(res, animal);
}));

router.put('/:id', assincrono(async (req, res, next) => {
  const dados = lerFormulario(req.body);
  const erros = await validar(dados);
  if (erros.length) return mostrarFormulario(res, { ...dados, _id: req.params.id }, erros);
  const animal = await Animal.findByIdAndUpdate(req.params.id, dados, { runValidators: true });
  if (!animal) return next();
  res.redirect('/animais?sucesso=Animal atualizado.');
}));

router.delete('/:id', assincrono(async (req, res) => {
  if (await Consulta.exists({ animalId: req.params.id })) {
    return res.redirect('/animais?aviso=Este animal possui consultas registradas e não pode ser excluído.');
  }
  await Animal.findByIdAndDelete(req.params.id);
  res.redirect('/animais?sucesso=Animal excluído.');
}));

module.exports = router;
