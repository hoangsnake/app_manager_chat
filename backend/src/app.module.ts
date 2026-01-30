import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PostgresModule } from './infrastructure/postgres/postgres.module';
import { MinioModule } from './infrastructure/minio/minio.module';
import { UpdateModule } from './modules/update/update.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PostgresModule,
    MinioModule,
    UpdateModule,
  ],
})
export class AppModule {}
