import axios from 'axios';
import { Logger } from '@gameforge/shared';

export class OllamaClient {
  private logger = new Logger('OllamaClient');
  private apiBaseUrl: string;
  private defaultModel: string;

  constructor() {
    this.apiBaseUrl = process.env.OLLAMA_API_URL || 'http://localhost:11434';
    this.defaultModel = process.env.OLLAMA_MODEL || 'qwen2.5-coder:latest';
  }

  // Stream text completions from Ollama
  async generateStream(
    prompt: string,
    onChunk: (chunk: string) => void,
    options?: { systemPrompt?: string; model?: string }
  ): Promise<string> {
    const model = options?.model || this.defaultModel;
    this.logger.info(`Sending prompt request to Ollama using model: ${model}`);

    try {
      const payload: Record<string, any> = {
        model: model,
        prompt: prompt,
        stream: true,
      };

      if (options?.systemPrompt) {
        payload.system = options.systemPrompt;
      }

      const response = await axios.post(`${this.apiBaseUrl}/api/generate`, payload, {
        responseType: 'stream',
      });

      let fullResponseText = '';

      return new Promise<string>((resolve, reject) => {
        response.data.on('data', (buffer: Buffer) => {
          const lines = buffer.toString('utf8').split('\n');
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const parsed = JSON.parse(line);
              if (parsed.response) {
                fullResponseText += parsed.response;
                onChunk(parsed.response);
              }
              if (parsed.done) {
                this.logger.info('Ollama streaming complete.');
                resolve(fullResponseText);
              }
            } catch (e) {
              // Ignore partial JSON line parse failures (which can happen at buffer boundaries)
              this.logger.debug('Partial chunk parsing failure:', line);
            }
          }
        });

        response.data.on('end', () => {
          resolve(fullResponseText);
        });

        response.data.on('error', (err: any) => {
          this.logger.error('Ollama stream parsing failure:', err);
          reject(err);
        });
      });
    } catch (e: any) {
      this.logger.error('Failed to connect to local Ollama daemon:', e.message);
      throw e;
    }
  }

  // Get a list of locally installed Ollama models
  async listInstalledModels(): Promise<string[]> {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/api/tags`);
      const models = response.data.models || [];
      return models.map((m: any) => m.name);
    } catch (e: any) {
      this.logger.error('Failed to fetch local Ollama model lists:', e.message);
      return [];
    }
  }
}
