import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { CurrentUser, AuthenticatedUser } from './current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
@Controller('auth')
export class AuthController {
 constructor(private readonly auth:AuthService){}
 @Post('register') @Throttle({default:{limit:5,ttl:60000}})
 register(@Body() dto:RegisterDto){return this.auth.register(dto);}
 @Post('login') @Throttle({default:{limit:10,ttl:60000}})
 login(@Body() dto:LoginDto){return this.auth.login(dto);}
 @Get('me') @UseGuards(AuthGuard('jwt'))
 me(@CurrentUser() user:AuthenticatedUser){return this.auth.profile(user.userId);}
}