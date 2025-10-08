// product.controller.spec.ts
import { Test } from '@nestjs/testing';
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

    const module = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [{ provide: ProductService, useValue: serviceMock }],
    }).compile();

    controller = module.get(ProductController);
    service = module.get(ProductService) as jest.Mocked<ProductService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates create to service', async () => {
    service.create.mockResolvedValue({ id: 1 } as any);
    const res = await controller.create({ name: 'Book', price: 10 } as any);
    expect(service.create).toHaveBeenCalledWith({ name: 'Book', price: 10 });
    expect(res).toEqual({ id: 1 });
  });
});
