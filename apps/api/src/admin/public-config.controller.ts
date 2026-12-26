import { Controller, Get, Header } from '@nestjs/common';
import { AdminConfigService } from './admin-config.service';

@Controller('config')
export class PublicConfigController {
  constructor(private readonly config: AdminConfigService) {}

  @Get('public')
  @Header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
  getPublicConfig() {
    return this.config.getPublicState();
  }
}
