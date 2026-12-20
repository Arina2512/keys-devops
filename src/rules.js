const LEVELS = {
  regular: 30,
  priority: 10,
  vip: 3,
};

function calcWaitMinutes(queue) {
  if (!(queue in LEVELS)) {
    throw new Error(`Неизвестная очередь: ${queue}`);
  }
  return LEVELS[queue];
}

function validate(body) {
  const errors = [];
  if (!body.client || typeof body.client !== 'string' || body.client.length < 2) {
    errors.push('client: минимум 2 символа');
  }
  if (!body.item || typeof body.item !== 'string') {
    errors.push('item: обязательное поле');
  }
  if (!body.copies || typeof body.copies !== 'number' || body.copies < 1) {
    errors.push('copies: минимум 1');
  }
  if (!body.queue || !(body.queue in LEVELS)) {
    errors.push(`queue: одно из ${Object.keys(LEVELS).join(', ')}`);
  }
  return errors;
}

module.exports = { calcWaitMinutes, validate };
