/**
 * 切换到蓝牙麦克风
 * 在 Chrome DevTools Console 中运行此脚本
 */

// 关闭"优先内置麦克风"选项
localStorage.setItem('preferBuiltInMic', 'false');

console.log('✅ 已关闭"优先内置麦克风"选项');
console.log('📝 现在您可以在设置中选择蓝牙耳机麦克风');
console.log('🔄 请刷新页面或重启应用使更改生效');
