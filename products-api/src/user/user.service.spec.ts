import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository, SelectQueryBuilder, ObjectLiteral } from 'typeorm';
import { UserService } from './user.service';
import { User } from './entities/user.entity';

function makeQbMock<T extends ObjectLiteral>() {
  // chainable stubs
  const chain = {
    where: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };
  // Cast once to the QB type
  const qb = chain as unknown as jest.Mocked<SelectQueryBuilder<T>>;
  return { qb, chain };
}

describe('UserService', () => {
  let service: UserService;
  let repo: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOneOrFail: jest.fn(),
            delete: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(UserService);
    repo = module.get(getRepositoryToken(User));
    jest.clearAllMocks();
  });

  it('findAll(): paginates & sorts with defaults', async () => {
    const { qb, chain } = makeQbMock<User>();
    repo.createQueryBuilder.mockReturnValue(qb);

    chain.getManyAndCount.mockResolvedValue([[{ id: 1 } as User], 1]);

    const res = await service.findAll({} as any);
    expect(chain.skip).toHaveBeenCalledWith(0);
    expect(chain.take).toHaveBeenCalledWith(10);
    expect(chain.orderBy).toHaveBeenCalledWith('user.created_at', 'DESC');
    expect(res).toEqual({ items: [{ id: 1 }], total: 1, page: 1, limit: 10 });
  });

  // --- findAll (with search + sort asc by name + page 2) ---
  it('findAll(): applies search, sortBy=name asc, page=2', async () => {
    const { qb, chain } = makeQbMock<User>();
    repo.createQueryBuilder.mockReturnValue(qb);

    chain.getManyAndCount.mockResolvedValue([[{ id: 2 } as User], 11]);

    const res = await service.findAll({
      page: 2,
      search: 'raz',
      sortBy: 'name',
      sortDir: 'asc',
    } as any);

    expect(chain.where).toHaveBeenCalledWith('user.name LIKE :term', {
      term: '%raz%',
    });
    // page 2, limit 10 -> skip 10, take 10
    expect(chain.skip).toHaveBeenCalledWith(10);
    expect(chain.take).toHaveBeenCalledWith(10);
    expect(chain.orderBy).toHaveBeenCalledWith('user.name', 'ASC');
    expect(res.page).toBe(2);
    expect(res.items).toHaveLength(1);
  });

  // --- findOne ---
  it('findOne(): returns user when found', async () => {
    repo.findOneOrFail.mockResolvedValue({ id: 5 } as User);
    await expect(service.findOne(5)).resolves.toEqual({ id: 5 });
    expect(repo.findOneOrFail).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it('findOne(): bubbles not-found error', async () => {
    repo.findOneOrFail.mockRejectedValue(new Error('not found'));
    await expect(service.findOne(123)).rejects.toThrow('not found');
  });

  // --- update ---
  it('update(): merges fields and saves', async () => {
    repo.findOneOrFail.mockResolvedValue({
      id: 9,
      name: 'Old',
      email: 'a@a.com',
    } as User);
    repo.save.mockResolvedValue({
      id: 9,
      name: 'New',
      email: 'a@a.com',
    } as User);

    const out = await service.update(9, { name: 'New' } as any);
    expect(repo.findOneOrFail).toHaveBeenCalledWith({ where: { id: 9 } });
    expect(repo.save).toHaveBeenCalledWith({
      id: 9,
      name: 'New',
      email: 'a@a.com',
    });
    expect(out.name).toBe('New');
  });

  // --- remove ---
  it('remove(): deletes and returns true', async () => {
    repo.delete.mockResolvedValue({} as any);
    await expect(service.remove(7)).resolves.toBe(true);
    expect(repo.delete).toHaveBeenCalledWith(7);
  });
});
