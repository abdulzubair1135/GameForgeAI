import * as http from 'http';
import axios from 'axios';
import { OllamaClient } from './ollama-client';
import { ComfyClient } from './comfy-client';
import { StabilityClient } from './stability-client';
import { Logger } from '@gameforge/shared';
import { getPrismaClient } from '@gameforge/database';
import { generatePixelArt } from './fallback-generator';
const logger = new Logger('AIServiceServer');
const prisma = getPrismaClient();

const ollama = new OllamaClient();
const comfy = new ComfyClient();
const stability = new StabilityClient();

// Helper to write JSON responses
function sendJSON(res: http.ServerResponse, status: number, data: any) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

// Read body data helper
function readRequestBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', (err) => reject(err));
  });
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight headers
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '', `http://${req.headers.host}`);

  try {
    // 1. GET /api/settings
    if (req.method === 'GET' && url.pathname === '/api/settings') {
      const record = await prisma.appSetting.findUnique({
        where: { key: 'settings' },
      });
      if (record) {
        return sendJSON(res, 200, JSON.parse(record.value));
      }
      return sendJSON(res, 404, { error: 'Settings not initialized' });
    }

    // 2. POST /api/settings
    if (req.method === 'POST' && url.pathname === '/api/settings') {
      const settingsData = await readRequestBody(req);
      await prisma.appSetting.upsert({
        where: { key: 'settings' },
        update: { value: JSON.stringify(settingsData) },
        create: { key: 'settings', value: JSON.stringify(settingsData) },
      });
      return sendJSON(res, 200, { success: true });
    }

    // 3. POST /api/generate/sprite
    if (req.method === 'POST' && url.pathname === '/api/generate/sprite') {
      const body = await readRequestBody(req);
      const { prompt, negativePrompt, gridSize, seed, frameCount, engine } = body;

      if (!prompt) {
        return sendJSON(res, 400, { error: 'Prompt is required' });
      }

      // Check settings to see if Stability cloud API is configured and active
      const record = await prisma.appSetting.findUnique({
        where: { key: 'settings' },
      });

      const settings = record ? JSON.parse(record.value) : { apiProviders: [] };

      // Force selection based on body parameter
      let targetEngine = engine; // 'cloud-stability', 'local-comfy', 'local-fallback'
      if (!targetEngine) {
        const provider = settings.apiProviders?.find(
          (p: any) => p.id === 'stability' && p.status === 'active'
        );
        if (provider && provider.apiKey) {
          targetEngine = 'cloud-stability';
        } else {
          targetEngine = 'local-comfy';
        }
      }
function enhanceImagePrompt(basePrompt: string): string {
  const lower = basePrompt.toLowerCase();
  const isAnim = lower.includes('sheet') || lower.includes('anim') || lower.includes('walk') || lower.includes('run') || lower.includes('cycle') || lower.includes('frame') || lower.includes('move');
  const isChar = lower.includes('ninja') || lower.includes('knight') || lower.includes('wizard') || lower.includes('hero') || lower.includes('player') || lower.includes('character') || lower.includes('monster') || lower.includes('enemy') || lower.includes('goblin') || lower.includes('person') || lower.includes('npc') || lower.includes('soldier') || lower.includes('beast') || lower.includes('mage');
  
  const baseRules = "hand-crafted detailed pixel art style, 16-bit retro console gaming palette, crisp solid colors, black outlines, flat solid background, sharp pixels, no blur, no 3D rendering, no smooth gradients";
  
  if (isAnim) {
    return `masterpiece game character spritesheet, walk cycle animation sequence, sequential framing, ${baseRules}, ${basePrompt}`;
  } else if (isChar) {
    return `masterpiece game character asset, single isolated full-body character sprite facing front, ${baseRules}, ${basePrompt}`;
  } else {
    return `masterpiece game item asset, single isolated static item icon, ${baseRules}, ${basePrompt}`;
  }
}

      let imageBuffer: Buffer;
      let finalSeed = seed || Math.floor(Math.random() * 100000000);
      let generatorLabel = 'Local Fallback Engine';

      const enhancedPrompt = enhanceImagePrompt(prompt);
      const enhancedNegative = negativePrompt || "blurry, low quality, noisy, messy pixels, 3d render, photo, realistic, smooth gradients, deformed, ugly";

      const targetWidth = frameCount > 1 ? 1024 : 512;
      const targetHeight = frameCount > 1 ? 256 : 512;

      if (targetEngine === 'cloud-stability') {
        const provider = settings.apiProviders?.find((p: any) => p.id === 'stability');
        if (!provider || !provider.apiKey) {
          return sendJSON(res, 400, { error: 'Stability AI API key is not configured in settings.' });
        }
        logger.info('Stability AI key detected. Routing generation to cloud.');
        imageBuffer = await stability.generateSpriteSheet({
          apiKey: provider.apiKey,
          prompt: enhancedPrompt,
          negativePrompt: enhancedNegative,
          modelName: provider.modelName,
          seed: finalSeed,
          width: targetWidth,
          height: targetHeight,
        });
        generatorLabel = 'Stability AI Cloud';
      } else if (targetEngine === 'free-cloud') {
        logger.info('Routing generation to Pollinations Free AI Cloud (Flux)...');
        try {
          const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhancedPrompt)}?width=${targetWidth}&height=${targetHeight}&seed=${finalSeed}&nologo=true&enhance=false&model=flux`;
          const response = await axios.get(pollinationsUrl, {
            responseType: 'arraybuffer',
            timeout: 25000
          });
          imageBuffer = Buffer.from(response.data);
          generatorLabel = 'Free Pixel Cloud';
        } catch (err: any) {
          logger.warn(`Pollinations API failed: ${err.message}. Trying Hugging Face as backup...`);
          try {
            const hfResponse = await axios.post(
              'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0',
              { inputs: enhancedPrompt },
              {
                headers: { 'Content-Type': 'application/json' },
                responseType: 'arraybuffer',
                timeout: 15000
              }
            );
            imageBuffer = Buffer.from(hfResponse.data);
            generatorLabel = 'Free Pixel Cloud (Hugging Face)';
          } catch (hfErr: any) {
            logger.warn(`Backup model also failed: ${hfErr.message}. Falling back to procedural...`);
            imageBuffer = generatePixelArt({
              prompt,
              gridSize: gridSize || 32,
              frameCount: frameCount || 4,
            });
            generatorLabel = 'Local Fallback Engine';
          }
        }
      } else if (targetEngine === 'local-comfy') {
        logger.info('Routing generation locally via ComfyUI.');
        try {
          imageBuffer = await comfy.generateSpriteSheet({
            prompt,
            negativePrompt,
            seed: finalSeed,
            width: gridSize * frameCount,
            height: gridSize,
          });
          generatorLabel = 'Local ComfyUI';
        } catch (err: any) {
          logger.warn(`Primary local generation channel offline (${err.message}). Activating local procedural pixel art engine...`);
          imageBuffer = generatePixelArt({
            prompt,
            gridSize: gridSize || 32,
            frameCount: frameCount || 4,
          });
          generatorLabel = 'Local Fallback Engine';
        }
      } else {
        logger.info('Routing generation directly to local procedural pixel engine.');
        imageBuffer = generatePixelArt({
          prompt,
          gridSize: gridSize || 32,
          frameCount: frameCount || 4,
        });
        generatorLabel = 'Local Fallback Engine';
      }

      const base64Image = imageBuffer.toString('base64');
      const mime = 'image/png';
      const dataUrl = `data:${mime};base64,${base64Image}`;

      return sendJSON(res, 200, {
        success: true,
        imageUrl: dataUrl,
        seed: finalSeed,
        generator: generatorLabel,
      });
    }

    // 4. POST /api/generate/code
    if (req.method === 'POST' && url.pathname === '/api/generate/code') {
      const body = await readRequestBody(req);
      const { prompt, systemPrompt, model, provider } = body;

      if (!prompt) {
        return sendJSON(res, 400, { error: 'Prompt is required' });
      }

      const record = await prisma.appSetting.findUnique({
        where: { key: 'settings' },
      });

      const settings = record ? JSON.parse(record.value) : { apiProviders: [] };

      // Determine target LLM provider based on request parameter or database defaults
      let targetProvider = provider; // 'cloud-gemini', 'cloud-kimi', 'local-ollama'
      if (!targetProvider) {
        const active = settings.apiProviders?.find(
          (p: any) => p.status === 'active' && (p.id === 'gemini' || p.id === 'openai')
        );
        if (active) {
          targetProvider = active.id === 'gemini' ? 'cloud-gemini' : 'cloud-kimi';
        } else {
          targetProvider = 'local-ollama';
        }
      }

      let generatedCode = '';
      let generatorLabel = 'Local Ollama';

      if (targetProvider === 'cloud-gemini') {
        const providerConfig = settings.apiProviders?.find((p: any) => p.id === 'gemini');
        if (!providerConfig || !providerConfig.apiKey) {
          return sendJSON(res, 400, { error: 'Google Gemini API key is not configured in settings.' });
        }
        const geminiModel = providerConfig.modelName || 'gemini-2.5-flash';
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${providerConfig.apiKey}`;
        logger.info(`Google Gemini active. Routing code generation to: ${geminiModel}`);
        generatorLabel = 'Google Gemini';
        
        try {
          const response = await axios.post(geminiUrl, {
            systemInstruction: {
              parts: [
                { text: systemPrompt || 'You are an expert GDScript game developer.' }
              ]
            },
            contents: [
              {
                role: 'user',
                parts: [
                  { text: prompt }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.2
            }
          }, {
            headers: { 'Content-Type': 'application/json' }
          });

          const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) {
            throw new Error('Empty response from Gemini API.');
          }
          generatedCode = text;
        } catch (err: any) {
          const status = err.response?.status;
          const errBody = err.response?.data;
          logger.error(`Gemini API request failed with status ${status}:`, JSON.stringify(errBody || err.message));

          if (status === 429) {
            return sendJSON(res, 429, {
              error: 'Gemini API limit finished! (Free tier 15 RPM limit exceeded). The quota will automatically reset in approximately 60 seconds.'
            });
          }

          const errMsg = errBody?.error?.message || err.message;
          return sendJSON(res, 500, { error: `Gemini API error: ${errMsg}` });
        }
      } else if (targetProvider === 'cloud-kimi') {
        const providerConfig = settings.apiProviders?.find((p: any) => p.id === 'openai');
        if (!providerConfig || !providerConfig.apiKey) {
          return sendJSON(res, 400, { error: 'Kimi (OpenAI) API key is not configured in settings.' });
        }
        const kimiUrl = `${providerConfig.baseUrl || 'https://api.moonshot.cn/v1'}/chat/completions`;
        const kimiModel = providerConfig.modelName || 'moonshot-v1-8k';
        logger.info(`Kimi AI active. Routing code generation to: ${kimiModel}`);
        generatorLabel = 'Kimi AI';

        try {
          const response = await axios.post(kimiUrl, {
            model: kimiModel,
            messages: [
              { role: 'system', content: systemPrompt || 'You are an expert GDScript game developer.' },
              { role: 'user', content: prompt }
            ],
            temperature: 0.2
          }, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${providerConfig.apiKey}`
            }
          });
          generatedCode = response.data.choices[0].message.content;
        } catch (err: any) {
          const status = err.response?.status;
          const errBody = err.response?.data;
          logger.error(`Kimi AI API request failed with status ${status}:`, JSON.stringify(errBody || err.message));

          if (status === 429) {
            return sendJSON(res, 429, {
              error: 'Kimi AI API limit finished! Kimi free tier limits reset every minute. Please wait 60 seconds before retrying.'
            });
          }

          const errMsg = errBody?.error?.message || err.message;
          return sendJSON(res, 500, { error: `Kimi AI error: ${errMsg}` });
        }
      } else {
        logger.info('Cloud LLM inactive. Routing code generation locally via Ollama.');
        generatorLabel = 'Local Ollama';
        try {
          let accumulatedText = '';
          await ollama.generateStream(
            prompt,
            (chunk) => {
              accumulatedText += chunk;
            },
            {
              systemPrompt: systemPrompt || 'You are an expert GDScript game developer.',
              model: model || 'qwen2.5-coder:latest',
            }
          );
          generatedCode = accumulatedText;
        } catch (ollamaErr: any) {
          logger.error('Ollama local generator failure:', ollamaErr.message);
          return sendJSON(res, 500, { error: `Local Ollama model connection failed. Ensure Ollama is running. Error: ${ollamaErr.message}` });
        }
      }

      return sendJSON(res, 200, {
        success: true,
        code: generatedCode,
        generator: generatorLabel,
      });
    }

    // 404 Route handler
    return sendJSON(res, 404, { error: 'Endpoint route not found' });
  } catch (e: any) {
    logger.error('Error handling server request:', e.message);
    return sendJSON(res, 500, { error: e.message || 'Internal server error' });
  }
});

const PORT = parseInt(process.env.PORT || '8391', 10);
server.listen(PORT, '127.0.0.1', () => {
  logger.info(`GameForge REST HTTP Service server listening on http://127.0.0.1:${PORT}`);
});

export { OllamaClient, ComfyClient, StabilityClient };
