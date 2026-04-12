import { describe, it, expect, beforeEach } from 'vitest';
import { EmbeddingService } from '../src/core/embedding';

describe('EmbeddingService', () => {
  let service: EmbeddingService;

  beforeEach(async () => {
    service = new EmbeddingService();
    await service.initialize();
  }, 60000);

  it('应该生成 384 维向量', async () => {
    const embedding = await service.embed('测试文本');
    expect(embedding.length).toBe(384);
  }, 60000);

  it('应该生成归一化向量', async () => {
    const embedding = await service.embed('normalized text');
    const norm = Math.sqrt(
      Array.from(embedding).reduce((sum, val) => sum + val * val, 0)
    );
    expect(norm).toBeCloseTo(1.0, 2);
  }, 60000);

  it('相似文本应该有更高的余弦相似度', async () => {
    const embedding1 = await service.embed('创建变量');
    const embedding2 = await service.embed('定义变量');
    const embedding3 = await service.embed('删除文件');

    const sim12 = service.cosineSimilarity(embedding1, embedding2);
    const sim13 = service.cosineSimilarity(embedding1, embedding3);

    expect(sim12).toBeGreaterThan(sim13);
    expect(sim12).toBeGreaterThan(0.5);
  }, 60000);
});
