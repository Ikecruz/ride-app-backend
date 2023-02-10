import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post } from "@nestjs/common";
import { Permissions } from "src/modules/auth/decorators/permission.decorator";
import { AssignAllManagersDto } from "../dtos/assign-all-managers.dto";
import { AssignSpecificManagersDto } from "../dtos/assign-specific-managers.dto";
import { SupervisorService } from "../services/supervisor.service";

@Controller('supervisor')
export class SupervisorController {

    constructor (
        private readonly supervisorService: SupervisorService
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    // @Permissions("browse-supervisors")
    list () {
        return this.supervisorService.list()
    }

    
    @Post("assign-all")
    @HttpCode(HttpStatus.CREATED)
    // @Permissions("update-supervisors")
    assignAll (
        @Body() dto: AssignAllManagersDto
    ) {
        return this.supervisorService.assignAllManagers(dto)
    }

    @Post("assign-specific")
    @HttpCode(HttpStatus.CREATED)
    // @Permissions("update-supervisors")
    assignSpecificUser (
        @Body() dto: AssignSpecificManagersDto
    ) {
        return this.supervisorService.assignSpecificManagers(dto)
    }

}