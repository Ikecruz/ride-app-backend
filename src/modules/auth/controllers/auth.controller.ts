import { RefreshTokenDto } from './../dto/refresh-token.dto';
import {
    Controller,
    Post,
    Get,
    Body,
    Req,
    HttpCode,
    HttpStatus,
    Patch,
    UploadedFile,
    UseInterceptors,
    HttpException,
    BadRequestException,
} from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { Guest } from '../decorators/public.decorator';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { BypassVerification } from '../decorators/bypass-verification.decorator';
import { UsersService } from 'src/modules/users/users.service';
import { UpdateUserDto } from 'src/modules/users/dto/update-user.dto';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService,
    ) {}

    @Guest()
    @BypassVerification()
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(@Body() registerDto: RegisterDto): Promise<any> {
        return await this.authService.register(registerDto);
    }

    @Guest()
    @BypassVerification()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto): Promise<any> {
        return await this.authService.login(loginDto);
    }

    @Get('profile')
    @HttpCode(HttpStatus.OK)
    async profile(@Req() request): Promise<any> {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return await this.authService.profile(sub);
    }

    @BypassVerification()
    @Patch('profile')
    @HttpCode(HttpStatus.CREATED)
    async updateInfo(
        @Req() request,
        @Body() updateProfileDto: UpdateProfileDto,
    ): Promise<any> {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return await this.usersService.update(+sub, updateProfileDto);
    }

    @Guest()
    @BypassVerification()
    @Post('refresh')
    @HttpCode(HttpStatus.CREATED)
    async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
        return await this.authService.refreshToken(refreshTokenDto);
    }
    @BypassVerification()
    @Patch('picture')
    @HttpCode(HttpStatus.CREATED)
    @UseInterceptors(
        FileInterceptor('image', {
            storage: diskStorage({
                destination: './uploads',
                filename: (_req, _file, callback) => {
                    callback(null, 'photo' + Date.now() + '.png');
                },
            }),
            fileFilter: (req: any, file: any, cb: any) => {
                if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
                    // Allow storage of file
                    cb(null, true);
                } else {
                    // Reject file
                    cb(new HttpException(`Unsupported file type ${extname(file.originalname)}`, HttpStatus.BAD_REQUEST), false);
                }
            }
                  
        }),
    )
    async updatePicture(
        @Req() req,
        @UploadedFile() image: Express.Multer.File,
    ) {
        const { sub, ..._ }: { sub: number; _: any } = req.user;
        if (req.fileValidationError) {
            throw new BadRequestException(req.fileValidationError);
        }
        if (!image) {
            throw new BadRequestException('invalid file');
        }
        return await this.authService.uploadPhoto(sub, image);
    }
}
