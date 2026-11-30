import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateTemplateDto {
    @IsBoolean()
    is_active: boolean;


    @IsOptional()
    @IsBoolean()
    default: boolean;
}
