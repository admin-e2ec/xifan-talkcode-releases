import { describe, it, expect } from 'vitest';
import { getAppName, getAppTheme } from '../src/config/branding';

describe('Branding', () => {
  it('应用名称应该是 羲梵 TalkCode', () => {
    expect(getAppName()).toBe('羲梵 TalkCode');
  });

  it('主题色应该是西凡蓝 #2C5FED', () => {
    const theme = getAppTheme();
    expect(theme.primaryColor).toBe('#2C5FED');
  });
});
