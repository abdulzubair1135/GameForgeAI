import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import WebSocket from 'ws';
import { Logger } from '@gameforge/shared';

export class ComfyClient {
  private logger = new Logger('ComfyClient');
  private apiBaseUrl: string;
  private wsBaseUrl: string;
  private clientId: string;

  constructor() {
    const host = process.env.COMFYUI_API_URL || 'http://localhost:8188';
    this.apiBaseUrl = host;
    this.wsBaseUrl = host.replace(/^http/, 'ws');
    this.clientId = `gameforge_${Math.random().toString(36).substring(2, 10)}`;
  }

  // Generate a Sprite Sheet using ComfyUI API Graph
  async generateSpriteSheet(options: {
    prompt: string;
    negativePrompt?: string;
    seed?: number;
    width?: number;
    height?: number;
  }): Promise<Buffer> {
    this.logger.info(`Starting generation request. Client ID: ${this.clientId}`);

    // 1. Load the template workflow JSON
    const workflowPath = path.resolve(
      process.cwd(),
      'packages',
      'workflows',
      'comfy',
      'sprite_generator.json'
    );

    if (!fs.existsSync(workflowPath)) {
      throw new Error(`ComfyUI workflow template not found at ${workflowPath}`);
    }

    const workflowRaw = fs.readFileSync(workflowPath, 'utf8');
    const workflow = JSON.parse(workflowRaw);

    // 2. Inject inputs dynamically
    const seed = options.seed ?? Math.floor(Math.random() * 100000000);
    const width = options.width ?? 512;
    const height = options.height ?? 512;

    // Node 3 is KSampler
    if (workflow['3'] && workflow['3'].inputs) {
      workflow['3'].inputs.seed = seed;
    }
    // Node 5 is EmptyLatentImage
    if (workflow['5'] && workflow['5'].inputs) {
      workflow['5'].inputs.width = width;
      workflow['5'].inputs.height = height;
    }
    // Node 6 is CLIPTextEncode Positive Prompt
    if (workflow['6'] && workflow['6'].inputs) {
      workflow['6'].inputs.text = `${options.prompt}, 16-bit retro pixel art style, transparent background, flat clean sprite grid`;
    }
    // Node 7 is CLIPTextEncode Negative Prompt
    if (workflow['7'] && workflow['7'].inputs && options.negativePrompt) {
      workflow['7'].inputs.text = options.negativePrompt;
    }

    this.logger.debug(`Configured parameters: seed=${seed}, width=${width}, height=${height}`);
    let completedPromptId: string | null = null;
    let finalImageFilename: string | null = null;
    let ws: WebSocket | null = null;

    try {
      this.logger.info(`Submitting workflow execution queue to ComfyUI REST API...`);
      const response = await axios.post(`${this.apiBaseUrl}/prompt`, {
        prompt: workflow,
        client_id: this.clientId,
      });

      completedPromptId = response.data.prompt_id;
      this.logger.info(`ComfyUI Prompt Queue registration success. ID: ${completedPromptId}`);

      const wsUrl = `${this.wsBaseUrl}/ws?clientId=${this.clientId}`;
      ws = new WebSocket(wsUrl);

      const executionPromise = new Promise<string>((resolve, reject) => {
        ws!.on('open', () => {
          this.logger.info('ComfyUI WebSocket connection established.');
        });

        ws!.on('message', (data: WebSocket.Data) => {
          try {
            const msg = JSON.parse(data.toString());
            this.logger.debug(`WebSocket Event received: ${msg.type}`, msg.data);

            if (msg.type === 'executing' && msg.data.node === null && msg.data.prompt_id === completedPromptId) {
              this.logger.info('Generation completed execution.');
              resolve(completedPromptId!);
            }

            if (msg.type === 'progress') {
              const percentage = Math.round((msg.data.value / msg.data.max) * 100);
              this.logger.info(`Progress Node ${msg.data.node}: ${percentage}%`);
            }
          } catch (e) {
            this.logger.error('Error handling WebSocket message:', e);
          }
        });

        ws!.on('error', (err) => {
          this.logger.error('WebSocket Error:', err);
          reject(err);
        });

        ws!.on('close', () => {
          this.logger.debug('WebSocket disconnected.');
        });
      });

      await executionPromise;

      // 5. Query execution history to find the generated output filenames
      const historyResponse = await axios.get(`${this.apiBaseUrl}/history/${completedPromptId}`);
      const history = historyResponse.data[completedPromptId!];

      if (history && history.outputs) {
        // Node 9 saves the images in our JSON template
        const nodeOutputs = history.outputs['9'];
        if (nodeOutputs && nodeOutputs.images && nodeOutputs.images.length > 0) {
          finalImageFilename = nodeOutputs.images[0].filename;
        }
      }

      if (!finalImageFilename) {
        throw new Error('ComfyUI finished generation but returned no output file index.');
      }

      // 6. Fetch the final binary PNG image buffer from ComfyUI view API
      this.logger.info(`Fetching completed PNG file output: ${finalImageFilename}`);
      const imageResponse = await axios.get(`${this.apiBaseUrl}/view`, {
        params: {
          filename: finalImageFilename,
          type: 'output',
        },
        responseType: 'arraybuffer',
      });

      if (ws) {
        ws.close();
      }

      return Buffer.from(imageResponse.data);
    } catch (e: any) {
      if (ws) {
        ws.close();
      }
      this.logger.error('ComfyUI Generation pipeline failure:', e.message);
      throw e;
    }
  }
}
