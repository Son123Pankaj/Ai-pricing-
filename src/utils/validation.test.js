import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEmailAddress } from './validation.js';

test('accepts standard corporate and Gmail addresses including valid +aliases', () => {
  const valid = [
    'you@company.com',
    'sales.team+demo@avyukta.in',
    'john.doe@gmail.com',
    'john.doe+lead1@gmail.com',
    'alice123+test_tag@googlemail.com',
  ];
  for (const email of valid) {
    assert.equal(validateEmailAddress(email), '', `Expected valid email: ${email}`);
  }
});

test('rejects Gmail and general emails containing unsupported characters like # or invalid dots', () => {
  const invalid = [
    'test#user@gmail.com',
    'user#1@company.com',
    'user_name@gmail.com',
    '.john@gmail.com',
    'john.@gmail.com',
    'john..doe@gmail.com',
    'john+@gmail.com',
    'john+a+b@gmail.com',
    'not-an-email',
  ];
  for (const email of invalid) {
    assert.notEqual(validateEmailAddress(email), '', `Expected invalid email: ${email}`);
  }
});
