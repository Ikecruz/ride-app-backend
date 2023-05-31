import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApprovalsService } from '../services/approvals.service';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { User } from '@prisma/client';
import { UpdateDocumentDto } from '../dto/update-document.dto';

@Controller('approvals')
export class ApprovalsController {
    constructor(private readonly approvalService: ApprovalsService) {}

    @Get()
    list() {
        return this.approvalService.listAll();
    }

    @Get('/by-manager')
    listForManagers(@AuthUser() user: User) {
        return this.approvalService.listForAccountManager(user.id);
    }

    @Patch()
    update(@AuthUser() user: User, @Body() dto: UpdateDocumentDto) {
        return this.approvalService.approve(user.id, dto);
    }
}
