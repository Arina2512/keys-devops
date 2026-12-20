const { calcWaitMinutes, validate } = require('../../src/rules');

describe('calcWaitMinutes', () => {
  test('regular -> 30', () => {
    expect(calcWaitMinutes('regular')).toBe(30);
  });

  test('priority -> 10', () => {
    expect(calcWaitMinutes('priority')).toBe(10);
  });

  test('unknown throws', () => {
    expect(() => calcWaitMinutes('abc')).toThrow();
  });

  test('vip -> 3', () => {
    expect(calcWaitMinutes('vip')).toBe(3);
  });
});

describe('validate', () => {
  test('valid body', () => {
    const body = { client: 'Test', item: 'key', copies: 2, queue: 'regular' };
    expect(validate(body)).toEqual([]);
  });

  test('empty body has 4 errors', () => {
    expect(validate({})).toHaveLength(4);
  });
});
