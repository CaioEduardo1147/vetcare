const router = require('express').Router();
const Tutor = require('../models/Tutor');
const Animal = require('../models/Animal');
const Consulta = require('../models/Consulta');
const { assincrono } = require('../utils/helpers');

router.get('/', assincrono(async (req, res) => {
  const [tutores, animais, consultas, agendadas, proximas] = await Promise.all([
    Tutor.countDocuments(),
    Animal.countDocuments(),
    Consulta.countDocuments(),
    Consulta.countDocuments({ situacao: 'Agendada' }),
    Consulta.find({ situacao: 'Agendada', dataHora: { $gte: new Date() } })
      .sort({ dataHora: 1 })
      .limit(5)
      .populate('animalId', 'nome')
  ]);
  res.render('dashboard', { titulo: 'Dashboard', tutores, animais, consultas, agendadas, proximas });
}));

module.exports = router;
