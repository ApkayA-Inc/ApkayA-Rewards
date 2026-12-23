import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
const publicUser=(u:User)=>({id:u.id,email:u.email,displayName:u.displayName,role:u.role,status:u.status,emailVerifiedAt:u.emailVerifiedAt,createdAt:u.createdAt});
@Injectable()
export class AuthService {
 constructor(private readonly prisma:PrismaService,private readonly jwt:JwtService,private readonly config:ConfigService){}
 async register(dto:RegisterDto){
  const email=dto.email.trim().toLowerCase();
  if(await this.prisma.user.findUnique({where:{email}})) throw new ConflictException('An account with this email already exists.');
  const passwordHash=await hash(dto.password,this.config.get<number>('BCRYPT_ROUNDS',12));
  const user=await this.prisma.user.create({data:{email,passwordHash,displayName:dto.displayName.trim()}});
  return {user:publicUser(user),...(await this.issueToken(user))};
 }
 async login(dto:LoginDto){
  const email=dto.email.trim().toLowerCase();
  const user=await this.prisma.user.findUnique({where:{email}});
  const valid=user?await compare(dto.password,user.passwordHash):false;
  if(!user||!valid||user.status!=='ACTIVE') throw new UnauthorizedException('Invalid email or password.');
  await this.prisma.user.update({where:{id:user.id},data:{lastLoginAt:new Date()}});
  return {user:publicUser(user),...(await this.issueToken(user))};
 }
 async profile(userId:string){
  const user=await this.prisma.user.findUnique({where:{id:userId}});
  if(!user||user.status!=='ACTIVE') throw new UnauthorizedException();
  return {user:publicUser(user)};
 }
 private async issueToken(user:User){
  const accessToken=await this.jwt.signAsync({sub:user.id,email:user.email,role:user.role});
  return {accessToken,tokenType:'Bearer',expiresIn:this.config.get<string>('JWT_ACCESS_TTL','15m')};
 }
}