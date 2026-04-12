export interface AppTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export function getAppName(): string {
  return '羲梵 TalkCode';
}

export function getAppTheme(): AppTheme {
  return {
    primaryColor: '#2C5FED',
    secondaryColor: '#1E40AF',
    accentColor: '#60A5FA'
  };
}

export const APP_NAME = '羲梵 TalkCode';
export const APP_VERSION = '1.0.0-mvp1';
export const APP_DESCRIPTION = '羲梵 TalkCode - 全球领先的多语言语音编程工具';
