import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UpdateSettings } from '../dto/update-settings.dto';
@Injectable()
export class SettingsService {
    constructor(private readonly ormService: OrmService) {}

    async list() {
        return await this.ormService.setting.findMany({
            select: {
                key: true,
                value: true,

            }
        });
    }

    async update(dto: UpdateSettings) {
        await this.ormService.setting.update({
            where: {
                key: dto.key,
            },
            data: {
                value: dto.value,
            },
        });
    }
}
