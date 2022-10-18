import { BadRequestException, ForbiddenException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { PasswordHash } from './password.hash';
import configuration from './../../../configs'
import { LoginDto } from './dto/login.dto';
import { Profile } from 'passport-google-oauth20';
import { User } from '@prisma/client';


@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly passwordHash: PasswordHash,
        @Inject(forwardRef(() => UsersService))
        private readonly usersService: UsersService,
    ) {}

    async generateNewToken(userId: string, email: string): Promise<string> {
        const token = await this.jwtService.signAsync({
                email,
                sub: userId,
            }, {
                secret: <string>configuration().jwt.access.secret,
                expiresIn: configuration().jwt.access.signInOptions.expiresIn
            })
        return token
    }

    async validateUser(email: string, passwordText: string): Promise<object> {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new BadRequestException(`User ${email} not found`);
        }
        const passwordVerified = await this.passwordHash.verify(user.password, passwordText)
        if (! passwordVerified) {
            return null;
        }
        // return the user's data except password
        const { password, ...result } = user;
        return result;
    }

    async register(registerDto: RegisterDto): Promise<object> {
        const user = await this.usersService.create(registerDto)
        if (!user) {
            throw new BadRequestException(`Registration failed`);
        }
        const token = await this.generateNewToken(user.id, user.email)
        
        return {
            user, 
            token
        }
    }
    async registerOrLoginWithGoogle(profile:Profile){

        const info = {
            email:profile.emails[0].value,
            name:profile.displayName,
        }
        let user:User = await this.usersService.findByEmail(info.email)
        if (!user) {
            const newUser = await this.usersService.createWithGoogle(info)
            if (!newUser) {
                throw new BadRequestException(`Registration failed`);
            }
            user=newUser
    
        }
        const token = await this.generateNewToken(user.id as any, user.email)
        const{password,...rest} = user
        return {
            user:rest,
            token,
             isNew:user.number==null?true:false
        }
    }

    async login(loginDto: LoginDto): Promise<object> {
        const user = await this.usersService.findByEmail(loginDto.email)
        if (!user) {
            throw new ForbiddenException("Invalid credentials");
        }
        const passwordVerified = await this.passwordHash.verify(user.password, loginDto.password)
        if (!passwordVerified) {
            throw new ForbiddenException("Invalid credentials");
        }
        const token = await this.generateNewToken(user.id, user.email)

        // return the user's data except password
        const { password, ...result } = user;

        return {
            user: result,
            token
        }
    }

    async profile(id: number ): Promise<object> {
        const user =  await this.usersService.findOne(id);
        const {password, ...details} = user;
        return details;
    }
}
