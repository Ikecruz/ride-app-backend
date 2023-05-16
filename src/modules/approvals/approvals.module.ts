import { Module } from '@nestjs/common';
import { ApprovalsService } from './services/approvals.service';
import { ApprovalsController } from './controllers/approvals.controller';

@Module({
  providers: [ApprovalsService],
  controllers: [ApprovalsController]
})
export class ApprovalsModule {}
