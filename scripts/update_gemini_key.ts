import { getPrismaClient } from '../database/src/index';

async function main() {
  const prisma = getPrismaClient();
  try {
    const record = await prisma.appSetting.findUnique({ where: { key: 'settings' } });
    if (record) {
      const settings = JSON.parse(record.value);
      
      // Ensure Gemini provider object exists in array
      let geminiProvider = settings.apiProviders?.find((p: any) => p.id === 'gemini');
      if (!geminiProvider) {
        geminiProvider = {
          id: 'gemini',
          name: 'Google Gemini',
          apiKey: '',
          baseUrl: 'https://generativelanguage.googleapis.com',
          modelName: 'gemini-2.5-flash',
          status: 'inactive'
        };
        settings.apiProviders.push(geminiProvider);
      }
      
      // Update Gemini configurations
      geminiProvider.apiKey = 'YOUR_GEMINI_API_KEY';
      geminiProvider.status = 'active';

      // Deactivate OpenAI/Kimi for code generation prioritisation
      const openaiProvider = settings.apiProviders?.find((p: any) => p.id === 'openai');
      if (openaiProvider) {
        openaiProvider.status = 'inactive';
      }

      await prisma.appSetting.update({
        where: { key: 'settings' },
        data: { value: JSON.stringify(settings) }
      });
      console.log('✔ Successfully registered Google Gemini as the active LLM code assistant.');
    }
  } catch (e: any) {
    console.error('Database configuration update failed:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
