import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { SEARCH_MESSAGE } from '../common/constants/search.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { SearchQueryDto } from '../common/dto/search-params-request.dto';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(SEARCH_MESSAGE.SUCCESS.RETRIEVE, SEARCH_MESSAGE.FAILURE.RETRIEVE)
  async getSearchResults({ q }: SearchQueryDto) {
    const query = (q ?? '').trim();
    if (!query) {
      return { brands: [], categories: [], products: [] };
    }

    // Pecah jadi token per-kata (≥2 huruf, pisah di non-alfanumerik) → cocok walau
    // pemisahnya beda ("beng beng" = "beng-beng").
    const tokens = [
      ...new Set(
        query
          .split(/[^a-z0-9]+/i)
          .map((t) => t.toLowerCase())
          .filter((t) => t.length >= 2),
      ),
    ].slice(0, 10);

    // Substring per-token ATAU fuzzy (trigram word_similarity) → toleran typo
    // ("sedap" cocok "sedaap"). Diurut dari yang paling mirip.
    const tokenCond = tokens.length
      ? Prisma.join(
          tokens.map((t) => Prisma.sql`name ILIKE ${'%' + t + '%'}`),
          ' OR ',
        )
      : Prisma.sql`FALSE`;

    const search = (table: Prisma.Sql, take: number) => this.prisma.$queryRaw<
      { name: string }[]
    >(Prisma.sql`
      SELECT name FROM ${table}
      WHERE (${tokenCond}) OR word_similarity(${query}, name) > 0.3
      ORDER BY word_similarity(${query}, name) DESC
      LIMIT ${take}
    `);

    const [brands, categories, products] = await Promise.all([
      search(Prisma.sql`mst_brands`, 3),
      search(Prisma.sql`mst_categories`, 3),
      search(Prisma.sql`mst_products`, 5),
    ]);

    return {
      brands: brands.map((b) => b.name),
      categories: categories.map((c) => c.name),
      products: products.map((p) => p.name),
    };
  }
}
