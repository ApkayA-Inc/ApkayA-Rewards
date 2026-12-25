import { Module } from '@nestjs/common';
import { VirtualMiningController } from './virtual-mining.controller';
import { VirtualMiningService } from './virtual-mining.service';

@Module({
  controllers: [VirtualMiningController],
  providers: [VirtualMiningService],
})
export class VirtualMiningModule {}
