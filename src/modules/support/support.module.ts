import { Module } from '@nestjs/common';
import { SupportQuestionController } from './controllers/support-questions.controller';
import { SupportCategoriesController } from './controllers/support-categories.controller';
import { SupportQuestionService } from './services/support-questions.service';
import { SupportCategoriesService } from './services/support-categories.service';

@Module({
    providers: [SupportQuestionService, SupportCategoriesService],
    controllers: [SupportQuestionController, SupportCategoriesController],
})
export class SupportModule {}
