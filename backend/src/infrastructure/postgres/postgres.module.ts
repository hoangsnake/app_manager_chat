import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { VersionEntity } from './entities/version.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        // Đọc config từ .env với fallback an toàn
        const host = configService.get<string>('DB_HOST') ?? 'localhost';
        const portString = configService.get<string>('DB_PORT') ?? '5432';
        const port = parseInt(portString, 10);
        const username =
          configService.get<string>('DB_USERNAME') ?? 'postgres';
        const password =
          configService.get<string>('DB_PASSWORD') ?? 'postgres';
        const database =
          configService.get<string>('DB_DATABASE') ?? 'autoupdate_db';
        const nodeEnv = configService.get<string>('NODE_ENV') ?? 'development';

        return {
          type: 'postgres' as const,
          host,
          port,
          username,
          password,
          database,
          entities: [VersionEntity],
          synchronize: nodeEnv === 'development',
          logging: nodeEnv === 'development',
        };
      },
    }),
  ],
})
export class PostgresModule {}

