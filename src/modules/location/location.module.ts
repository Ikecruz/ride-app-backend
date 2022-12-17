import { Module, Global } from '@nestjs/common';
import { CitiesController } from './controllers/cities.controller';
import { CountriesController } from './controllers/countries.controller';
import { StatesController } from './controllers/states.controller';
import { CitiesService } from './services/cities.service';
import { CountriesService } from './services/countries.service';
import { StatesService } from './services/states.service';

@Global()
@Module({
    controllers: [CountriesController, StatesController, CitiesController],
    providers: [CountriesService, StatesService, CitiesService],
    exports: [ CountriesService, StatesService, CitiesService ],
})
export class LocationModule {}
