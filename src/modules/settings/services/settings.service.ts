import { Injectable } from '@nestjs/common';
import { Setting } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { UpdateSettings } from '../dto/update-settings.dto';
@Injectable()
export class SettingsService {
    constructor(private readonly ormService: OrmService) {}

    async list() : Promise<Setting[]> {
        return await this.ormService.setting.findMany({
            select: {
                key: true,
                value: true,
                created_at: true,
                updated_at: true,

            }
        });
    }

    async update(dto: UpdateSettings): Promise<Setting> {
        return await this.ormService.setting.update({
            where: {
                key: dto.key,
            },
            data: {
                value: dto.value,
            },
        });
    }
}
