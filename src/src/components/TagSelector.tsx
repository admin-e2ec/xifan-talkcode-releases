import { useState, useEffect, useRef } from 'react';
import { Tag as TagIcon, X, Plus, Check } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import type { Tag } from '../types/electron';

interface TagSelectorProps {
  transcriptionId: number;
  selectedTagIds?: number[];
  onTagsChange?: (tagIds: number[]) => void;
}

export default function TagSelector({
  transcriptionId,
  selectedTagIds = [],
  onTagsChange,
}: TagSelectorProps) {
  const { t } = useTranslation();
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadTags();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const loadTags = async () => {
    try {
      setIsLoading(true);
      const tags = await window.electronAPI.getAllTags();
      setAllTags(tags || []);
    } catch (error) {
      console.error('Failed to load tags:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleTag = async (tagId: number) => {
    const isSelected = selectedTagIds.includes(tagId);

    try {
      if (isSelected) {
        await window.electronAPI.removeTagFromTranscription(transcriptionId, tagId);
        onTagsChange?.(selectedTagIds.filter(id => id !== tagId));
      } else {
        await window.electronAPI.addTagToTranscription(transcriptionId, tagId);
        onTagsChange?.([...selectedTagIds, tagId]);
      }
    } catch (error) {
      console.error('Failed to toggle tag:', error);
    }
  };

  const selectedTags = allTags.filter(tag => selectedTagIds.includes(tag.id));

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* 触发按钮 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded transition-colors"
        title={t.tags.selector.manageLabel}
      >
        <TagIcon size={12} />
        {selectedTags.length > 0 && (
          <span className="text-[10px] font-medium">{selectedTags.length}</span>
        )}
      </button>

      {/* 已选标签显示 */}
      {selectedTags.length > 0 && (
        <div className="inline-flex items-center gap-1 ml-2">
          {selectedTags.map(tag => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium text-white"
              style={{ backgroundColor: tag.color || '#6B7280' }}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* 下拉菜单 */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1 z-50 min-w-[200px] bg-background border border-border rounded-md shadow-lg overflow-hidden">
          {isLoading ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">{t.tags.selector.loading}</div>
          ) : allTags.length === 0 ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">
              <p>{t.tags.selector.noTags}</p>
              <p className="text-[10px] mt-1">{t.tags.selector.noTagsDesc}</p>
            </div>
          ) : (
            <div className="max-h-60 overflow-y-auto">
              {allTags.map(tag => {
                const isSelected = selectedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    onClick={() => handleToggleTag(tag.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-foreground/5 transition-colors"
                  >
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: tag.color || '#6B7280' }}
                    />
                    <span className="flex-1 text-left">{tag.name}</span>
                    {isSelected && <Check size={12} className="text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
