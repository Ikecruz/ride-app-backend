// import {
//     forwardRef,
//     HttpException,
//     HttpStatus,
//     Inject,
//     Injectable,
// } from '@nestjs/common';
// import { OrmService } from 'src/database/orm.service';

// import { UsersService } from 'src/modules/users/users.service';

// @Injectable()
// export class ReferralService {
//     constructor(
//         private readonly ormService: OrmService,
//         private readonly userService: UsersService,
//     ) {}
//     async addReferral(userId: number, ref: string) {
//         const { phone } = await this.ormService.user.findUnique({
//             where: {
//                 referral_code: ref,
//             },
//             select: {
//                 phone: true,
//             },
//         });
//         if (!phone) {
//             throw new HttpException(
//                 'Referral Incorrect',
//                 HttpStatus.EXPECTATION_FAILED,
//             );
//         }
//         console.log(phone);
//         const referrer = await this.userService.findByPhone(phone);
//         const user = await this.userService.findOne(userId);
//         const isReferred = await this.ormService.referral.findFirst({
//             where: {
//                 user_id: userId,
//             },
//         });
//         if (isReferred) {
//             throw new HttpException(
//                 'User is already referred',
//                 HttpStatus.BAD_REQUEST,
//             );
//         }
//         const referral = await this.ormService.referral.create({
//             data: {
//                 user_id: userId,
//                 referrer_id: referrer.id,
//             },
//         });
//         return referral;
//     }
//     async getAllForUser(user_id) {
//         const referrals = await this.ormService.referral.findMany({
//             where: {
//                 referrer_id: user_id,
//             },
//         });
//         return referrals;
//     }
//     async getAll() {
//         const referrals = await this.ormService.referral.findMany({
//             take: 20,
//         });
//         return referrals;
//     }
// }
