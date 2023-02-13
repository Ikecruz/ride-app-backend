import { Controller, Get, HttpCode, HttpStatus } from "@nestjs/common";
import { Permissions } from "src/modules/auth/decorators/permission.decorator";
import { AccountManagerService } from "../services/account-manager.service";

@Controller("account-managers")
export class AccountManagerController {

    constructor (
        private readonly accountManagerService: AccountManagerService
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions("browse-account-manager")
    list () {
        return this.accountManagerService.list()
    }

    @Get("without-supervisor")
    @HttpCode(HttpStatus.OK)
    @Permissions("browse-account-manager")
    managerWithoutSupervisor () {
        return this.accountManagerService.managerWithoutSupervisor()
    }

}