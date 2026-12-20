const { calcWaitMinutes, validate } = require('../../src/rules');

describe('calcWaitMinutes - ожидание, мин', () => {
  test('обычная → 30', () => {
    expect(calcWaitMinutes('regular')).toBe(30);
  });

  test('приоритетная → 10', () => {
    expect(calcWaitMinutes('priority')).toBe(10);
  });

  test('неизвестное значение - ошибка', () => {
    expect(() => calcWaitMinutes('abc')).toThrow();
  });
});

describe('validate - проверка данных', () => {
  test('правильная запись - ошибок нет', () => {
    const body = { client: 'Омарова Хамис', item: 'домашний ключ', copies: 2, queue: 'regular' };
    expect(validate(body)).toEqual([]);
  });

  test('пустая запись - 4 ошибки', () => {
    expect(validate({})).toHaveLength(4);
  });
  test('vip → 3', () => {
    expect(calcWaitMinutes('vip')).toBe(3);
  });
});
