import { describe, expect, it } from 'vitest';
import { displayTitle } from './titles';

describe('displayTitle', () => {
  it('removes generic parts', () => {
    expect(displayTitle('Portal KING - Domov')).toBe('Portal KING');
    expect(displayTitle('Divízia IS - Domov')).toBe('Divízia IS');
    expect(displayTitle('Home | Acme')).toBe('Acme');
  });
  it('removes the site name at the end', () => {
    expect(displayTitle('Pull requests · GitHub', 'https://github.com/pulls')).toBe('Pull requests');
    expect(displayTitle('Boards - Azure DevOps', 'https://dev.azure.com/x')).toBe('Boards – Azure DevOps');
  });
  it('keeps meaningful parts', () => {
    expect(displayTitle('KING - Online pristupy')).toBe('KING – Online pristupy');
    expect(displayTitle('Outlook')).toBe('Outlook');
    expect(displayTitle('Domov')).toBe('Domov');
  });
});
