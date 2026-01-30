import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VersionEntity } from '../../../infrastructure/postgres/entities/version.entity';
import { Platform } from '../../../shared/enums';
import * as semver from 'semver';

@Injectable()
export class VersionRepository {
  constructor(
    @InjectRepository(VersionEntity)
    private readonly versionRepo: Repository<VersionEntity>,
  ) {}

  async findAll(
    platform?: Platform,
    limit: number = 10,
    offset: number = 0,
  ): Promise<[VersionEntity[], number]> {
    const queryBuilder = this.versionRepo
      .createQueryBuilder('version')
      .where('version.isActive = :isActive', { isActive: true })
      .orderBy('version.createdAt', 'DESC');

    if (platform) {
      queryBuilder.andWhere('version.platform = :platform', { platform });
    }

    queryBuilder.skip(offset).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async findLatestByPlatform(platform: Platform): Promise<VersionEntity | null> {
    const versions = await this.versionRepo.find({
      where: {
        platform,
        isActive: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });

    if (versions.length === 0) {
      return null;
    }

    // Sort by semantic version
    const sortedVersions = versions.sort((a, b) => {
      return semver.rcompare(a.version, b.version);
    });

    return sortedVersions[0];
  }

  async findByVersionAndPlatform(
    version: string,
    platform: Platform,
  ): Promise<VersionEntity | null> {
    return this.versionRepo.findOne({
      where: {
        version,
        platform,
        isActive: true,
      },
    });
  }

  async save(version: VersionEntity): Promise<VersionEntity> {
    return this.versionRepo.save(version);
  }

  async deleteById(id: string): Promise<void> {
    await this.versionRepo.update(id, { isActive: false });
  }
}

