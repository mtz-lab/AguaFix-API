import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UsersRepository } from '../users/repository/users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../users/entities/user.entity';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly storageService: StorageService,
  ) {}

  async register(dto: CreateUserDto, photo?: Express.Multer.File): Promise<Omit<User, 'password'>> {
    const existingUser = await this.usersRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new BadRequestException('Ya existe un usuario registrado con ese correo');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Foto de perfil opcional: si viene se sube a S3 (carpeta users/)
    const photoUrl = photo ? await this.storageService.uploadFile(photo, 'users') : null;

    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      isNotificationEnabled: dto.isNotificationEnabled ?? false,
      photoUrl,
    });

    const savedUser = await this.usersRepository.save(user);
    const { password, ...userWithoutPassword } = savedUser;
    return userWithoutPassword;
  }

  async login(dto: LoginDto): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findByEmail(dto.email);
    if (!user) {
      throw new BadRequestException('Correo o contrasena invalidos');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Correo o contrasena invalidos');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
