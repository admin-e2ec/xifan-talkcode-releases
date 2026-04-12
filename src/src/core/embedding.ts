import { pipeline, Pipeline } from '@xenova/transformers';

export class EmbeddingService {
  private embedder: Pipeline | null = null;
  private modelName = 'Xenova/all-MiniLM-L6-v2';

  async initialize(): Promise<void> {
    if (this.embedder) return;

    console.log('Loading embedding model:', this.modelName);
    this.embedder = await pipeline(
      'feature-extraction',
      this.modelName,
      { local_files_only: false }
    );
    console.log('Embedding model loaded successfully');
  }

  async embed(text: string): Promise<Float32Array> {
    if (!this.embedder) {
      throw new Error('Embedding service not initialized. Call initialize() first.');
    }

    const output = await this.embedder(text, {
      pooling: 'mean',
      normalize: true
    });

    return output.data as Float32Array;
  }

  cosineSimilarity(a: Float32Array, b: Float32Array): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  serializeEmbedding(embedding: Float32Array): Buffer {
    return Buffer.from(embedding.buffer);
  }

  deserializeEmbedding(buffer: Buffer): Float32Array {
    return new Float32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength / 4);
  }
}
