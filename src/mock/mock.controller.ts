import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Patch,
    Post,
    Req,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { IsEmail, IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { JwtService } from '@nestjs/jwt';
import { loadDb, publicUser, saveDb } from './mock-store';
import { MockJwtGuard } from './mock-jwt.guard';

export class LoginDto {
    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    password?: string;

    @IsIn(['email', 'phone'])
    provider: 'email' | 'phone';
}

export class UpdateProfileDto {
    @IsOptional()
    @IsString()
    first_name?: string;

    @IsOptional()
    @IsString()
    last_name?: string;
}

export class CreditDto {
    @Type(() => Number)
    @IsNumber()
    @Min(0.01)
    amount: number;
}

@Controller()
export class MockController {
    constructor(private readonly jwtService: JwtService) {}

    @Post('auth/login')
    @HttpCode(HttpStatus.OK)
    login(@Body() body: LoginDto) {
        const db = loadDb();
        const user =
            body.provider === 'phone'
                ? db.users.find((entry) => entry.phone === body.phone)
                : db.users.find(
                      (entry) =>
                          entry.email.toLowerCase() ===
                          String(body.email || '').toLowerCase(),
                  );

        if (!user || !body.password || user.password !== body.password) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return {
            user: publicUser(user),
            accessToken: this.jwtService.sign({
                sub: user.id,
                email: user.email,
            }),
        };
    }

    @Get('auth/profile')
    @UseGuards(MockJwtGuard)
    profile(@Req() request) {
        const db = loadDb();
        const user = db.users.find((entry) => entry.id === request.user.sub);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        return publicUser(user);
    }

    @Patch('auth/profile')
    @UseGuards(MockJwtGuard)
    updateProfile(@Req() request, @Body() body: UpdateProfileDto) {
        const db = loadDb();
        const user = db.users.find((entry) => entry.id === request.user.sub);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        if (body.first_name !== undefined) {
            user.first_name = body.first_name;
        }
        if (body.last_name !== undefined) {
            user.last_name = body.last_name;
        }
        saveDb(db);
        return publicUser(user);
    }

    @Get('trips')
    @UseGuards(MockJwtGuard)
    trips() {
        return loadDb().trips;
    }

    @Post('payments/credits')
    @UseGuards(MockJwtGuard)
    @HttpCode(HttpStatus.CREATED)
    credit(@Req() request, @Body() body: CreditDto) {
        const db = loadDb();
        const user = db.users.find((entry) => entry.id === request.user.sub);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const amount = Number(body.amount);
        user.account_balance = Number((user.account_balance + amount).toFixed(2));
        const transaction = {
            id: db.transactions.length + 1,
            user_id: user.id,
            amount,
            type: 'credit' as const,
            created_at: new Date().toISOString(),
        };
        db.transactions.push(transaction);
        saveDb(db);
        return {
            account_balance: user.account_balance,
            transaction,
        };
    }
}
