// Fuso usado para mostrar e salvar horários (o servidor do Render usa UTC)
const FUSO = 'America/Sao_Paulo';
const DESLOCAMENTO = '-03:00';

// Encaminha erros de funções assíncronas para o tratamento de erros do Express
const assincrono = (funcao) => (req, res, next) => funcao(req, res, next).catch(next);

// Cria uma busca "contém", sem diferenciar maiúsculas de minúsculas
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

// Garante que o parâmetro da URL seja um texto
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

// Datas sem horário (nascimento) são exibidas em UTC para não "voltar um dia"
const formatarData = (data) => (data ? data.toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '-');

const formatarDataHora = (data) =>
  data ? data.toLocaleString('pt-BR', { timeZone: FUSO, dateStyle: 'short', timeStyle: 'short' }) : '-';

// Formato exigido pelo <input type="date">
const paraInputData = (data) => {
  if (!data) return '';
  const d = new Date(data);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};

// Formato exigido pelo <input type="datetime-local">
const paraInputDataHora = (data) => {
  if (!data) return '';
  const d = new Date(data);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('sv-SE', { timeZone: FUSO }).slice(0, 16).replace(' ', 'T');
};

// Converte o valor do formulário para Date considerando o fuso da clínica
const lerDataHora = (valor) => (valor ? new Date(`${valor}:00${DESLOCAMENTO}`) : undefined);

// Intervalo de um dia inteiro, usado no filtro por data
const intervaloDoDia = (dia) => {
  const inicio = new Date(`${dia}T00:00:00${DESLOCAMENTO}`);
  if (Number.isNaN(inicio.getTime())) return null;
  return { $gte: inicio, $lt: new Date(inicio.getTime() + 24 * 60 * 60 * 1000) };
};

// Transforma os erros de validação do Mongoose em uma lista de mensagens
const mensagensDeErro = (erro) =>
  Object.values(erro.errors).map((e) =>
    e.name === 'CastError' ? `Valor inválido no campo "${e.path}".` : e.message
  );

module.exports = {
  assincrono, contem, texto, formatarData, formatarDataHora,
  paraInputData, paraInputDataHora, lerDataHora, intervaloDoDia, mensagensDeErro
};
