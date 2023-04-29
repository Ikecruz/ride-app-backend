import { IsNotEmpty, IsNumber } from 'class-validator';
import { RecordIsActive } from 'src/common/decorators/record_active.decorator';

export class CancelRideDto {
    @IsNotEmpty()
    @IsNumber()
    // @RecordIsActive('cancelReason.is_active',"id")
    cancel_reason: string;
}
