import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    const defaultOrigins = [
        'http://localhost:4200',
        'http://localhost:4000',
        'http://localhost:3000',
        'http://127.0.0.1:4200',
        'http://127.0.0.1:4000',
        'http://127.0.0.1:3000',
    ];
    const envOrigins = process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
        : [];
    const allowedOrigins = envOrigins.length > 0 ? envOrigins : defaultOrigins;

    // Enable CORS for frontend
    app.enableCors({
        origin: allowedOrigins,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
        credentials: true,
    });

    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
