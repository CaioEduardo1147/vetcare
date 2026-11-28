const path = require('path');
const express = require('express');
const methodOverride = require('method-override');
const mongoose = require('mongoose');
const helpers = require('./utils/helpers');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(methodOverride('_method')); // permite PUT e DELETE em formulários HTML

// Dados disponíveis em todas as páginas
app.use((req, res, next) => {
  Object.assign(res.locals, helpers, {
    caminho: req.path,
    sucesso: helpers.texto(req.query.sucesso),
    aviso: helpers.texto(req.query.aviso)
  });
  next();
});

const paginaDeErro = (res, status, mensagem) =>
  res.status(status).render('erro', { titulo: 'Ops!', mensagem });

// Um ID mal formado na URL resulta em "não encontrado"
const validarId = (req, res, next) => {
  const id = req.path.split('/')[1];
  if (id && id !== 'novo' && !mongoose.isValidObjectId(id)) {
    return paginaDeErro(res, 404, 'Página ou registro não encontrado.');
  }
  next();
};

app.use('/', require('./routes/dashboard'));
app.use('/tutores', validarId, require('./routes/tutores'));
app.use('/animais', validarId, require('./routes/animais'));
app.use('/consultas', validarId, require('./routes/consultas'));

app.use((req, res) => paginaDeErro(res, 404, 'Página ou registro não encontrado.'));

app.use((erro, req, res, next) => {
  console.error(erro);
  paginaDeErro(res, 500, 'Ocorreu um erro inesperado. Tente novamente.');
});

module.exports = app;
