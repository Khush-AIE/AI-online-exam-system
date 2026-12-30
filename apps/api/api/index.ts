import { NestFactory } from '@nestjs/core';
import serverlessExpress from '@vendia/serverless-express';
import { AppModule } from '../src/app.module';
let cached: any;
export default async function handler(req: any, res: any) {
  if (!cached) {
    const app = await NestFactory.create(AppModule, { cors: false });
    app.setGlobalPrefix('api');
    app.enableCors({ origin: process.env.WEB_ORIGIN?.split(',') ?? true, credentials: true });
    app.enableShutdownHooks();
    await app.init();
    cached = serverlessExpress({ app: app.getHttpAdapter().getInstance() });
  }
  return cached(req, res);
}
