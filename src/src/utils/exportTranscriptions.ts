export interface TranscriptionItem {
  id: number;
  text: string;
  timestamp: string;
  source?: string;
  model?: string;
  duration_seconds?: number;
  language?: string;
  max_volume?: number;
  processing_time_ms?: number;
  agent_processed?: number;
}

// 导出为 TXT
export function exportToTxt(transcriptions: TranscriptionItem[]): string {
  return transcriptions
    .map((item) => {
      const date = new Date(item.timestamp).toLocaleString('zh-CN');
      return `[${date}]\n${item.text}\n`;
    })
    .join('\n---\n\n');
}

// 导出为 JSON
export function exportToJson(transcriptions: TranscriptionItem[]): string {
  return JSON.stringify(transcriptions, null, 2);
}

// 导出为 CSV
export function exportToCsv(transcriptions: TranscriptionItem[]): string {
  const headers = ['ID', '时间', '文本', '来源', '模型', '时长(秒)', '语言'];
  const rows = transcriptions.map((item) => [
    item.id,
    item.timestamp,
    `"${item.text.replace(/"/g, '""')}"`, // CSV 转义
    item.source || '',
    item.model || '',
    item.duration_seconds?.toFixed(1) || '',
    item.language || '',
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

// 导出为 Markdown
export function exportToMarkdown(transcriptions: TranscriptionItem[]): string {
  const header = `# 转录历史记录\n\n导出时间：${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;

  const content = transcriptions
    .map((item) => {
      const date = new Date(item.timestamp).toLocaleString('zh-CN');
      const metadata = [
        item.source && `**来源**: ${item.source === 'mic' ? '麦克风' : item.source === 'system' ? '系统音频' : item.source}`,
        item.model && `**模型**: ${item.model}`,
        item.duration_seconds && `**时长**: ${item.duration_seconds.toFixed(1)}秒`,
        item.language && `**语言**: ${item.language}`,
      ]
        .filter(Boolean)
        .join(' | ');

      return `## ${date}\n\n${metadata ? `${metadata}\n\n` : ''}${item.text}\n`;
    })
    .join('\n---\n\n');

  return header + content;
}

// 触发下载
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
