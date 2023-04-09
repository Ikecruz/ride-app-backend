import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from "@nestjs/common";
import { CreateDriverPromoDto } from "../dto/create-driver-promo.dto";
import { UpdateDriverPromoDto } from "../dto/update-driver-promo.dto";
import { DriverPromoService } from "../services/driver-promo.service";
import { Permissions } from "src/modules/auth/decorators/permission.decorator";

@Controller("driver-promos")
export class DriverPromoController {

    constructor(
        private readonly driverPromoService: DriverPromoService
    ){}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions("browse-promos")
    list() {
        return this.driverPromoService.list()
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @Permissions("create-promos")
    create(
        @Body() dto: CreateDriverPromoDto
    ) {
        return this.driverPromoService.create(dto)
    }

    @Patch(':id')
    @HttpCode(HttpStatus.CREATED)
    @Permissions("update-promos")
    update(
        @Param('id') id: string,
        @Body() dto: UpdateDriverPromoDto
    ){
        return this.driverPromoService.update(+id, dto);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions("read-promos")
    findOne(
        @Param('id') id: string
    ) {
        return this.driverPromoService.findOne(+id)
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions("delete-promos")
    remove(
        @Param('id') id: string
    ){
        return this.driverPromoService.remove(+id)
    }

}