// user.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';

describe('UserController', () => {
  let controller: UserController;
  let service: jest.Mocked<UserService>;

  beforeEach(async () => {
    const userServiceMock: jest.Mocked<UserService> = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<UserService>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: userServiceMock }],
    }).compile();

    controller = module.get(UserController);
    service = module.get(UserService) as jest.Mocked<UserService>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates to service on create', async () => {
    service.create.mockResolvedValue({ id: 1 } as any);
    const res = await controller.create({
      name: 'Raz',
      email: 'r@x.com',
    } as any);
    expect(service.create).toHaveBeenCalledWith({
      name: 'Raz',
      email: 'r@x.com',
    });
    expect(res).toEqual({ id: 1 });
  });
});
