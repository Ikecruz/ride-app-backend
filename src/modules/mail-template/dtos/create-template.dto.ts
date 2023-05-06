import { TemplateType } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsNotEmpty, IsString } from 'class-validator';

export class CreateTemplateDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsIn(Object.values(TemplateType))
    template_type: TemplateType;

    @Transform(({ value }) =>
        value === 'true' ? true : value === 'false' ? false : value,
    )
    @IsBoolean()
    is_active: boolean;
}
