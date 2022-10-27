import { Injectable } from "@nestjs/common";
import { HttpStatus } from "@nestjs/common/enums";
import { HttpException } from "@nestjs/common/exceptions";
import { MailService } from "../mail/mail.service";
import { OtpService } from "../otp/otp.service";
import { SmsService } from "../sms/sms.service";
import { UsersService } from "../users/users.service";

@Injectable()
export class VerificationService{
    constructor(private readonly otpService:OtpService,private readonly mailService:MailService,private readonly smsService:SmsService,private readonly userService:UsersService){}
    async sendNumberVerificationOtp(userId:number){
        const user = await this.userService.findOne(userId)
        const token = await this.otpService.create(user.id,'phone')
        const body = `Your ride number verification otp ${token}`
        const sent = await this.smsService.sendSMS(user.phone,body)
        if (sent.errorMessage!=null) {
            throw new HttpException('An error occured',HttpStatus.INTERNAL_SERVER_ERROR)
        }
        return {success:true}
    }
    async sendEmailVerificationOtp(userId:number){
        const user = await this.userService.findOne(userId)
        const token = await this.otpService.create(user.id,'phone')
        const sent = await this.mailService.sendMail(user.email,'Hi there verify your email','verify-mail',{token:token,email:user.email})
        return {success:true}
    }
    async verifyEmailOtp(userId:number,token:string){
        await this.otpService.verify(token,userId,'email')
        await this.userService.updateEmailVerified(userId)
        return {success:true}
    }
    async verifyNumberOtp(userId:number,token:string){
        await this.otpService.verify(token,userId,'phone')
        await this.userService.updatePhoneVerified(userId)
        return {success:true}
    }
}