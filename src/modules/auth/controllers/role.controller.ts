import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
} from '@nestjs/common';
import { Permissions } from '../decorators/permission.decorator';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RolesService } from '../roles.service';

@Controller('roles')
export class RolesController {
    constructor(private readonly rolesService: RolesService) {}

    @Post()
    @Permissions('create-roles')
    create(@Body() createUserDto: CreateRoleDto) {
        return this.rolesService.create(createUserDto);
    }

    @Get()
    @Permissions('read-roles')
    getAll() {
        return this.rolesService.list();
    }

    @Get(':id')
    @Permissions('read-roles')
    findOne(@Param('id') id: string) {
        return this.rolesService.findOne(+id);
    }

    @Patch(':id')
    @Permissions('update-roles')
    update(@Param('id') id: string, @Body() updateUserDto: UpdateRoleDto) {
        return this.rolesService.update(+id, updateUserDto);
    }

    @Delete(':id')
    @Permissions('delete-roles')
    remove(@Param('id') id: string) {
        return this.rolesService.remove(+id);
    }
}
