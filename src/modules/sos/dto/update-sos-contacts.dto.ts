import { PartialType } from '@nestjs/mapped-types';
import { CreateSoSContactsDto } from './create-sos-contacts.dto';

export class UpdateSoSContactsDto extends PartialType(CreateSoSContactsDto) {}
