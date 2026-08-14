import axios from 'axios';
import { Logger } from '@gameforge/shared';

export class StabilityClient {
  private logger = new Logger('StabilityClient');

  async generateSpriteSheet(options: {
    apiKey: string;
    prompt: string;
    negativePrompt?: string;
    modelName?: string;
    seed?: number;
    width?: number;
    height?: number;
  }): Promise<Buffer> {
    this.logger.info('Forwarding sprite sheet request to Stability AI Cloud API...');

    const model = options.modelName || 'stable-diffusion-xl-1024-v1-0';
    const url = `https://api.stability.ai/v1/generation/${model}/text-to-image`;

    const prompts = [
      {
        text: `${options.prompt}, 16-bit retro pixel art style, transparent background, flat clean sprite grid`,
        weight: 1.0,
      },
    ];

    if (options.negativePrompt) {
      prompts.push({
        text: options.negativePrompt,
        weight: -1.0,
      });
    } else {
      prompts.push({
        text: '3d render, shadows, photo, realistic, background, blur',
        weight: -1.0,
      });
    }

    const payload = {
      text_prompts: prompts,
      cfg_scale: 7,
      height: options.height || 512,
      width: options.width || 512,
      samples: 1,
      steps: 30,
      seed: options.seed ?? Math.floor(Math.random() * 1000000),
    };

    try {
      const response = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${options.apiKey}`,
        },
      });

      const artifacts = response.data.artifacts;
      if (!artifacts || artifacts.length === 0) {
        throw new Error('Stability AI response did not return any image artifacts.');
      }

      const base64Image = artifacts[0].base64;
      this.logger.info('Stability AI generation completed successfully.');
      return Buffer.from(base64Image, 'base64');
    } catch (e: any) {
      const errMsg = e.response?.data?.message || e.message;
      this.logger.error('Stability AI REST API connection failed:', errMsg);
      throw new Error(`Stability AI generation failed: ${errMsg}`);
    }
  }
}
