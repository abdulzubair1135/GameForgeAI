import { getPrismaClient } from '../database/src/index';

async function main() {
  const prisma = getPrismaClient();
  try {
    const record = await prisma.appSetting.findUnique({ where: { key: 'settings' } });
    if (record) {
      const settings = JSON.parse(record.value);
      
      // Configure Moonshot AI key and details
      const provider = settings.apiProviders?.find((p: any) => p.id === 'openai');
      if (provider) {
        provider.apiKey = 'YOUR_API_KEY';
        provider.baseUrl = 'https://api.moonshot.cn/v1';
        provider.modelName = 'moonshot-v1-8k';
        provider.status = 'active';
        console.log('Found provider config, updating values...');
      }
      
      await prisma.appSetting.update({
        where: { key: 'settings' },
        data: { value: JSON.stringify(settings) }
      });
      console.log('✔ Successfully saved Moonshot (Kimi) API settings in local SQLite database!');
    } else {
      console.log('No settings record found to update.');
    }
  } catch (e: any) {
    console.error('Error updating settings database:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
