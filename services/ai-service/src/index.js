"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComfyClient = exports.OllamaClient = void 0;
const ollama_client_1 = require("./ollama-client");
Object.defineProperty(exports, "OllamaClient", { enumerable: true, get: function () { return ollama_client_1.OllamaClient; } });
const comfy_client_1 = require("./comfy-client");
Object.defineProperty(exports, "ComfyClient", { enumerable: true, get: function () { return comfy_client_1.ComfyClient; } });
const shared_1 = require("@gameforge/shared");
const logger = new shared_1.Logger('AIServiceDaemon');
async function main() {
    logger.info('Initializing GameForge AI Service Daemon...');
    const ollama = new ollama_client_1.OllamaClient();
    try {
        const models = await ollama.listInstalledModels();
        logger.info('Discovered local Ollama models:', models);
    }
    catch (e) {
        logger.warn('Failed to communicate with local Ollama service. Ensure Ollama is running.', e.message);
    }
}
if (require.main === module) {
    main();
}
