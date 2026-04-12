import * as fs from 'fs/promises';
import * as path from 'path';

export interface Dictionary {
  terms?: { [key: string]: string };
  [key: string]: unknown;
}

export class DictionaryManager {
  private dictionaries: Map<string, Dictionary[]> = new Map();
  private dictionariesPath = path.join(__dirname, '../../dictionaries');

  async loadDictionaries(language: 'zh' | 'ja' | 'en'): Promise<void> {
    const dictionaries: Dictionary[] = [];

    // 1. 加载通用词典
    const commonDict = await this.loadDictionaryFile('common/programming.json');
    dictionaries.push(commonDict);

    // 2. 加载语言特定词典
    const langDict = await this.loadDictionaryFile(`${language}/programming-terms.json`);
    dictionaries.push(langDict);

    this.dictionaries.set(language, dictionaries);
  }

  private async loadDictionaryFile(relativePath: string): Promise<Dictionary> {
    const fullPath = path.join(this.dictionariesPath, relativePath);
    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.warn(`Failed to load dictionary: ${relativePath}`, error);
      return {};
    }
  }

  applyDictionary(text: string, language: 'zh' | 'ja' | 'en'): string {
    const dicts = this.dictionaries.get(language);
    if (!dicts) return text;

    // 从后往前应用（语言特定优先）
    let result = text;
    for (let i = dicts.length - 1; i >= 0; i--) {
      const dict = dicts[i];
      // 支持两种格式：{ terms: { ... } } 或直接 { ... }
      const terms = dict.terms || dict;
      if (terms && typeof terms === 'object' && (terms as Record<string, string>)[text]) {
        result = (terms as Record<string, string>)[text];
        break;
      }
    }

    return result;
  }
}
