const router = require('express').Router();
const Tutor = require('../models/Tutor');
const Animal = require('../models/Animal');
const { assincrono, contem, texto, mensagensDeErro } = require('../utils/helpers');

// Lê apenas os campos esperados do formulário
const lerFormulario = (body) => ({
  nome: body.nome,
  telefone: body.telefone,
  email: body.email,
  endereco: body.endereco,
  ativo: body.ativo === 'true'
});

const mostrarFormulario = (res, tutor, erros = []) =>
  res.status(erros.length ? 400 : 200).render('tutores/form', {
    titulo: tutor._id ? 'Editar tutor' : 'Novo tutor', tutor, erros
  });

// Listagem e pesquisa
router.get('/', assincrono(async (req, res) => {
  const busca = texto(req.query.busca);
  const filtro = busca
    ? { $or: [{ nome: contem(busca) }, { telefone: contem(busca) }, { email: contem(busca) }] }
    : {};
  const tutores = await Tutor.find(filtro).sort({ nome: 1 });
  res.render('tutores/lista', { titulo: 'Tutores', tutores, busca });
}));

// Cadastro
router.get('/novo', (req, res) => mostrarFormulario(res, { ativo: true }));

router.post('/', assincrono(async (req, res) => {
  const dados = lerFormulario(req.body);
  try {
    await Tutor.create(dados);
    res.redirect('/tutores?sucesso=Tutor cadastrado.');
  } catch (erro) {
    if (erro.name !== 'ValidationError') throw erro;
    mostrarFormulario(res, dados, mensagensDeErro(erro));
  }
}));

// Visualização
router.get('/:id', assincrono(async (req, res, next) => {
  const tutor = await Tutor.findById(req.params.id);
  if (!tutor) return next();
  const animais = await Animal.find({ tutorId: tutor._id }).sort({ nome: 1 });
  res.render('tutores/detalhes', { titulo: tutor.nome, tutor, animais });
}));

// Edição
router.get('/:id/editar', assincrono(async (req, res, next) => {
  const tutor = await Tutor.findById(req.params.id);
  if (!tutor) return next();
  mostrarFormulario(res, tutor);
}));

router.put('/:id', assincrono(async (req, res, next) => {
  const dados = lerFormulario(req.body);
  try {
    const tutor = await Tutor.findByIdAndUpdate(req.params.id, dados, { runValidators: true });
    if (!tutor) return next();
    res.redirect('/tutores?sucesso=Tutor atualizado.');
  } catch (erro) {
    if (erro.name !== 'ValidationError') throw erro;
    mostrarFormulario(res, { ...dados, _id: req.params.id }, mensagensDeErro(erro));
  }
}));

// Exclusão (bloqueada se houver animais vinculados)
router.delete('/:id', assincrono(async (req, res) => {
  if (await Animal.exists({ tutorId: req.params.id })) {
    return res.redirect('/tutores?aviso=Este tutor possui animais cadastrados e não pode ser excluído.');
  }
  await Tutor.findByIdAndDelete(req.params.id);
  res.redirect('/tutores?sucesso=Tutor excluído.');
}));

module.exports = router;
