import { Controller, Get } from '@nestjs/common';
import { UsersRepository } from './repository/users.repository';

@Controller('users')
export class UsersController {
  constructor(private readonly usersRepository: UsersRepository) {}

  // Lista de usuarios con su foto (sin password)
  @Get()
  findAll() {
    return this.usersRepository.findAll();
  }
}
