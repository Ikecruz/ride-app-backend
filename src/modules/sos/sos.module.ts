import { Module } from '@nestjs/common';
import { SosService } from './services/sos.service';
import { SosOptionsService } from './services/sosoptions.service';
import { SosContactsService } from './services/soscontacts.service';
import { SoscontactsController } from './controllers/soscontacts.controller';
import { SosoptionsController } from './controllers/sosoptions.controller';
import { SosController } from './controllers/sos.controller';
import { MediaModule } from '../media/media.module';
import { SettingsModule } from '../settings/settings.module';

@Module({
    imports: [MediaModule, SettingsModule],
    providers: [SosService, SosOptionsService, SosContactsService],
    controllers: [SoscontactsController, SosoptionsController, SosController],
})
export class SosModule {}
