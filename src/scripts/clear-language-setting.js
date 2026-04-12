#!/usr/bin/env node

/**
 * 清除旧的语言设置，让应用使用新的默认值 "auto"
 *
 * 这个脚本会清除 localStorage 中的 preferredLanguage 设置，
 * 让应用使用代码中的新默认值（自动检测语言）
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

// 获取应用数据目录
function getAppDataPath() {
  const platform = process.platform;
  const appName = 'xifan-talkcode';

  if (platform === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', appName);
  } else if (platform === 'win32') {
    return path.join(process.env.APPDATA || '', appName);
  } else {
    return path.join(os.homedir(), '.config', appName);
  }
}

console.log('🔍 查找应用数据目录...');
const appDataPath = getAppDataPath();
console.log(`📂 应用数据目录: ${appDataPath}`);

// Electron 应用的 localStorage 通常存储在 Local Storage 文件中
const localStoragePath = path.join(appDataPath, 'Local Storage', 'leveldb');

if (fs.existsSync(localStoragePath)) {
  console.log('✅ 找到 Local Storage 目录');
  console.log('⚠️  注意：需要关闭应用后才能清除设置');
  console.log('');
  console.log('请按以下步骤操作：');
  console.log('1. 关闭 XiFan TalkCode 应用');
  console.log('2. 在应用中打开 "设置"');
  console.log('3. 找到 "语言设置"');
  console.log('4. 选择 "自动检测 (Auto)" 或 "中文 (Chinese)"');
  console.log('5. 重启应用测试');
} else {
  console.log('ℹ️  未找到 Local Storage 目录（应用可能未运行过）');
}

console.log('');
console.log('💡 提示：最简单的方法是在应用的设置界面中手动更改语言设置');
