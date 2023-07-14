import { Controller, Get, Param } from '@nestjs/common';
import { VehicleModelsService } from '../services/vehicle-models.service';

@Controller('vehicle-models')
export class VehicleModelsController {
    constructor(private readonly vehicleModelService: VehicleModelsService) {}

    @Get()
    async list() {
        return this.vehicleModelService.list();
    }

    @Get('brand/:brand_id')
    async listByBrand(@Param('brand_id') brand_id: string) {
        return this.vehicleModelService.listByBrand(+brand_id);
    }

    @Get(':id')
    async find(@Param('id') id: string) {
        return this.vehicleModelService.find(+id);
    }
}
