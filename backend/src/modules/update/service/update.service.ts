import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { VersionRepository } from '../repository/version.repository';
import { MinioService } from '../../../infrastructure/minio/minio.service';
import {
  CheckUpdateDto,
  PubListDto,
  CheckUpdateResponseDto,
  PubListResponseDto,
  VersionResponseDto,
  UploadVersionDto,
} from '../dto';
import { VersionEntity } from '../../../infrastructure/postgres/entities/version.entity';
import * as semver from 'semver';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UpdateService {
  private readonly logger = new Logger(UpdateService.name);

  constructor(
    private readonly versionRepository: VersionRepository,
    private readonly minioService: MinioService,
  ) {}

  async checkUpdate(dto: CheckUpdateDto): Promise<CheckUpdateResponseDto> {
    this.logger.log(
      `Checking update for version ${dto.currentVersion} on ${dto.platform}`,
    );

    const latestVersion = await this.versionRepository.findLatestByPlatform(
      dto.platform,
    );

    if (!latestVersion) {
      return {
        hasUpdate: false,
        currentVersion: dto.currentVersion,
      };
    }

    const hasUpdate = semver.gt(latestVersion.version, dto.currentVersion);

    if (!hasUpdate) {
      return {
        hasUpdate: false,
        currentVersion: dto.currentVersion,
      };
    }

    const downloadUrl = await this.minioService.getPresignedDownloadUrl(
      latestVersion.minioFilePath,
      3600, // 1 hour expiry
    );

    return {
      hasUpdate: true,
      currentVersion: dto.currentVersion,
      isMandatory: latestVersion.isMandatory,
      latestVersion: {
        id: latestVersion.id,
        version: latestVersion.version,
        platform: latestVersion.platform,
        checksum: latestVersion.checksum,
        isMandatory: latestVersion.isMandatory,
        releaseNotes: latestVersion.releaseNotes,
        fileSize: latestVersion.fileSize,
        downloadUrl,
        createdAt: latestVersion.createdAt,
      },
    };
  }

  async pubList(dto: PubListDto): Promise<PubListResponseDto> {
    this.logger.log(
      `Fetching version list for platform: ${dto.platform || 'all'}`,
    );

    // Đảm bảo limit/offset luôn là number (không undefined)
    const limit = dto.limit ?? 10;
    const offset = dto.offset ?? 0;

    const [versions, total] = await this.versionRepository.findAll(
      dto.platform,
      limit,
      offset,
    );

    const versionResponses = await Promise.all(
      versions.map((version) => this.mapToVersionResponse(version)),
    );

    return {
      versions: versionResponses,
      total,
      limit,
      offset,
    };
  }

  async uploadVersion(
    dto: UploadVersionDto,
    filePath: string,
  ): Promise<VersionResponseDto> {
    this.logger.log(`Uploading version ${dto.version} for ${dto.platform}`);

    // Validate semantic version
    if (!semver.valid(dto.version)) {
      throw new BadRequestException('Invalid semantic version format');
    }

    // Check if version already exists
    const existingVersion = await this.versionRepository.findByVersionAndPlatform(
      dto.version,
      dto.platform,
    );

    if (existingVersion) {
      throw new BadRequestException(
        `Version ${dto.version} for ${dto.platform} already exists`,
      );
    }

    // Calculate file checksum
    const checksum = await this.calculateFileChecksum(filePath);

    // Get file size
    const fileSize = fs.statSync(filePath).size;

    // Upload to MinIO
    const fileExtension = path.extname(filePath);
    const minioObjectName = `${dto.platform}/${dto.version}${fileExtension}`;
    
    await this.minioService.uploadFile(minioObjectName, filePath, {
      'Content-Type': 'application/octet-stream',
      version: dto.version,
      platform: dto.platform,
    });

    // Save to database
    const versionEntity = new VersionEntity();
    versionEntity.version = dto.version;
    versionEntity.platform = dto.platform;
    versionEntity.minioFilePath = minioObjectName;
    versionEntity.checksum = checksum;
    versionEntity.isMandatory = dto.isMandatory || false;
    versionEntity.releaseNotes = dto.releaseNotes || '';
    versionEntity.fileSize = fileSize;

    const savedVersion = await this.versionRepository.save(versionEntity);

    this.logger.log(`Version ${dto.version} uploaded successfully`);

    return this.mapToVersionResponse(savedVersion);
  }

  private async calculateFileChecksum(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = fs.createReadStream(filePath);

      stream.on('data', (data) => hash.update(data));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }

  private async mapToVersionResponse(
    version: VersionEntity,
  ): Promise<VersionResponseDto> {
    return {
      id: version.id,
      version: version.version,
      platform: version.platform,
      checksum: version.checksum,
      isMandatory: version.isMandatory,
      releaseNotes: version.releaseNotes,
      fileSize: version.fileSize,
      createdAt: version.createdAt,
    };
  }
}

