import { useState, useEffect, useMemo } from 'react';
import { Button } from './ui/button';
import { X, Plus, Tag as TagIcon } from 'lucide-react';
import { useToast } from './ui/Toast';
import { useTranslation } from '../hooks/useTranslation';
import type { Tag } from '../types/electron';

const TAG_COLOR_VALUES = {
  blue: '#3B82F6',
  green: '#10B981',
  yellow: '#F59E0B',
  red: '#EF4444',
  purple: '#8B5CF6',
  pink: '#EC4899',
  cyan: '#06B6D4',
  gray: '#6B7280',
};

export default function TagManager() {
  const { t } = useTranslation();
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(TAG_COLOR_VALUES.blue);
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  // Build TAG_COLORS from translations
  const TAG_COLORS = useMemo(() => [
    { name: t.tags.colors.blue, value: TAG_COLOR_VALUES.blue },
    { name: t.tags.colors.green, value: TAG_COLOR_VALUES.green },
    { name: t.tags.colors.yellow, value: TAG_COLOR_VALUES.yellow },
    { name: t.tags.colors.red, value: TAG_COLOR_VALUES.red },
    { name: t.tags.colors.purple, value: TAG_COLOR_VALUES.purple },
    { name: t.tags.colors.pink, value: TAG_COLOR_VALUES.pink },
    { name: t.tags.colors.cyan, value: TAG_COLOR_VALUES.cyan },
    { name: t.tags.colors.gray, value: TAG_COLOR_VALUES.gray },
  ], [t]);

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    try {
      setIsLoading(true);
      const loadedTags = await window.electronAPI.getAllTags();
      setTags(loadedTags || []);
    } catch (error) {
      toast({
        title: t.tags.manager.toast.loadFailed,
        description: t.tags.manager.toast.loadFailedDesc,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTag = async () => {
    const trimmedName = newTagName.trim();
    if (!trimmedName) {
      toast({
        title: t.tags.manager.toast.emptyName,
        variant: 'destructive',
      });
      return;
    }

    // 检查是否重复
    if (tags.some(tag => tag.name === trimmedName)) {
      toast({
        title: t.tags.manager.toast.duplicateName,
        description: t.tags.manager.toast.duplicateNameDesc,
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsCreating(true);
      const result = await window.electronAPI.createTag(trimmedName, selectedColor);
      if (result?.success) {
        await loadTags();
        setNewTagName('');
        setSelectedColor(TAG_COLOR_VALUES.blue);
        toast({
          title: t.tags.manager.toast.createSuccess,
          description: t.tags.manager.toast.createSuccessDesc(trimmedName),
          variant: 'success',
          duration: 2000,
        });
      }
    } catch (error) {
      toast({
        title: t.tags.manager.toast.createFailed,
        description: t.tags.manager.toast.createFailedDesc,
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="text-sm text-muted-foreground">{t.tags.manager.toast.loadFailed}...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 标签列表 */}
      <div>
        <h3 className="text-sm font-medium text-foreground mb-3">{t.tags.manager.existingTags}</h3>
        {tags.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            <TagIcon size={24} className="mx-auto mb-2 opacity-50" />
            <p>{t.tags.manager.noTags}</p>
            <p className="text-xs mt-1">{t.tags.manager.noTagsDesc}</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white"
                style={{ backgroundColor: tag.color || '#6B7280' }}
              >
                <span>{tag.name}</span>
                <span className="text-[10px] opacity-75">({tag.id})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 创建新标签 */}
      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-medium text-foreground mb-3">{t.tags.manager.createTag}</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">{t.tags.manager.tagName}</label>
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
              placeholder={t.tags.manager.tagNamePlaceholder}
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              maxLength={20}
            />
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">{t.tags.manager.selectColor}</label>
            <div className="flex flex-wrap gap-2">
              {TAG_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setSelectedColor(color.value)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    selectedColor === color.value
                      ? 'border-foreground scale-110'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          <Button
            onClick={handleCreateTag}
            disabled={!newTagName.trim() || isCreating}
            className="w-full"
            size="sm"
          >
            <Plus size={14} className="mr-1" />
            {isCreating ? t.tags.manager.creating : t.tags.manager.createButton}
          </Button>
        </div>
      </div>

      {/* 提示信息 */}
      <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-md">
        <p className="font-medium mb-1">💡 使用提示</p>
        <ul className="space-y-0.5 ml-4 list-disc">
          <li>为转录记录添加标签便于分类管理</li>
          <li>可以按标签筛选查看特定类型的转录</li>
          <li>标签名称最多 20 个字符</li>
        </ul>
      </div>
    </div>
  );
}
