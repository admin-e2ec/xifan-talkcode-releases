import React, { useState, useEffect } from 'react';
import type { Tag } from '../types/electron';
import { useTranslation } from '../hooks/useTranslation';

interface TranscriptionFilterProps {
  onFilterChange: (filters: FilterState) => void;
}

export interface FilterState {
  searchQuery: string;
  source: 'all' | 'mic' | 'system';
  dateRange: 'all' | 'today' | 'week' | 'month';
  tagIds: number[];
}

const TranscriptionFilter: React.FC<TranscriptionFilterProps> = ({ onFilterChange }) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [source, setSource] = useState<'all' | 'mic' | 'system'>('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [tagIds, setTagIds] = useState<number[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    try {
      const tags = await window.electronAPI.getAllTags();
      setAllTags(tags || []);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onFilterChange({ searchQuery: query, source, dateRange, tagIds });
  };

  const handleSourceChange = (newSource: 'all' | 'mic' | 'system') => {
    setSource(newSource);
    onFilterChange({ searchQuery, source: newSource, dateRange, tagIds });
  };

  const handleDateRangeChange = (newRange: 'all' | 'today' | 'week' | 'month') => {
    setDateRange(newRange);
    onFilterChange({ searchQuery, source, dateRange: newRange, tagIds });
  };

  const handleTagToggle = (tagId: number) => {
    const newTagIds = tagIds.includes(tagId)
      ? tagIds.filter(id => id !== tagId)
      : [...tagIds, tagId];
    setTagIds(newTagIds);
    onFilterChange({ searchQuery, source, dateRange, tagIds: newTagIds });
  };

  return (
    <div className="mb-4 space-y-3">
      {/* 搜索框 */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder={t.controlPanel.filter.searchPlaceholder}
          className="w-full px-4 py-2 pr-10 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <svg
          className="absolute right-3 top-2.5 h-5 w-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* 筛选按钮组 */}
      <div className="flex gap-2 flex-wrap">
        {/* 音频源 */}
        <div className="flex gap-1">
          {(['all', 'mic', 'system'] as const).map((s) => (
            <button
              key={s}
              onClick={() => handleSourceChange(s)}
              className={`px-3 py-1 text-xs rounded-full transition-all ${
                source === s
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 'all' ? t.controlPanel.filter.sourceAll : s === 'mic' ? t.controlPanel.filter.sourceMic : t.controlPanel.filter.sourceSystem}
            </button>
          ))}
        </div>

        {/* 时间范围 */}
        <div className="flex gap-1">
          {(['all', 'today', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => handleDateRangeChange(range)}
              className={`px-3 py-1 text-xs rounded-full transition-all ${
                dateRange === range
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {range === 'all'
                ? t.controlPanel.filter.dateAll
                : range === 'today'
                ? t.controlPanel.filter.dateToday
                : range === 'week'
                ? t.controlPanel.filter.dateWeek
                : t.controlPanel.filter.dateMonth}
            </button>
          ))}
        </div>

        {/* 标签筛选 */}
        {allTags.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {allTags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => handleTagToggle(tag.id)}
                className={`px-3 py-1 text-xs rounded-full transition-all ${
                  tagIds.includes(tag.id)
                    ? 'text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={tagIds.includes(tag.id) ? { backgroundColor: tag.color || '#6B7280' } : undefined}
              >
                {tag.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TranscriptionFilter;
