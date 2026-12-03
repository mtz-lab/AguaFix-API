import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { StorageModule } from '../storage/storage.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [UsersModule, StorageModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
