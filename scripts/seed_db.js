"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("../database/src/index");
async function seed() {
    console.log('Seeding GameForge database...');
    const prisma = (0, index_1.getPrismaClient)();
    const defaultSettings = {
        vramLimitGb: 6,
        executionMode: 'hybrid',
        apiProviders: [
            {
                id: 'openai',
                name: 'OpenAI',
                apiKey: '',
                baseUrl: 'https://api.openai.com/v1',
                modelName: 'gpt-4o',
                status: 'inactive'
            },
            {
                id: 'stability',
                name: 'Stability AI',
                apiKey: '',
                baseUrl: 'https://api.stability.ai/v1',
                modelName: 'stable-diffusion-xl-1024-v1-0',
                status: 'inactive'
            },
            {
                id: 'replicate',
                name: 'Replicate',
                apiKey: '',
                baseUrl: 'https://api.replicate.com/v1',
                modelName: 'stability-ai/sdxl',
                status: 'inactive'
            }
        ]
    };
    try {
        await prisma.appSetting.upsert({
            where: { key: 'settings' },
            update: { value: JSON.stringify(defaultSettings) },
            create: { key: 'settings', value: JSON.stringify(defaultSettings) }
        });
        console.log('✔ Seeding complete. Default application settings created.');
    }
    catch (e) {
        console.error('Failed to seed database:', e.message);
    }
    finally {
        await prisma.$disconnect();
    }
}
seed();
