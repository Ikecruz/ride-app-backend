import { PartialType } from '@nestjs/mapped-types';
import { CreateSoSOptionsDto } from './create-sos-options.dto';

export class UpdateSoSOptionsDto extends PartialType(CreateSoSOptionsDto) {}
