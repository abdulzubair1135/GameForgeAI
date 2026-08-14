"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OllamaClient = void 0;
const axios_1 = __importDefault(require("axios"));
const shared_1 = require("@gameforge/shared");
class OllamaClient {
    logger = new shared_1.Logger('OllamaClient');
    apiBaseUrl;
    defaultModel;
    constructor() {
        this.apiBaseUrl = process.env.OLLAMA_API_URL || 'http://localhost:11434';
        this.defaultModel = process.env.OLLAMA_MODEL || 'qwen2.5-coder:latest';
    }
    // Stream text completions from Ollama
    async generateStream(prompt, onChunk, options) {
        const model = options?.model || this.defaultModel;
        this.logger.info(`Sending prompt request to Ollama using model: ${model}`);
        try {
            const payload = {
                model: model,
                prompt: prompt,
                stream: true,
            };
            if (options?.systemPrompt) {
                payload.system = options.systemPrompt;
            }
            const response = await axios_1.default.post(`${this.apiBaseUrl}/api/generate`, payload, {
                responseType: 'stream',
            });
            let fullResponseText = '';
            return new Promise((resolve, reject) => {
                response.data.on('data', (buffer) => {
                    const lines = buffer.toString('utf8').split('\n');
                    for (const line of lines) {
                        if (!line.trim())
                            continue;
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
                        }
                        catch (e) {
                            // Ignore partial JSON line parse failures (which can happen at buffer boundaries)
                            this.logger.debug('Partial chunk parsing failure:', line);
                        }
                    }
                });
                response.data.on('end', () => {
                    resolve(fullResponseText);
                });
                response.data.on('error', (err) => {
                    this.logger.error('Ollama stream parsing failure:', err);
                    reject(err);
                });
            });
        }
        catch (e) {
            this.logger.error('Failed to connect to local Ollama daemon:', e.message);
            throw e;
        }
    }
    // Get a list of locally installed Ollama models
    async listInstalledModels() {
        try {
            const response = await axios_1.default.get(`${this.apiBaseUrl}/api/tags`);
            const models = response.data.models || [];
            return models.map((m) => m.name);
        }
        catch (e) {
            this.logger.error('Failed to fetch local Ollama model lists:', e.message);
            return [];
        }
    }
}
exports.OllamaClient = OllamaClient;
