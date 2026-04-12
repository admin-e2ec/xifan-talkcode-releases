/**
 * 文本相似度计算工具
 * 用于麦克风测试与 STT 校准功能
 */

/**
 * 差异类型
 */
export type DiffType = 'insert' | 'delete' | 'replace' | 'equal';

/**
 * 差异详情
 */
export interface DiffDetail {
  type: DiffType;
  position: number;
  referenceChar?: string;
  hypothesisChar?: string;
}

/**
 * 文本比较结果
 */
export interface ComparisonResult {
  accuracy: number;        // 准确率 (0-1)
  cer: number;            // 字符错误率 (0-1)
  editDistance: number;   // 编辑距离
  diffs: DiffDetail[];    // 差异详情
  keywordMatchRate?: number; // 关键词匹配率 (0-1)
}

/**
 * 计算 Levenshtein 编辑距离
 *
 * @param str1 - 参考字符串
 * @param str2 - 假设字符串
 * @returns 编辑距离
 *
 * @example
 * ```typescript
 * calculateEditDistance("你好世界", "你好") // 返回 2
 * ```
 */
export function calculateEditDistance(str1: string, str2: string): number {
  const len1 = str1.length;
  const len2 = str2.length;

  // 创建 DP 表
  const dp: number[][] = Array(len1 + 1)
    .fill(null)
    .map(() => Array(len2 + 1).fill(0));

  // 初始化第一行和第一列
  for (let i = 0; i <= len1; i++) {
    dp[i][0] = i;
  }
  for (let j = 0; j <= len2; j++) {
    dp[0][j] = j;
  }

  // 填充 DP 表
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        // 字符相同，无需操作
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,     // 删除
          dp[i][j - 1] + 1,     // 插入
          dp[i - 1][j - 1] + 1  // 替换
        );
      }
    }
  }

  return dp[len1][len2];
}

/**
 * 计算准确率
 *
 * @param reference - 参考文本（正确答案）
 * @param hypothesis - 识别文本（STT 输出）
 * @returns 准确率 (0-1)，1 表示完全正确
 *
 * @example
 * ```typescript
 * calculateAccuracy("你好世界", "你好世界") // 返回 1.0
 * calculateAccuracy("你好世界", "你好")     // 返回 0.5
 * ```
 */
export function calculateAccuracy(reference: string, hypothesis: string): number {
  const distance = calculateEditDistance(reference, hypothesis);
  const maxLen = Math.max(reference.length, hypothesis.length);

  if (maxLen === 0) {
    return 1.0;
  }

  return 1.0 - distance / maxLen;
}

/**
 * 计算字符错误率 (Character Error Rate)
 *
 * CER = (插入 + 删除 + 替换) / 参考文本长度
 *
 * @param reference - 参考文本
 * @param hypothesis - 识别文本
 * @returns CER (0-1)，0 表示完全正确
 */
export function calculateCER(reference: string, hypothesis: string): number {
  const distance = calculateEditDistance(reference, hypothesis);

  if (reference.length === 0) {
    return hypothesis.length > 0 ? 1.0 : 0.0;
  }

  return Math.min(1.0, distance / reference.length);
}

/**
 * 生成差异详情（回溯 DP 表）
 *
 * @param reference - 参考文本
 * @param hypothesis - 识别文本
 * @returns 差异详情数组
 */
