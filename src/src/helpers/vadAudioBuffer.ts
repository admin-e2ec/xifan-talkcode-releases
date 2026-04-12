export interface AudioSegment {
  startFrame: number;
  endFrame: number;
  isSpeech: boolean;
}

export class VadAudioBuffer {
  private frames: Float32Array[] = [];
  private segments: AudioSegment[] = [];
  private frameSamples: number;
  private currentSegment: AudioSegment | null = null;

  constructor(frameSamples: number) {
    this.frameSamples = frameSamples;
  }

  addFrame(frame: Float32Array, isSpeech: boolean): void {
    const frameIndex = this.frames.length;
    this.frames.push(frame);

    if (isSpeech) {
      if (this.currentSegment === null || !this.currentSegment.isSpeech) {
        // 开始新的语音段
        this.currentSegment = {
          startFrame: frameIndex,
          endFrame: frameIndex,
          isSpeech: true,
        };
        this.segments.push(this.currentSegment);
      } else {
        // 扩展当前语音段
        this.currentSegment.endFrame = frameIndex;
      }
    } else {
      if (this.currentSegment !== null && this.currentSegment.isSpeech) {
        // 语音段结束，开始静音段
        this.currentSegment = {
          startFrame: frameIndex,
          endFrame: frameIndex,
          isSpeech: false,
        };
        this.segments.push(this.currentSegment);
      } else if (this.currentSegment !== null) {
        // 扩展静音段
        this.currentSegment.endFrame = frameIndex;
      } else {
        // 第一段是静音
        this.currentSegment = {
          startFrame: frameIndex,
          endFrame: frameIndex,
          isSpeech: false,
        };
        this.segments.push(this.currentSegment);
      }
    }
  }

  getAudio(): { frames: Float32Array[]; segments: AudioSegment[] } {
    return {
      frames: this.frames,
      segments: this.segments,
    };
  }

  getTrimmedAudio(prePadding: number, postPadding: number): Float32Array {
    // 找到第一个和最后一个语音段
    const speechSegments = this.segments.filter((s) => s.isSpeech);

    if (speechSegments.length === 0) {
      // 没有语音，返回空
      return new Float32Array(0);
    }

    const firstSpeech = speechSegments[0];
    const lastSpeech = speechSegments[speechSegments.length - 1];

    const startFrame = Math.max(0, firstSpeech.startFrame - prePadding);
    const endFrame = Math.min(
      this.frames.length - 1,
      lastSpeech.endFrame + postPadding
    );

    // 合并帧
    const totalSamples = (endFrame - startFrame + 1) * this.frameSamples;
    const result = new Float32Array(totalSamples);

    let offset = 0;
    for (let i = startFrame; i <= endFrame; i++) {
      result.set(this.frames[i], offset);
      offset += this.frameSamples;
    }

    return result;
  }

  clear(): void {
    this.frames = [];
    this.segments = [];
    this.currentSegment = null;
  }
}
