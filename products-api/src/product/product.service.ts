import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Brackets, Repository } from 'typeorm';
import { ProductQueryDto } from './dto/product.query.dto';
import { Pagination } from 'src/types/pagination';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}
  async create(createProductDto: CreateProductDto): Promise<Product> {
    return await this.productRepository.save(createProductDto);
  }

  async findAll(q?: ProductQueryDto): Promise<Pagination<Product>> {
    const LIMIT = 5;

    const qb = this.productRepository.createQueryBuilder('product');

    if (q?.search) {
      const term = `%${q.search}%`;

      qb.andWhere(
        new Brackets((qb) =>
          qb
            .orWhere('product.name LIKE :term', { term })
            .orWhere('product.description LIKE :term', { term }),
        ),
      );
    }

    const page = q?.page ? Number(q.page) : 1;

    const sortMap: Record<string, string> = {
      created_at: 'product.created_at',
      name: 'product.name',
    };

    const sortBy = q?.sortBy ?? 'created_at';
    const sortDir = q?.sortDir?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    qb.orderBy(sortMap[sortBy], sortDir);
    qb.skip((page - 1) * LIMIT);
    qb.take(LIMIT);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      total,
      page,
      limit: LIMIT,
    };
  }

  async findOne(id: number): Promise<Product> {
    return await this.productRepository.findOneOrFail({ where: { id } });
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    let product = await this.productRepository.findOneOrFail({
      where: { id },
    });
    product = { ...product, ...updateProductDto };
    const updated = await this.productRepository.save(product);
    return updated;
  }

  async remove(id: number): Promise<boolean> {
    const product = await this.productRepository.findOneOrFail({
      where: { id },
    });
    await this.productRepository.delete(product);
    return true;
  }
}
