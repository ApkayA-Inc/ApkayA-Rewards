import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
async function bootstrap() {
 const app = await NestFactory.create(AppModule);
 const config = app.get(ConfigService);
 app.setGlobalPrefix(config.get<string>('API_PREFIX', 'api/v1'));
 app.enableCors({origin:config.get<string>('WEB_ORIGIN','http://localhost:5173').split(',').map(v=>v.trim()),credentials:true});
 app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));
 await app.listen(config.get<number>('PORT',4000),'0.0.0.0');
}
void bootstrap();