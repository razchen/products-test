import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository, SelectQueryBuilder } from 'typeorm';
import { ProductService } from './product.service';
import { Product } from './entities/product.entity';

// Minimal chainable QB mock for findAll()
function makeQb() {
  const chain = {
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };
  const qb = chain as unknown as jest.Mocked<SelectQueryBuilder<Product>>;
  return { qb, chain };
}

describe('ProductService', () => {
  let service: ProductService;
  let repo: jest.Mocked<Repository<Product>>;

  beforeEach(async () => {
    const repoMock: Partial<jest.Mocked<Repository<Product>>> = {
      save: jest.fn(),
      findOneOrFail: jest.fn(),
      delete: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: getRepositoryToken(Product), useValue: repoMock },
      ],
    }).compile();

    service = moduleRef.get(ProductService);
    repo = moduleRef.get(getRepositoryToken(Product));
    jest.clearAllMocks();
  });

  // create()
  it('create(): saves and returns product', async () => {
    const dto = { name: 'Book', description: 'Nice', price: 10, stock: 3 };
    repo.save.mockResolvedValue({ id: 1, ...dto } as Product);

    const out = await service.create(dto as any);

    expect(repo.save).toHaveBeenCalledWith(dto);
    expect(out).toEqual(expect.objectContaining({ id: 1, name: 'Book' }));
  });

  // findAll() defaults: page=1, limit=5, sortBy=created_at ASC
  it('findAll(): default paging + sorting', async () => {
    const { qb, chain } = makeQb();
    (repo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
    chain.getManyAndCount.mockResolvedValue([[{ id: 1 } as Product], 1]);

    const res = await service.findAll();

    expect(chain.orderBy).toHaveBeenCalledWith('product.created_at', 'ASC');
    expect(chain.skip).toHaveBeenCalledWith(0); // (page 1 - 1) * 5
    expect(chain.take).toHaveBeenCalledWith(5); // LIMIT = 5
    expect(res).toEqual({ items: [{ id: 1 }], total: 1, page: 1, limit: 5 });
  });

  // findAll() with search + page + sortDir DESC + sortBy name
  it('findAll(): applies search, sort, and paging', async () => {
    const { qb, chain } = makeQb();
    (repo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
    chain.getManyAndCount.mockResolvedValue([[{ id: 2 } as Product], 7]);

    const res = await service.findAll({
      search: 'ramen',
      page: 2,
      sortBy: 'name',
      sortDir: 'DESC',
    } as any);

    // search uses Brackets internally; we just verify andWhere was called
    expect(chain.andWhere).toHaveBeenCalledTimes(1);
    expect(chain.orderBy).toHaveBeenCalledWith('product.name', 'DESC');
    expect(chain.skip).toHaveBeenCalledWith(5); // (2-1)*5
    expect(chain.take).toHaveBeenCalledWith(5);
    expect(res).toEqual({
      items: [{ id: 2 }],
      total: 7,
      page: 2,
      limit: 5,
    });
  });

  // findOne()
  it('findOne(): returns product by id', async () => {
    repo.findOneOrFail.mockResolvedValue({ id: 9 } as Product);

    await expect(service.findOne(9)).resolves.toEqual({ id: 9 });
    expect(repo.findOneOrFail).toHaveBeenCalledWith({ where: { id: 9 } });
  });

  // update()
  it('update(): merges fields and saves', async () => {
    repo.findOneOrFail.mockResolvedValue({
      id: 4,
      name: 'Old',
      description: 'd',
      price: 1,
      stock: 1,
    } as Product);
    repo.save.mockResolvedValue({
      id: 4,
      name: 'New',
      description: 'd',
      price: 1,
      stock: 1,
    } as Product);

    const out = await service.update(4, { name: 'New' } as any);

    expect(repo.findOneOrFail).toHaveBeenCalledWith({ where: { id: 4 } });
    expect(repo.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: 4, name: 'New' }),
    );
    expect(out.name).toBe('New');
  });

  // remove()
  it('remove(): finds entity then deletes by entity object', async () => {
    const found = { id: 3 } as Product;
    repo.findOneOrFail.mockResolvedValue(found);
    repo.delete.mockResolvedValue({} as any);

    await expect(service.remove(3)).resolves.toBe(true);

    expect(repo.findOneOrFail).toHaveBeenCalledWith({ where: { id: 3 } });
    // service calls delete(product) (criteria object), not delete(id)
    expect(repo.delete).toHaveBeenCalledWith(found);
  });
});
