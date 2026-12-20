const LEVELS = {
  regular: 30,
  priority: 10,
  vip: 3,
  vip: 3,
};

function calcWaitMinutes(level) {
  if (!Object.hasOwn(LEVELS, level)) {
    throw new Error(`Неизвестное значение queue: ${level}`);
  }
  return LEVELS[level];
}

function validate(body) {
  const errors = [];
  if (typeof body.client !== 'string' || body.client.trim().length < 2) {
    errors.push('client: клиент, не меньше 2 символов');
  }
  if (typeof body.item !== 'string' || body.item.trim().length < 2) {
    errors.push('item: ключ, не меньше 2 символов');
  }
  if (!Number.isInteger(body.copies) || body.copies <= 0) {
    errors.push('copies: целое число больше 0');
  }
  if (!Object.hasOwn(LEVELS, body.queue)) {
    errors.push(`queue: одно из ${Object.keys(LEVELS).join(', ')}`);
  }
  return errors;
}

module.exports = { LEVELS, calcWaitMinutes, validate };
