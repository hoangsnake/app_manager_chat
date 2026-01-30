import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UpdateController } from './controller/update.controller';
import { UpdatesController } from './controller/update.controller';
import { UploadController } from './controller/upload.controller';
import { UpdateService } from './service/update.service';
import { VersionRepository } from './repository/version.repository';
import { VersionEntity } from '../../infrastructure/postgres/entities/version.entity';
import { MinioModule } from '../../infrastructure/minio/minio.module';
import { ApiKeyGuard } from '../../shared/guards/api-key.guard';

@Module({
  imports: [TypeOrmModule.forFeature([VersionEntity]), MinioModule],
  controllers: [UpdateController, UpdatesController, UploadController],
  providers: [UpdateService, VersionRepository, ApiKeyGuard],
})
export class UpdateModule {}

