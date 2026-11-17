import { expect, test } from 'bun:test';
import { fontSubsetContains } from './note-image-fonts';

test('selects font subsets by Unicode code points, including supplementary characters', () => {
  expect(fontSubsetContains('U+20-7e,U+4E00-4EFF', new Set([0x4e2d]))).toBe(true);
  expect(fontSubsetContains('U+4E00-4EFF', new Set([0x1f44b, 0x41]))).toBe(false);
  expect(fontSubsetContains('U+1F4??', new Set([0x1f44b]))).toBe(true);
  expect(fontSubsetContains('U+20-7e', new Set())).toBe(false);
});
