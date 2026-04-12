/**
 * ModelUsageLog - 模型使用日志组件
 * 显示最近的转录记录及其模型使用情况
 */

import React, { useState, useEffect } from 'react';
import { Button } from './button';
import { Badge } from './badge';
import { FileDown, Lock, Cloud, AlertCircle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import {
  getSourceVariant,
  getSourceLabel,
  formatProcessingTime,
  formatDateTime,
  exportModelLogToCsv,
  isFallbackMode,
} from '../../utils/modelFormatters';
import type { TranscriptionItem } from '../../types/electron';

interface ModelUsageLogProps {
  maxRecords?: number;
}

export function ModelUsageLog({ maxRecords = 100 }: ModelUsageLogProps) {
  const { t } = useTranslation();
  const [logs, setLogs] = useState<TranscriptionItem[]>([]);
  const [stats, setStats] = useState({
    localCount: 0,
    cloudCount: 0,
    fallbackCount: 0,
  });

  useEffect(() => {
    loadModelUsageLogs();
  }, []);

  async function loadModelUsageLogs() {
    try {
      // 从数据库获取最近的转录记录
      const records = await window.electronAPI?.getTranscriptions?.(maxRecords);

      if (records) {
        setLogs(records);

        // 计算统计信息
        const localCount = records.filter((r: TranscriptionItem) =>
          r.source === 'local' || r.source === 'local-parakeet'
        ).length;

        const cloudCount = records.filter((r: TranscriptionItem) =>
          r.source === 'openai' || r.source === 'groq' || r.source === 'cloud'
        ).length;

        const fallbackCount = records.filter((r: TranscriptionItem) =>
          isFallbackMode(r.source || '')
        ).length;

        setStats({ localCount, cloudCount, fallbackCount });
      }
    } catch (error) {
      console.error('Failed to load model usage logs:', error);
    }
  }

  function handleExport() {
    exportModelLogToCsv(logs);
  }

  return (
    <div className="usage-log space-y-4">
      {/* 标题栏 */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">{t.developer?.modelUsage?.title || '模型使用日志'}</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          disabled={logs.length === 0}
        >
          <FileDown size={14} className="mr-1.5" />
          {t.developer?.modelUsage?.exportCsv || '导出 CSV'}
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-border bg-card p-3 flex items-center gap-2">
          <Lock size={16} className="text-success" />
          <div>
            <div className="text-xs text-muted-foreground">
              {t.developer?.modelUsage?.localCalls || '本地调用'}
            </div>
            <div className="text-lg font-semibold">{stats.localCount}</div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-3 flex items-center gap-2">
          <Cloud size={16} className="text-primary" />
          <div>
            <div className="text-xs text-muted-foreground">
              {t.developer?.modelUsage?.cloudCalls || '在线调用'}
            </div>
            <div className="text-lg font-semibold">{stats.cloudCount}</div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-3 flex items-center gap-2">
          <AlertCircle size={16} className="text-warning" />
          <div>
            <div className="text-xs text-muted-foreground">
              {t.developer?.modelUsage?.fallbackCount || '回退次数'}
            </div>
            <div className="text-lg font-semibold">{stats.fallbackCount}</div>
          </div>
        </div>
      </div>

      {/* 日志表格 */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/50">
              <tr className="border-b">
                <th className="p-2 text-left font-medium w-[120px]">
                  {t.developer?.modelUsage?.time || '时间'}
                </th>
                <th className="p-2 text-left font-medium w-[100px]">
                  {t.developer?.modelUsage?.source || '来源'}
                </th>
                <th className="p-2 text-left font-medium">
                  {t.developer?.modelUsage?.model || '模型'}
                </th>
                <th className="p-2 text-right font-medium w-[80px]">
                  {t.developer?.modelUsage?.duration || '耗时'}
                </th>
                <th className="p-2 text-center font-medium w-[60px]">
                  {t.developer?.modelUsage?.fallback || '回退'}
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-muted-foreground">
                    {t.developer?.modelUsage?.noRecords || '暂无记录'}
                  </td>
                </tr>
              ) : (
                logs.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b hover:bg-muted/30 transition-colors"
                  >
                    <td className="p-2 text-muted-foreground">
                      {formatDateTime(item.timestamp).split(' ')[1] || formatDateTime(item.timestamp)}
                    </td>
                    <td className="p-2">
                      <Badge
                        variant={getSourceVariant(item.source || 'unknown')}
                        className="text-[10px]"
                      >
                        {getSourceLabel(item.source || 'unknown', t)}
                      </Badge>
                    </td>
                    <td className="p-2 font-mono text-[11px]">
                      {item.model || 'N/A'}
                    </td>
                    <td className="p-2 text-right tabular-nums">
                      {formatProcessingTime(item.processing_time_ms)}
                    </td>
                    <td className="p-2 text-center">
                      {isFallbackMode(item.source || '') ? '✓' : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 记录计数 */}
      {logs.length > 0 && (
        <div className="text-xs text-muted-foreground text-right">
          {t.developer?.modelUsage?.showing?.(logs.length) || `显示最近 ${logs.length} 条记录`}
        </div>
      )}
    </div>
  );
}
