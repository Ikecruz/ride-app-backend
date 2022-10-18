import { Injectable ,Inject} from "@nestjs/common";
import { forwardRef } from "@nestjs/common/utils";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy,Profile, VerifyCallback } from "passport-google-oauth20";
import { UsersService } from "src/modules/users/users.service";
import { AuthService } from "../auth.service";
import configuration from './../../../../configs'

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy,'google'){
    constructor(@Inject(forwardRef(()=>AuthService))private authService:AuthService){
        super({
            clientID:configuration().google.credentials.clientId,
            clientSecret:configuration().google.credentials.clientSecret,
            callbackURL:'http://localhost:3000/api/v1/auth/google/redirect',
            scope:['email','profile']
        })
    }
    validate(accessToken:string,refreshToken:string,profile:Profile,done:VerifyCallback){
        const info = {
            provider: 'google',
            providerId: profile.id,
            email: profile.emails[0].value,
            name:profile.displayName
          };
        const details = this.authService.registerOrLoginWithGoogle(profile)
        done(null,details)
    }
}