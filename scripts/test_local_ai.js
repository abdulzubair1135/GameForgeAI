"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ollama_client_1 = require("../services/ai-service/src/ollama-client");
async function testOllama() {
    console.log('--- GameForge AI Connection Test ---');
    console.log('Querying local Ollama service for code generation...');
    const client = new ollama_client_1.OllamaClient();
    const prompt = 'Write a short, simple GDScript 2.0 script for a character movement double jump mechanism.';
    const systemPrompt = 'You are a senior Godot 4.x game developer. Return ONLY valid GDScript inside a code block.';
    try {
        console.log(`\nPrompt: "${prompt}"\nStreaming Response:`);
        console.log('--------------------------------------------------');
        await client.generateStream(prompt, (chunk) => {
            process.stdout.write(chunk);
        }, {
            systemPrompt: systemPrompt,
            model: 'qwen2.5-coder:latest',
        });
        console.log('\n--------------------------------------------------');
        console.log('Success: Connection test finished.');
    }
    catch (e) {
        console.error('\n--------------------------------------------------');
        console.error('Error connecting to local Ollama service. Ensure Ollama is running.');
        console.error('Details:', e.message);
    }
}
testOllama();
