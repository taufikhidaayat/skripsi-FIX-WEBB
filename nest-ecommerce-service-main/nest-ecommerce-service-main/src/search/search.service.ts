import { Injectable } from '@nestjs/common';
import { SEARCH_MESSAGE } from '../common/constants/search.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { SearchQueryDto } from '../common/dto/search-params-request.dto';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(
    SEARCH_MESSAGE.SUCCESS.RETRIEVE,
    SEARCH_MESSAGE.FAILURE.RETRIEVE,
  )
  async getSearchResults({ q }: SearchQueryDto) {
    if (!q || !q.trim()) {
      return { brands: [], categories: [], products: [] };
    }

    const [brands, categories, products] = await Promise.all([
      this.prisma.brand.findMany({
        where: { name: { contains: q, mode: 'insensitive' } },
        select: { name: true },
        take: 3,
      }),
      this.prisma.category.findMany({
        where: { name: { contains: q, mode: 'insensitive' } },
        select: { name: true },
        take: 3,
      }),
      this.prisma.product.findMany({
        where: { name: { contains: q, mode: 'insensitive' } },
        select: { name: true },
        take: 5,
      }),
    ]);

    return {
      brands: brands.map((b) => b.name),
      categories: categories.map((c) => c.name),
      products: products.map((p) => p.name),
    };
  }
}
