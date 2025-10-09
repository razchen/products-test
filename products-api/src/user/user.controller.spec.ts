// user.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';

describe('UserController', () => {
  let controller: UserController;
  let service: jest.Mocked<UserService>;

  beforeEach(async () => {
    const serviceMock: jest.Mocked<UserService> = {
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
    } as unknown as jest.Mocked<UserService>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: serviceMock }],
    }).compile();

    controller = module.get(UserController);
    service = module.get(UserService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('POST /users -> delegates create to service', async () => {
    const dto = { name: 'Joe Blow', email: 'joe@gmail.com', password: '12345' };
    const created = { id: 2, ...dto } as any;

    service.create.mockResolvedValue(created);

    const res = await controller.create(dto);

    expect(service.create).toHaveBeenCalledWith(dto);
    expect(res).toEqual(created);
  });

  it('PATCH /users/:id delegate update to service', async () => {
    const dto = { name: 'Joe Blow', email: 'joe@gmail.com', password: '12345' };
    const updated = { id: 2, ...dto } as any;

    service.update.mockResolvedValue(updated);

    const res = await controller.update(2, dto);

    expect(service.update).toHaveBeenCalledWith(2, dto);
    expect(res).toEqual(updated);
  });

  it('GET /users -> delegates findAll to service', async () => {
    const q = {
      page: 2,
      search: 'hello',
    } as any;

    const pagination = {
      items: [{ id: 2 }],
      page: 2,
      limit: 10,
      total: 100,
    } as any;

    service.findAll.mockResolvedValue(pagination);

    const res = await controller.findAll(q);

    expect(service.findAll).toHaveBeenCalledWith(q);
    expect(res).toEqual(pagination);
  });

  it('DELETE /users/:id -> delegates remove to service', async () => {
    service.remove.mockResolvedValue(true);

    const res = await controller.remove(5);

    expect(service.remove).toHaveBeenCalledWith(5);
    expect(res).toBe(true);
  });

  it('GET /users/:id -> delegates findOne to service', async () => {
    const user = {
      id: 5,
      name: 'Joe Blow',
      email: 'joe@gmail.com',
      password: '12345',
    } as any;
    service.findOne.mockResolvedValue(user);

    const res = await service.findOne(5);

    expect(service.findOne).toHaveBeenCalledWith(5);
    expect(res).toEqual(user);
  });
});
