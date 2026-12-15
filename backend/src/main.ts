import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupHttp } from './http/setup';
import { setupDocs } from './http/openapi';

export async function createApp() {
	const app = await NestFactory.create(AppModule, { logger: ['warn', 'error'] });
	setupHttp(app);
	setupDocs(app);
	return app;
}

if (require.main === module) {
	void createApp().then((app) => app.listen(3100, '0.0.0.0'));
}
