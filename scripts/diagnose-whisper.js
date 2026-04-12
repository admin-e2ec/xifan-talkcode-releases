#!/usr/bin/env node
/**
 * Whisper 诊断工具
 * 检查 Whisper 模型和服务器配置
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const CACHE_DIR = path.join(os.homedir(), '.cache', 'xifan-talkcode', 'whisper-models');
const WHISPER_DIR = path.join(__dirname, '..', 'whisper-cpp');

// 模型大小 (字节)
const EXPECTED_SIZES = {
  'ggml-tiny.bin': 77704715,          // ~74 MB
  'ggml-tiny.en.bin': 77704715,
  'ggml-base.bin': 147964211,         // ~141 MB
  'ggml-base.en.bin': 147964211,
  'ggml-small.bin': 487748883,        // ~465 MB
  'ggml-small.en.bin': 487748883,
  'ggml-medium.bin': 1533008563,      // ~1.4 GB
  'ggml-medium.en.bin': 1533008563,
  'ggml-large-v3.bin': 3094188035,    // ~2.9 GB (需要至少 10GB RAM)
  'ggml-large-v3-turbo.bin': 1620773795, // ~1.5 GB
};

// 推荐配置
const RECOMMENDED = {
  'ggml-tiny.bin': { ram: 2, gpu: false },
  'ggml-base.bin': { ram: 4, gpu: false },
  'ggml-small.bin': { ram: 6, gpu: true },
  'ggml-medium.bin': { ram: 8, gpu: true },
  'ggml-large-v3.bin': { ram: 12, gpu: true },
  'ggml-large-v3-turbo.bin': { ram: 8, gpu: true },
};

console.log('🔍 XiFan TalkCode Whisper 诊断工具\n');

// 1. 检查系统内存
const totalMemGB = (os.totalmem() / 1024 / 1024 / 1024).toFixed(1);
const freeMemGB = (os.freemem() / 1024 / 1024 / 1024).toFixed(1);
console.log(`📊 系统内存: ${totalMemGB} GB (可用: ${freeMemGB} GB)`);

if (parseFloat(freeMemGB) < 4) {
  console.log('⚠️  警告: 可用内存不足 4GB，建议使用 tiny 或 base 模型');
}

// 2. 检查模型文件
console.log(`\n📁 模型目录: ${CACHE_DIR}`);

if (!fs.existsSync(CACHE_DIR)) {
  console.log('❌ 模型目录不存在，请先下载模型');
  console.log('   运行: npm run download:whisper-cpp');
  process.exit(1);
}

const models = fs.readdirSync(CACHE_DIR).filter(f => f.endsWith('.bin'));

if (models.length === 0) {
  console.log('❌ 未找到模型文件，请先下载模型');
  console.log('   运行: npm run download:whisper-cpp');
  process.exit(1);
}

console.log(`\n✅ 找到 ${models.length} 个模型:\n`);

let hasIssues = false;

for (const model of models) {
  const modelPath = path.join(CACHE_DIR, model);
  const stat = fs.statSync(modelPath);
  const actualSize = stat.size;
  const expectedSize = EXPECTED_SIZES[model];
  const sizeGB = (actualSize / 1024 / 1024 / 1024).toFixed(2);

  const recommended = RECOMMENDED[model];
  const ramOk = parseFloat(totalMemGB) >= (recommended?.ram || 4);

  console.log(`  📦 ${model}`);
  console.log(`     大小: ${sizeGB} GB`);

  if (expectedSize) {
    const sizeDiff = Math.abs(actualSize - expectedSize);
    const tolerance = expectedSize * 0.01; // 1% 容差

    if (sizeDiff > tolerance) {
      console.log(`     ❌ 文件大小异常 (期望 ${(expectedSize / 1024 / 1024 / 1024).toFixed(2)} GB)`);
      console.log(`     建议重新下载此模型`);
      hasIssues = true;
    } else {
      console.log(`     ✅ 文件完整`);
    }
  }

  if (recommended) {
    console.log(`     推荐配置: ${recommended.ram} GB RAM${recommended.gpu ? ' + GPU' : ''}`);
    if (!ramOk) {
      console.log(`     ⚠️  您的系统内存 (${totalMemGB} GB) 可能不足以运行此模型`);
      hasIssues = true;
    }
  }

  console.log();
}

// 3. 检查 whisper-server 二进制
console.log('🔧 检查 whisper-server 二进制文件...');

const platform = os.platform();
const arch = os.arch();
let serverBinary;

if (platform === 'darwin') {
  serverBinary = path.join(WHISPER_DIR, arch === 'arm64' ? 'darwin-arm64' : 'darwin-x86_64', 'whisper-server');
} else if (platform === 'win32') {
  serverBinary = path.join(WHISPER_DIR, arch === 'x64' ? 'win-x86_64' : 'win-arm64', 'whisper-server.exe');
} else if (platform === 'linux') {
  serverBinary = path.join(WHISPER_DIR, arch === 'x64' ? 'linux-x86_64' : 'linux-arm64', 'whisper-server');
}

if (!serverBinary || !fs.existsSync(serverBinary)) {
  console.log(`❌ whisper-server 二进制文件未找到: ${serverBinary}`);
  console.log('   运行: npm run download:whisper-cpp');
  process.exit(1);
}

console.log(`✅ 找到 whisper-server: ${serverBinary}\n`);

// 4. 测试启动 (使用最小的模型)
const testModel = models.includes('ggml-tiny.bin') ? 'ggml-tiny.bin' :
                 models.includes('ggml-base.bin') ? 'ggml-base.bin' :
                 models[0];

console.log(`🧪 测试启动 whisper-server (模型: ${testModel})...`);

const testModelPath = path.join(CACHE_DIR, testModel);
const testPort = 9527;

const testProcess = spawn(serverBinary, [
  '--model', testModelPath,
  '--host', '127.0.0.1',
  '--port', String(testPort),
  '--threads', '4'
], {
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env }
});

let output = '';
let hasStarted = false;

testProcess.stdout.on('data', (data) => {
  output += data.toString();
  if (data.toString().includes('HTTP server')) {
    hasStarted = true;
  }
});

testProcess.stderr.on('data', (data) => {
  output += data.toString();
  if (data.toString().includes('HTTP server')) {
    hasStarted = true;
  }
});

setTimeout(() => {
  testProcess.kill();

  if (hasStarted) {
    console.log('✅ whisper-server 启动成功！\n');
  } else {
    console.log('❌ whisper-server 启动失败\n');
    console.log('输出信息:');
    console.log(output);
    hasIssues = true;
  }

  // 5. 生成建议
  console.log('\n💡 建议:\n');

  if (hasIssues) {
    console.log('⚠️  检测到问题，请尝试以下解决方案:\n');

    if (parseFloat(freeMemGB) < 4) {
      console.log('1. 关闭其他应用程序以释放内存');
      console.log('2. 在设置中选择更小的模型 (tiny 或 base)');
    }

    if (models.includes('ggml-large-v3.bin') && parseFloat(totalMemGB) < 12) {
      console.log('3. large-v3 模型需要至少 12GB RAM');
      console.log('   建议切换到 base 或 small 模型');
      console.log('   打开应用 → Settings → Transcription → Whisper Model → base');
    }

    console.log('4. 如果模型文件损坏，删除后重新下载:');
    console.log(`   rm -rf "${CACHE_DIR}"/{损坏的模型文件}`);
    console.log('   npm run download:whisper-cpp');

    console.log('\n5. 如果问题持续，尝试禁用 GPU:');
    console.log('   在 whisper-server 启动参数中添加 --no-gpu');
  } else {
    console.log('✅ 所有检查通过！');
    console.log('\n如果应用中仍然出现错误，请尝试:');
    console.log('1. 重启应用');
    console.log('2. 检查应用设置中选择的模型是否存在');
    console.log('3. 查看 TROUBLESHOOTING.md 获取更多帮助');
  }

  console.log('\n---');
  console.log('诊断完成！');

  process.exit(hasIssues ? 1 : 0);
}, 5000); // 等待 5 秒

console.log('等待服务器启动 (最多 5 秒)...');
