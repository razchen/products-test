// product.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

describe('ProductController', () => {
  let controller: ProductController;
  let service: jest.Mocked<ProductService>;

  beforeEach(async () => {
    const serviceMock: jest.Mocked<ProductService> = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<ProductService>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [{ provide: ProductService, useValue: serviceMock }],
    }).compile();

    controller = module.get(ProductController);
    service = module.get(ProductService) as jest.Mocked<ProductService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('POST /products → delegates create to service', async () => {
    const dto = {
      name: 'Book',
      description: 'Nice',
      price: 10,
      stock: 5,
    } as any;
    const created = { id: 1, ...dto } as any;
    service.create.mockResolvedValue(created);

    const res = await controller.create(dto);

    expect(service.create).toHaveBeenCalledWith(dto);
    expect(res).toEqual(created);
  });

  it('GET /products → forwards query to service', async () => {
    const q = {
      page: 2,
      limit: 10,
      sortBy: 'createdAt',
      sortDir: 'desc',
    } as any;
    const pagination = {
      items: [{ id: 2 }],
      total: 12,
      page: 2,
      limit: 10,
    };
    service.findAll.mockResolvedValue(pagination as any);

    const res = await controller.findAll(q);

    expect(service.findAll).toHaveBeenCalledWith(q);
    expect(res).toEqual(pagination);
  });

  it('GET /products/:id → delegates findOne to service', async () => {
    const product = { id: 42, name: 'Gadget' } as any;
    service.findOne.mockResolvedValue(product);

    const res = await controller.findOne(42);

    expect(service.findOne).toHaveBeenCalledWith(42);
    expect(res).toEqual(product);
  });

  it('PATCH /products/:id → delegates update to service', async () => {
    const dto = { name: 'Updated', price: 99 } as any;
    const updated = { id: 10, ...dto };
    service.update.mockResolvedValue(updated);

    const res = await controller.update(10, dto);

    expect(service.update).toHaveBeenCalledWith(10, dto);
    expect(res).toEqual(updated);
  });

  it('DELETE /products/:id → delegates remove to service', async () => {
    service.remove.mockResolvedValue(true);

    const res = await controller.remove(7);

    expect(service.remove).toHaveBeenCalledWith(7);
    expect(res).toBe(true);
  });
});
