import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly logger = new Logger(ApiKeyGuard.name);
  private readonly apiKeys: Set<string>;

  constructor(private configService: ConfigService) {
    // Load API keys from environment variable
    const apiKeysString = this.configService.get<string>('API_KEYS') || '';
    this.apiKeys = new Set(
      apiKeysString.split(',').map((key) => key.trim()).filter((key) => key)
    );

    if (this.apiKeys.size === 0) {
      this.logger.warn(
        'No API keys configured! Set API_KEYS environment variable.'
      );
    } else {
      this.logger.log(`Loaded ${this.apiKeys.size} API key(s)`);
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';
    
    // Trong dev mode, cho phép không có API key hoặc dùng default key
    if (nodeEnv === 'development' && this.apiKeys.size === 0) {
      this.logger.warn('⚠️ Development mode: API key guard disabled (no API_KEYS configured)');
      return true; // Allow trong dev mode nếu chưa config API keys
    }
    
    const apiKey = this.extractApiKey(request);

    if (!apiKey) {
      this.logger.warn('No API key provided in request');
      throw new UnauthorizedException('API key is required');
    }

    if (!this.validateApiKey(apiKey)) {
      this.logger.warn(`Invalid API key attempted: ${apiKey.substring(0, 8)}...`);
      throw new UnauthorizedException('Invalid API key');
    }

    this.logger.log('API key validated successfully');
    return true;
  }

  private extractApiKey(request: Request): string | null {
    // Check Authorization header: "Bearer <api-key>"
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Check X-API-Key header
    const apiKeyHeader = request.headers['x-api-key'];
    if (apiKeyHeader && typeof apiKeyHeader === 'string') {
      return apiKeyHeader;
    }

    // Check query parameter (less secure, but convenient for testing)
    const apiKeyQuery = request.query.apiKey;
    if (apiKeyQuery && typeof apiKeyQuery === 'string') {
      return apiKeyQuery;
    }

    return null;
  }

  private validateApiKey(apiKey: string): boolean {
    return this.apiKeys.has(apiKey);
  }
}
