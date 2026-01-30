import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private minioClient: Minio.Client;
  private bucketName: string;

  constructor(private configService: ConfigService) {
    // Đảm bảo luôn có giá trị, nếu thiếu thì dùng default an toàn
    this.bucketName =
      this.configService.get<string>('MINIO_BUCKET') || 'app-updates';

    const endPoint =
      this.configService.get<string>('MINIO_ENDPOINT') || 'localhost';

    // Parse port từ string (vì .env luôn là string) thành number
    const portString = this.configService.get<string>('MINIO_PORT');
    const port = portString ? parseInt(portString, 10) : 9000;

    // Ép kiểu MINIO_USE_SSL từ string -> boolean
    const useSSLString = this.configService.get<string>('MINIO_USE_SSL');
    const useSSL =
      useSSLString === 'true' ||
      useSSLString === '1' ||
      useSSLString === 'yes';

    const accessKey =
      this.configService.get<string>('MINIO_ACCESS_KEY') || 'minioadmin';
    const secretKey =
      this.configService.get<string>('MINIO_SECRET_KEY') || 'minioadmin';

    this.minioClient = new Minio.Client({
      endPoint,
      port,
      useSSL,
      accessKey,
      secretKey,
    });
  }

  async onModuleInit() {
    await this.ensureBucketExists();
  }

  private async ensureBucketExists(): Promise<void> {
    try {
      const exists = await this.minioClient.bucketExists(this.bucketName);
      if (!exists) {
        await this.minioClient.makeBucket(this.bucketName, 'us-east-1');
        this.logger.log(`Bucket ${this.bucketName} created successfully`);
      } else {
        this.logger.log(`Bucket ${this.bucketName} already exists`);
      }
    } catch (error: any) {
      this.logger.error(`Error ensuring bucket exists: ${error.message}`);
      throw error;
    }
  }

  async uploadFile(
    objectName: string,
    filePath: string,
    metaData?: Record<string, string>,
  ): Promise<void> {
    try {
      await this.minioClient.fPutObject(
        this.bucketName,
        objectName,
        filePath,
        metaData,
      );
      this.logger.log(`File uploaded successfully: ${objectName}`);
    } catch (error: any) {
      this.logger.error(`Error uploading file: ${error.message}`);
      throw error;
    }
  }

  async getPresignedDownloadUrl(
    objectName: string,
    expiry: number = 3600,
  ): Promise<string> {
    try {
      const url = await this.minioClient.presignedGetObject(
        this.bucketName,
        objectName,
        expiry,
      );
      return url;
    } catch (error: any) {
      this.logger.error(`Error generating presigned URL: ${error.message}`);
      throw error;
    }
  }

  async deleteFile(objectName: string): Promise<void> {
    try {
      await this.minioClient.removeObject(this.bucketName, objectName);
      this.logger.log(`File deleted successfully: ${objectName}`);
    } catch (error: any) {
      this.logger.error(`Error deleting file: ${error.message}`);
      throw error;
    }
  }

  async fileExists(objectName: string): Promise<boolean> {
    try {
      await this.minioClient.statObject(this.bucketName, objectName);
      return true;
    } catch (error: any) {
      if (error.code === 'NotFound') {
        return false;
      }
      throw error;
    }
  }
}
