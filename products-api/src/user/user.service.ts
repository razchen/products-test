import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { Pagination } from 'src/types/pagination';
import { UserQueryDto } from './dto/user.query.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepo.create(createUserDto);
    return this.userRepo.save(user);
  }

  async findAll(q: UserQueryDto): Promise<Pagination<User>> {
    const LIMIT = 10;
    const page = q.page || 1;
    const search = q.search || '';

    const sortDir = q.sortDir?.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    const qb = this.userRepo.createQueryBuilder('user');
    const term = `%${search}%`;

    if (search) {
      qb.where('user.name LIKE :term', { term });
    }

    const sortMap: Record<string, string> = {
      name: 'user.name',
      created_at: 'user.created_at',
    };
    const sortByRaw = q.sortBy ?? 'created_at';
    const sortCol = sortMap[sortByRaw] ?? 'user.created_at';

    qb.skip((page - 1) * LIMIT);
    qb.take(LIMIT);
    qb.orderBy(sortCol, sortDir);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit: LIMIT };
  }

  async findOne(id: number): Promise<User> {
    return await this.userRepo.findOneOrFail({ where: { id } });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    let user = await this.userRepo.findOneOrFail({ where: { id } });

    user = { ...user, ...updateUserDto };

    return await this.userRepo.save(user);
  }

  async remove(id: number): Promise<boolean> {
    await this.userRepo.delete(id);
    return true;
  }
}
