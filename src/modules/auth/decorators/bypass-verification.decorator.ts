import { SetMetadata } from '@nestjs/common';

export const VERIFIED = 'isVerified';
export const BypassVerification = () => SetMetadata(VERIFIED, true);