export function generateDiffs(reference: string, hypothesis: string): DiffDetail[] {
  const len1 = reference.length;
  const len2 = hypothesis.length;

  // 创建 DP 表
  const dp: number[][] = Array(len1 + 1)
    .fill(null)
    .map(() => Array(len2 + 1).fill(0));

  for (let i = 0; i <= len1; i++) dp[i][0] = i;
  for (let j = 0; j <= len2; j++) dp[0][j] = j;

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      if (reference[i - 1] === hypothesis[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + 1
        );
      }
    }
  }

  // 回溯生成差异
  const diffs: DiffDetail[] = [];
  let i = len1;
  let j = len2;

  while (i > 0 || j > 0) {
    if (i === 0) {
      // 只能插入
      diffs.unshift({
        type: 'insert',
        position: j - 1,
        hypothesisChar: hypothesis[j - 1],
      });
      j--;
    } else if (j === 0) {
      // 只能删除
      diffs.unshift({
        type: 'delete',
        position: i - 1,
        referenceChar: reference[i - 1],
      });
      i--;
    } else if (reference[i - 1] === hypothesis[j - 1]) {
      // 字符相同
      diffs.unshift({
        type: 'equal',
        position: i - 1,
        referenceChar: reference[i - 1],
        hypothesisChar: hypothesis[j - 1],
      });
      i--;
      j--;
    } else {
      // 找到最小操作
      const deleteCost = dp[i - 1][j];
      const insertCost = dp[i][j - 1];
      const replaceCost = dp[i - 1][j - 1];
      const minCost = Math.min(deleteCost, insertCost, replaceCost);

      if (minCost === replaceCost) {
        diffs.unshift({
          type: 'replace',
          position: i - 1,
          referenceChar: reference[i - 1],
          hypothesisChar: hypothesis[j - 1],
        });
        i--;
        j--;
      } else if (minCost === deleteCost) {
        diffs.unshift({
          type: 'delete',
          position: i - 1,
          referenceChar: reference[i - 1],
        });
        i--;
      } else {
        diffs.unshift({
          type: 'insert',
          position: j - 1,
          hypothesisChar: hypothesis[j - 1],
        });
        j--;
      }
    }
  }

  return diffs;
}

/**
 * 计算关键词匹配率
 *
 * @param reference - 参考文本
 * @param hypothesis - 识别文本
 * @param keywords - 关键词列表
 * @returns 关键词匹配率 (0-1)
 *
 * @example
 * ```typescript
 * calculateKeywordMatchRate(
 *   "创建一个异步函数",
 *   "创建一个一部函数",
 *   ["创建", "异步", "函数"]
 * ) // 返回 0.67 (2/3)
 * ```
 */
export function calculateKeywordMatchRate(
  reference: string,
  hypothesis: string,
  keywords: string[]
): number {
  if (keywords.length === 0) {
    return 1.0;
  }

  let matchedCount = 0;

  for (const keyword of keywords) {
    // 检查关键词是否在识别文本中
    if (hypothesis.includes(keyword)) {
      matchedCount++;
    }
  }

  return matchedCount / keywords.length;
}

/**
 * 完整的文本比较
 *
 * @param reference - 参考文本
 * @param hypothesis - 识别文本
 * @param keywords - 可选的关键词列表
 * @returns 比较结果
 *
 * @example
 * ```typescript
 * const result = compareTexts(
 *   "你好世界",
 *   "你好",
 *   ["你好", "世界"]
 * );
 * console.log(result.accuracy);        // 0.5
 * console.log(result.keywordMatchRate); // 0.5
 * ```
 */
export function compareTexts(
  reference: string,
  hypothesis: string,
  keywords?: string[]
): ComparisonResult {
  const editDistance = calculateEditDistance(reference, hypothesis);
  const accuracy = calculateAccuracy(reference, hypothesis);
  const cer = calculateCER(reference, hypothesis);
  const diffs = generateDiffs(reference, hypothesis);

  const result: ComparisonResult = {
    accuracy,
    cer,
    editDistance,
    diffs,
  };

  if (keywords && keywords.length > 0) {
    result.keywordMatchRate = calculateKeywordMatchRate(reference, hypothesis, keywords);
  }

  return result;
}

/**
 * 格式化准确率为百分比字符串
 *
 * @param accuracy - 准确率 (0-1)
 * @returns 格式化的百分比字符串
 *
 * @example
 * ```typescript
 * formatAccuracy(0.953) // "95.3%"
 * formatAccuracy(1.0)   // "100.0%"
 * ```
 */
export function formatAccuracy(accuracy: number): string {
  return `${(accuracy * 100).toFixed(1)}%`;
}

/**
 * 获取准确率等级
 *
 * @param accuracy - 准确率 (0-1)
 * @returns 等级: 'excellent' | 'good' | 'fair' | 'poor'
 */
export function getAccuracyGrade(accuracy: number): 'excellent' | 'good' | 'fair' | 'poor' {
  if (accuracy >= 0.95) return 'excellent';
  if (accuracy >= 0.85) return 'good';
  if (accuracy >= 0.70) return 'fair';
  return 'poor';
}
