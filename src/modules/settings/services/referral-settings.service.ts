import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { SetReferralBonusSettings } from '../dto/referral/set-referral-settings.dto';
@Injectable()
 export class ReferralSettingsService {
    constructor(private readonly ormService:OrmService){}
    async setReferralBonusSettings(data:SetReferralBonusSettings){
      const exist = await this.ormService.referralSettings.findFirst()
      if(exist){
         await this.ormService.referralSettings.update({
            where:{
               id:exist.id
            },
            data
         })
         return {
            success:true
         }
      }
      const info = await this.ormService.referralSettings.create({data})
      return {
         success:true
      }
    }
    async getReferralBonusSettings(){
      const info = await this.ormService.referralSettings.findFirst()
      return info || {}
    }
 }
