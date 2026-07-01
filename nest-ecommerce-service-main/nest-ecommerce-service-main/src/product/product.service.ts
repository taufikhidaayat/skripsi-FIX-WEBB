import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PRODUCT_MESSAGE } from '../common/constants/product.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { PrismaService } from '../common/prisma/prisma.service';
import { createProductSchema } from '../common/validation/product.schema';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { DEFAULT_IMAGE_PRODUCT_PATH } from '../common/constants/general.constant';
import { ProductReviewQueryDto } from '../common/dto/pagination-meta-product-review.dto';
import { PointService } from '../point/point.service';

@Injectable()
export class ProductService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly pointService: PointService,
  ) {}

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.RETRIEVE, PRODUCT_MESSAGE.FAILURE.RETRIEVE, [])
  async getLowStockProducts(threshold: number) {
    const safeThreshold = Number.isFinite(threshold) && threshold >= 0 ? threshold : 5;
    return this.prisma.product.findMany({
      where: { stock: { lte: safeThreshold } },
      orderBy: { stock: 'asc' },
      take: 50,
      select: {
        id: true,
        code: true,
        name: true,
        stock: true,
        unit: true,
        imageUrl: true,
        category: { select: { id: true, name: true } },
      },
    });
  }

  // Rekomendasi restok berbasis kecepatan penjualan (reorder point).
  // Rumus: reorderPoint = rata penjualan harian x (lead time + stok aman),
  // saran qty = max(0, reorderPoint - stok sekarang). Hanya produk yang laku
  // dalam rentang waktu yang muncul (produk tanpa penjualan tidak perlu restok).
  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.RETRIEVE, PRODUCT_MESSAGE.FAILURE.RETRIEVE, null)
  async getRestockRecommendations(params: {
    windowDays?: number;
    leadTimeDays?: number;
    safetyDays?: number;
  }) {
    const sanitize = (value: number | undefined, fallback: number) =>
      Number.isFinite(value) && (value as number) > 0
        ? (value as number)
        : fallback;

    const windowDays = sanitize(params.windowDays, 30);
    const leadTimeDays = sanitize(params.leadTimeDays, 7);
    const safetyDays = sanitize(params.safetyDays, 3);

    const windowStart = new Date();
    windowStart.setDate(windowStart.getDate() - windowDays);

    // 1. Total terjual per produk dalam rentang waktu (hanya order yang benar-benar dibeli).
    const grouped = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: {
          createdAt: { gte: windowStart },
          orderStatus: { in: this.PURCHASED_ORDER_STATUSES },
        },
      },
      _sum: { quantity: true },
    });

    const emptyResult = {
      params: { windowDays, leadTimeDays, safetyDays },
      summary: { totalProducts: 0, totalEstimatedCost: 0 },
      items: [] as unknown[],
    };

    if (grouped.length === 0) return emptyResult;

    const soldMap = new Map<string, number>();
    for (const g of grouped) {
      soldMap.set(g.productId, g._sum.quantity ?? 0);
    }

    // 2. Ambil data produk yang punya penjualan.
    const products = await this.prisma.product.findMany({
      where: { id: { in: Array.from(soldMap.keys()) } },
      select: {
        id: true,
        code: true,
        name: true,
        stock: true,
        unit: true,
        imageUrl: true,
        purchasePrice: true,
        category: { select: { id: true, name: true } },
      },
    });

    // 3. Hitung reorder point & saran qty per produk.
    const items = products
      .map((p) => {
        const totalSold = soldMap.get(p.id) ?? 0;
        const avgDailySales = totalSold / windowDays;
        const reorderPoint = Math.ceil(avgDailySales * (leadTimeDays + safetyDays));
        const recommendedQty = Math.max(0, reorderPoint - p.stock);
        const daysOfStockLeft =
          avgDailySales > 0
            ? Math.round((p.stock / avgDailySales) * 10) / 10
            : null;
        const purchasePrice = p.purchasePrice ? Number(p.purchasePrice) : 0;
        const estimatedCost = recommendedQty * purchasePrice;

        return {
          id: p.id,
          code: p.code,
          name: p.name,
          unit: p.unit,
          imageUrl: p.imageUrl,
          category: p.category,
          stock: p.stock,
          totalSold,
          avgDailySales: Math.round(avgDailySales * 10) / 10,
          reorderPoint,
          recommendedQty,
          daysOfStockLeft,
          purchasePrice,
          estimatedCost,
          hasPurchasePrice: purchasePrice > 0,
        };
      })
      .filter((r) => r.recommendedQty > 0)
      .sort((a, b) => {
        // Paling mendesak dulu: sisa hari stok paling sedikit, lalu stok terkecil.
        const ad = a.daysOfStockLeft ?? Number.POSITIVE_INFINITY;
        const bd = b.daysOfStockLeft ?? Number.POSITIVE_INFINITY;
        if (ad !== bd) return ad - bd;
        return a.stock - b.stock;
      });

    return {
      params: { windowDays, leadTimeDays, safetyDays },
      summary: {
        totalProducts: items.length,
        totalEstimatedCost: items.reduce((s, r) => s + r.estimatedCost, 0),
      },
      items,
    };
  }

  // Status order yang dianggap "pembelian nyata" (sudah dibayar, bukan batal/belum bayar).
  // Ubah daftar ini kalau mau lebih ketat (mis. hanya OrderStatus.COMPLETED).
  private readonly PURCHASED_ORDER_STATUSES: OrderStatus[] = [
    OrderStatus.PAID,
    OrderStatus.PROCESSING,
    OrderStatus.READY_FOR_PICKUP,
    OrderStatus.SHIPPED,
    OrderStatus.ON_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.COMPLETED,
  ];

  // Status order yang dianggap "selesai/diterima" dan boleh direview:
  // pickup selesai = COMPLETED, delivery selesai = DELIVERED.
  private readonly FINISHED_ORDER_STATUSES: OrderStatus[] = [
    OrderStatus.COMPLETED,
    OrderStatus.DELIVERED,
  ];

  private readonly PRODUCT_CARD_SELECT = {
    id: true,
    name: true,
    price: true,
    imageUrl: true,
    unit: true,
    code: true,
    stock: true,
    discountPercentage: true,
    discountPrice: true,
    bulkDiscountEnabled: true,
    bulkDiscountPrice: true,
    minQuantityForDiscount: true,
    averageRating: true,
    ratingCount: true,
    category: { select: { id: true, name: true } },
  } satisfies Prisma.ProductSelect;

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.RETRIEVE, PRODUCT_MESSAGE.FAILURE.RETRIEVE, [])
  async getFrequentlyBoughtTogether(productId: string, limit = 4) {
    // 1) Cari order (yang sudah dibayar) yang mengandung produk ini.
    const orderItemsWithProduct = await this.prisma.orderItem.findMany({
      where: {
        productId,
        order: { orderStatus: { in: this.PURCHASED_ORDER_STATUSES } },
      },
      select: { orderId: true },
    });
    const orderIds = [...new Set(orderItemsWithProduct.map((o) => o.orderId))];

    // 2) Hitung produk lain yang ikut dibeli di order-order tersebut (co-purchase).
    let rankedIds: string[] = [];
    if (orderIds.length > 0) {
      const grouped = await this.prisma.orderItem.groupBy({
        by: ['productId'],
        where: {
          orderId: { in: orderIds },
          productId: { not: productId },
        },
        _count: { productId: true },
        orderBy: { _count: { productId: 'desc' } },
        take: limit * 3,
      });
      rankedIds = grouped.map((g) => g.productId);
    }

    // 3) Ambil detail produk yang masih ada & stok > 0, lalu urutkan sesuai ranking.
    let products = rankedIds.length
      ? await this.prisma.product.findMany({
          where: { id: { in: rankedIds }, stock: { gt: 0 } },
          select: this.PRODUCT_CARD_SELECT,
        })
      : [];
    products.sort(
      (a, b) => rankedIds.indexOf(a.id) - rankedIds.indexOf(b.id),
    );
    products = products.slice(0, limit);

    // 4) Fallback kalau kurang: lengkapi dengan produk kategori sama, lalu produk terlaris.
    if (products.length < limit) {
      const exclude = [productId, ...products.map((p) => p.id)];
      const base = await this.prisma.product.findUnique({
        where: { id: productId },
        select: { categoryId: true },
      });

      if (base?.categoryId) {
        const sameCategory = await this.prisma.product.findMany({
          where: {
            id: { notIn: exclude },
            stock: { gt: 0 },
            categoryId: base.categoryId,
          },
          orderBy: [{ ratingCount: 'desc' }, { averageRating: 'desc' }],
          take: limit - products.length,
          select: this.PRODUCT_CARD_SELECT,
        });
        products = [...products, ...sameCategory];
        exclude.push(...sameCategory.map((p) => p.id));
      }

      if (products.length < limit) {
        const popular = await this.prisma.product.findMany({
          where: { id: { notIn: exclude }, stock: { gt: 0 } },
          orderBy: [{ ratingCount: 'desc' }, { averageRating: 'desc' }],
          take: limit - products.length,
          select: this.PRODUCT_CARD_SELECT,
        });
        products = [...products, ...popular];
      }
    }

    return products;
  }

  // Catat produk yang dibuka user (best-effort, tidak boleh menggagalkan request).
  // Upsert: 1 baris per (user, produk); viewedAt = waktu terakhir dilihat.
  async recordProductView(userId: string, productId: string) {
    try {
      const product = await this.prisma.product.findUnique({
        where: { id: productId },
        select: { id: true },
      });
      if (!product) return { recorded: false };

      await this.prisma.productView.upsert({
        where: { userId_productId: { userId, productId } },
        create: { userId, productId },
        update: { viewedAt: new Date() },
      });
      return { recorded: true };
    } catch {
      return { recorded: false };
    }
  }

  // Catat kata pencarian user (best-effort). Dinormalisasi (trim/lowercase) & di-dedupe
  // via upsert; createdAt diperbarui agar pencarian terbaru naik.
  async recordSearchQuery(userId: string, rawQuery: string) {
    try {
      const query = (rawQuery ?? '').trim().toLowerCase().slice(0, 100);
      if (query.length < 2) return { recorded: false };

      await this.prisma.searchQuery.upsert({
        where: { userId_query: { userId, query } },
        create: { userId, query },
        update: { createdAt: new Date() },
      });
      return { recorded: true };
    } catch {
      return { recorded: false };
    }
  }

  // Rekomendasi CONTENT-BASED:
  // 1) Ambil produk yang baru-baru dibuka user → kumpulkan kategori & brand-nya.
  // 2) Rekomendasikan produk lain di kategori/brand tsb (kecuali yang sudah dilihat/dibeli).
  // 3) Bila kurang dari `limit`, lengkapi dengan produk populer.
  // Tamu / tanpa riwayat → langsung produk populer.
  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getRecommendations(userId: string | null, limit = 10) {
    const include = {
      category: { select: { name: true } },
      brand: { select: { name: true } },
    } satisfies Prisma.ProductInclude;

    const mapProduct = (p: any) => ({
      ...p,
      categoryName: p.category?.name ?? null,
      brandName: p.brand?.name ?? null,
      category: undefined,
      brand: undefined,
    });

    let recommended: any[] = [];
    const excludeIds: string[] = [];

    if (userId) {
      // Round 1: ambil sinyal mentah (view terbaru, riwayat beli, pencarian) PARALEL.
      const [views, purchased, searches] = await Promise.all([
        this.prisma.productView.findMany({
          where: { userId },
          orderBy: { viewedAt: 'desc' },
          take: 10,
          select: {
            productId: true,
            product: { select: { categoryId: true, brandId: true } },
          },
        }),
        this.prisma.orderItem.findMany({
          where: {
            order: { userId, orderStatus: { in: this.PURCHASED_ORDER_STATUSES } },
          },
          select: { productId: true },
        }),
        this.prisma.searchQuery.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { query: true },
        }),
      ]);

      // Jangan rekomendasikan produk yang sudah dilihat atau sudah dibeli.
      excludeIds.push(
        ...views.map((v) => v.productId),
        ...purchased.map((p) => p.productId),
      );

      // Bobot minat per brand/kategori. Pakai MAX (recency: paling baru = terbesar),
      // bukan SUM — biar mega-kategori "General" tidak menumpuk bobot & mendominasi.
      const brandWeight = new Map<string, number>();
      const categoryWeight = new Map<string, number>();
      const bump = (map: Map<string, number>, key: string | null | undefined, w: number) => {
        if (!key) return;
        map.set(key, Math.max(map.get(key) ?? 0, w));
      };
      views.forEach((v, i) => {
        const w = views.length - i; // view terbaru = bobot terbesar
        bump(brandWeight, v.product?.brandId, w);
        bump(categoryWeight, v.product?.categoryId, w);
      });
      const tokens = [
        ...new Set(
          searches
            .flatMap((s) => s.query.split(/[^a-z0-9]+/i))
            .map((w) => w.toLowerCase())
            .filter((w) => w.length >= 3),
        ),
      ].slice(0, 12);

      // Round 2 (PARALEL): produk pencocok pencarian (untuk bobot brand/kategori) +
      // kandidat dari nama (relevansi terkuat). Keduanya hanya butuh tokens.
      const [matched, candByName] = await Promise.all([
        tokens.length > 0
          ? this.prisma.product.findMany({
              where: {
                OR: tokens.map((t) => ({
                  OR: [
                    { name: { contains: t, mode: Prisma.QueryMode.insensitive } },
                    { category: { name: { contains: t, mode: Prisma.QueryMode.insensitive } } },
                    { brand: { name: { contains: t, mode: Prisma.QueryMode.insensitive } } },
                  ],
                })),
              },
              select: { categoryId: true, brandId: true },
              take: 50,
            })
          : Promise.resolve(
              [] as { categoryId: string | null; brandId: string | null }[],
            ),
        tokens.length > 0
          ? this.prisma.product.findMany({
              where: {
                id: { notIn: excludeIds },
                stock: { gt: 0 },
                OR: tokens.map((t) => ({
                  name: { contains: t, mode: Prisma.QueryMode.insensitive },
                })),
              },
              take: 30,
              include,
            })
          : Promise.resolve([] as any[]),
      ]);
      for (const m of matched) {
        bump(brandWeight, m.brandId, 12); // pencarian > view manapun
        bump(categoryWeight, m.categoryId, 12);
      }

      const brandIds = [...brandWeight.keys()];
      const categoryIds = [...categoryWeight.keys()];

      // Round 3 (PARALEL): kandidat dari brand & kategori yang diminati.
      const [candByBrand, candByCategory] = await Promise.all([
        brandIds.length
          ? this.prisma.product.findMany({
              where: { id: { notIn: excludeIds }, stock: { gt: 0 }, brandId: { in: brandIds } },
              orderBy: { createdAt: 'desc' },
              take: 80,
              include,
            })
          : Promise.resolve([] as any[]),
        categoryIds.length
          ? this.prisma.product.findMany({
              where: { id: { notIn: excludeIds }, stock: { gt: 0 }, categoryId: { in: categoryIds } },
              orderBy: { createdAt: 'desc' },
              take: 80,
              include,
            })
          : Promise.resolve([] as any[]),
      ]);

      // Gabung & dedupe kandidat dari 3 sumber (nama → brand → kategori).
      const candidates = new Map<string, any>();
      const addCandidates = (arr: any[]) =>
        arr.forEach((p) => {
          if (!candidates.has(p.id)) candidates.set(p.id, p);
        });
      addCandidates(candByName);
      addCandidates(candByBrand);
      addCandidates(candByCategory);

      // Skor relevansi: brand >> kategori; bonus besar kalau nama cocok pencarian.
      const tokenMatch = (name: string) => {
        const n = (name ?? '').toLowerCase();
        return tokens.some((t) => n.includes(t));
      };
      const scored = [...candidates.values()].map((p) => {
        const brandScore = (brandWeight.get(p.brandId) ?? 0) * 3;
        const catScore = categoryWeight.get(p.categoryId) ?? 0;
        const nameScore = tokens.length && tokenMatch(p.name) ? 15 : 0;
        const ratingTie = (p.averageRating ?? 0) * 0.05;
        return { p, score: brandScore + catScore + nameScore + ratingTie };
      });
      scored.sort((a, b) => b.score - a.score);
      recommended = scored.slice(0, limit).map((s) => s.p);
      excludeIds.push(...recommended.map((p) => p.id));
    }

    // Lengkapi/atau fallback (tamu) dengan produk populer.
    if (recommended.length < limit) {
      const popular = await this.prisma.product.findMany({
        where: { id: { notIn: excludeIds }, stock: { gt: 0 } },
        orderBy: [
          { ratingCount: 'desc' },
          { averageRating: 'desc' },
          { createdAt: 'desc' },
        ],
        take: limit - recommended.length,
        include,
      });
      recommended = [...recommended, ...popular];
    }

    return recommended.map(mapProduct);
  }

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.CREATE, PRODUCT_MESSAGE.FAILURE.CREATE)
  async createProduct(
    userId: string,
    data: {
      name: string;
      description?: string;
      price: string;
      stock?: string;
      categoryId?: string;
      brandId?: string;
      createdBy: string;
      imageUrl?: string;
      unit?: string;
      discountPercentage?: string;
      minQuantityForDiscount?: string;
      bulkDiscountPrice?: string;
      bulkDiscountEnabled?: string;
      code: string;
      weight?: string;
      weightUnit?: string;
      updatedBy?: string;
      purchasePrice?: string;
    },
    file: Express.Multer.File,
  ) {
    createProductSchema.parse(data);
    const {
      name,
      description,
      price,
      stock,
      categoryId,
      brandId,
      createdBy = userId,
      updatedBy = userId,
      unit,
      discountPercentage,
      minQuantityForDiscount,
      bulkDiscountPrice,
      bulkDiscountEnabled,
      code,
      weight,
      weightUnit,
      purchasePrice,
    } = data;

    let imageUrlUpload = DEFAULT_IMAGE_PRODUCT_PATH;

    if (file) {
      imageUrlUpload =
        await this.cloudinaryService.uploadAndValidateImage(file);
    }

    const priceNumber = parseFloat(price);
    const purchasePriceNumber = parseFloat(purchasePrice);
    const stockNumber = stock ? parseInt(stock, 10) : 0;
    const discountPercentageNumber = parseFloat(discountPercentage) || 0;
    const minQuantityForDiscountNumber =
      parseFloat(minQuantityForDiscount) || 0;
    const bulkDiscountPriceNumber = parseFloat(bulkDiscountPrice) || 0;
    const bulkDiscountEnabledBool = bulkDiscountEnabled === 'false' ? false : true;
    const weightNumber = weight ? parseFloat(weight) : null;

    const newProduct = await this.prisma.product.create({
      data: {
        name,
        description,
        price: priceNumber,
        stock: stockNumber,
        categoryId,
        brandId,
        createdBy,
        updatedBy,
        imageUrl: imageUrlUpload,
        unit: unit || 'pcs',
        discountPercentage: discountPercentageNumber,
        discountPrice:
          priceNumber - (priceNumber * discountPercentageNumber) / 100,
        minQuantityForDiscount: minQuantityForDiscountNumber,
        bulkDiscountPrice: bulkDiscountPriceNumber,
        bulkDiscountEnabled: bulkDiscountEnabledBool,
        code,
        weight: weightNumber,
        weightUnit,
        purchasePrice: purchasePriceNumber,
      },
    });

    return newProduct;
  }

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.CREATE, PRODUCT_MESSAGE.FAILURE.CREATE)
  async rateProduct(
    userId: string,
    productId: string,
    orderItemId: string,
    {
      rating,
      comment,
      isPublic = true,
    }: { rating: number; comment?: string; isPublic?: boolean },
  ) {
    return this.prisma.$transaction(async (prisma) => {
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const orderItem = await prisma.orderItem.findFirst({
        where: {
          id: orderItemId,
          productId,
          order: {
            userId,
            orderStatus: { in: this.FINISHED_ORDER_STATUSES },
          },
        },
        select: {
          id: true,
          orderId: true,
          isReviewed: true,
        },
      });

      if (!orderItem) {
        throw new BadRequestException(
          'You can only rate products you have purchased',
        );
      }

      const existing = await prisma.productRating.findFirst({
        where: {
          productId,
          userId,
          orderItemId: orderItem.id,
        },
      });

      let ratingRecord;
      if (existing) {
        if ((existing as any).editCount >= 1) {
          throw new BadRequestException(
            'Ulasan ini sudah pernah di-edit dan tidak bisa diubah lagi',
          );
        }
        ratingRecord = await prisma.productRating.update({
          where: { id: existing.id },
          data: {
            rating,
            comment,
            isPublic,
            editCount: { increment: 1 },
          },
        });
      } else {
        ratingRecord = await prisma.productRating.create({
          data: {
            userId,
            productId,
            orderItemId: orderItem.id,
            rating,
            comment,
            isPublic,
          },
        });
      }

      await prisma.orderItem.update({
        where: { id: orderItem.id },
        data: { isReviewed: true },
      });

      const aggregate = await prisma.productRating.aggregate({
        where: { productId },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await prisma.product.update({
        where: { id: productId },
        data: {
          averageRating: aggregate._avg.rating ?? 0,
          ratingCount: aggregate._count.rating,
        },
      });

      const pointsAwarded = await this.pointService.awardReviewPoints(prisma, {
        userId,
        productRatingId: ratingRecord.id,
        orderItemId: orderItem.id,
        orderId: orderItem.orderId,
        comment,
      });

      return { success: true, pointsAwarded };
    }, {
      // Transaksi ini melakukan banyak round-trip berurutan (rating + agregasi +
      // pemberian poin) ke Supabase pooler yang berlatensi tinggi. Default Prisma
      // 5 dtk mudah terlewati saat review berhak poin → "Transaction not found".
      maxWait: 10000,
      timeout: 30000,
    });
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductReviews(productId: string, query: ProductReviewQueryDto) {
    const {
      page = 1,
      limit = 10,
      rating = 'all',
      hasReview = false,
      sortField = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where: any = { productId, isHidden: false };
    if (rating !== 'all') {
      const ratingArray = rating
        .split(',')
        .map((r) => parseInt(r.trim(), 10))
        .filter((r) => !isNaN(r));
      if (ratingArray.length > 0) {
        where.rating = { in: ratingArray };
      }
    }
    if (hasReview) where.comment = { not: null, notIn: ['', ' '] };

    const [reviews, total] = await this.prisma.$transaction([
      this.prisma.productRating.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortField]: sortOrder },
        include: { user: true },
      }),
      this.prisma.productRating.count({ where }),
    ]);

    const ratingCounts = await this.prisma.productRating.groupBy({
      by: ['rating'],
      where: { productId, isHidden: false },
      _count: true,
    });

    const ratingDistribution: Record<string, number> = {
      '1': 0,
      '2': 0,
      '3': 0,
      '4': 0,
      '5': 0,
    };
    ratingCounts.forEach((r) => {
      ratingDistribution[r.rating.toString()] = r._count;
    });

    const mappedReviews = reviews.map((r) => ({
      id: r.id,
      userId: r.userId,
      rating: r.rating,
      review: r.comment,
      user: {
        name: r.user?.name,
        avatar: r.user?.profileImageUrl ?? undefined,
      },
      isPublic: r.isPublic,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));

    return {
      data: {
        reviews: mappedReviews,
        ratingDistribution,
      },
      meta: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Pencarian "forgiving": gabungan substring per-token (toleran beda separator:
  // "beng beng" = "beng-beng") + fuzzy trigram word_similarity (toleran typo:
  // "sedap" → "sedaap"). Mengembalikan ID produk yang cocok, diurut paling mirip.
  private async searchProductIds(rawQuery: string): Promise<string[]> {
    const q = rawQuery.trim();
    if (!q) return [];

    const tokens = [
      ...new Set(
        q
          .split(/[^a-z0-9]+/i)
          .map((t) => t.toLowerCase())
          .filter((t) => t.length >= 2),
      ),
    ].slice(0, 10);
    const like = `%${q}%`;
    const tokenCond = tokens.length
      ? Prisma.join(
          tokens.map((t) => Prisma.sql`p.name ILIKE ${'%' + t + '%'}`),
          ' OR ',
        )
      : Prisma.sql`FALSE`;

    try {
      const rows = await this.prisma.$queryRaw<{ id: string }[]>(Prisma.sql`
        SELECT p.id
        FROM mst_products p
        LEFT JOIN mst_categories c ON c.id = p.category_id
        LEFT JOIN mst_brands b ON b.id = p.brand_id
        WHERE (${tokenCond})
           OR word_similarity(${q}, p.name) > 0.3
           OR p.code ILIKE ${like}
           OR c.name ILIKE ${like}
           OR b.name ILIKE ${like}
        ORDER BY
          (CASE
             WHEN lower(p.name) = lower(${q}) THEN 2
             WHEN p.name ILIKE ${like} THEN 1
             ELSE 0
           END) DESC,
          word_similarity(${q}, p.name) DESC
        LIMIT 300
      `);
      return rows.map((r) => r.id);
    } catch {
      // Fallback aman bila trigram tak tersedia: substring biasa pada nama.
      const fallback = await this.prisma.product.findMany({
        where: { name: { contains: q, mode: Prisma.QueryMode.insensitive } },
        select: { id: true },
        take: 300,
      });
      return fallback.map((f) => f.id);
    }
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getAllProduct(
    query: {
      page?: number;
      limit?: number;
      search?: string;
      sortField?: string;
      sortOrder?: 'asc' | 'desc';
      category?: string;
      brand?: string;
      priceRange?: string;
      precise?: string;
    },
    user?: any,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'updatedAt',
      sortOrder = 'desc',
      category,
      brand,
      priceRange,
      precise,
    } = query;

    const skip = (page - 1) * limit;
    const take = Number(limit);

    let priceFilter: Prisma.ProductWhereInput = {};
    if (priceRange) {
      if (priceRange === 'under-10000') {
        priceFilter = { price: { lt: 10000 } };
      } else if (priceRange === '10000-50000') {
        priceFilter = { price: { gte: 10000, lte: 50000 } };
      } else if (priceRange === '50000-100000') {
        priceFilter = { price: { gte: 50000, lte: 100000 } };
      } else if (priceRange === 'above-100000') {
        priceFilter = { price: { gt: 100000 } };
      }
    }

    // Pencarian forgiving (token + fuzzy trigram). orderedIds sudah urut relevansi
    // (exact → contains → fuzzy); searchRank dipakai untuk mempertahankan urutan itu.
    let searchFilter: Prisma.ProductWhereInput = {};
    let searchRank: Map<string, number> | null = null;
    if (search && search.trim()) {
      if (precise === 'true' || precise === '1') {
        // Mode POS/admin: pencarian persis (substring) tanpa fuzzy/kategori/brand.
        // Semua kata harus ada di nama (AND), atau kode mengandung kata kunci.
        const tokens = search.trim().split(/\s+/).filter(Boolean);
        searchFilter = {
          OR: [
            {
              AND: tokens.map((t) => ({
                name: { contains: t, mode: Prisma.QueryMode.insensitive },
              })),
            },
            {
              code: {
                contains: search.trim(),
                mode: Prisma.QueryMode.insensitive,
              },
            },
          ],
        };
      } else {
        const orderedIds = await this.searchProductIds(search);
        searchFilter = { id: { in: orderedIds } };
        searchRank = new Map(orderedIds.map((id, i) => [id, i]));
      }
    }

    const where: Prisma.ProductWhereInput = {
      AND: [
        searchFilter,
        category
          ? {
              category: {
                name: {
                  contains: category,
                  mode: Prisma.QueryMode.insensitive,
                },
              },
            }
          : {},
        brand
          ? {
              brand: {
                name: {
                  contains: brand,
                  mode: Prisma.QueryMode.insensitive,
                },
              },
            }
          : {},
        priceFilter,
      ],
    };

    const productInclude = {
      category: { select: { name: true } },
      brand: { select: { name: true } },
    } satisfies Prisma.ProductInclude;

    let products: any[];
    let total: number;

    // Saat mencari tanpa sort eksplisit (default updatedAt), urutkan by RELEVANSI —
    // bukan updatedAt — supaya yang paling cocok ("fullo", "beng beng") di paling atas.
    if (searchRank && sortField === 'updatedAt') {
      const matched = await this.prisma.product.findMany({
        where,
        include: productInclude,
      });
      matched.sort(
        (a, b) =>
          (searchRank.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
          (searchRank.get(b.id) ?? Number.MAX_SAFE_INTEGER),
      );
      total = matched.length;
      products = matched.slice(skip, skip + take);
    } else {
      const orderBy: Prisma.ProductOrderByWithRelationInput = {
        [sortField]: sortOrder,
      };
      [products, total] = await this.prisma.$transaction([
        this.prisma.product.findMany({
          where,
          skip,
          take,
          orderBy,
          include: productInclude,
        }),
        this.prisma.product.count({ where }),
      ]);
    }

    const productsWithCategoryAndBrand = products.map((product) => ({
      ...product,
      categoryName: product.category?.name || null,
      brandName: product.brand?.name || null,
      category: undefined,
      brand: undefined,
      ...((!user || user.role !== 'admin') && {
        createdBy: undefined,
        updatedBy: undefined,
      }),
    }));

    return {
      data: productsWithCategoryAndBrand,
      meta: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    };
  }

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.UPDATE, PRODUCT_MESSAGE.FAILURE.UPDATE)
  async updateProduct(
    userId: string,
    id: string,
    data: {
      name?: string;
      description?: string;
      price?: string;
      stock?: string;
      categoryId?: string;
      brandId?: string;
      unit?: string;
      discountPercentage?: string;
      minQuantityForDiscount?: string;
      bulkDiscountPrice?: string;
      bulkDiscountEnabled?: string;
      code?: string;
      weight?: string;
      weightUnit?: string;
      purchasePrice?: string;
    },
    file?: Express.Multer.File,
  ) {
    const existingProduct = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    let imageUrlUpload: string | null = null;

    if (file) {
      const newImageUrl =
        await this.cloudinaryService.uploadAndValidateImage(file);
      if (
        existingProduct.imageUrl &&
        existingProduct.imageUrl !== DEFAULT_IMAGE_PRODUCT_PATH
      ) {
        await this.cloudinaryService.deleteImage(existingProduct.imageUrl);
      }
      imageUrlUpload = newImageUrl;
    }

    const priceNumber = parseInt(data.price);
    const discountPercentageNumber = parseInt(data.discountPercentage) || 0;

    const updatedProduct = await this.prisma.product.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        price: priceNumber,
        stock: parseInt(data.stock),
        imageUrl: imageUrlUpload || existingProduct.imageUrl,
        updatedBy: userId,
        categoryId: data.categoryId,
        brandId: data.brandId,
        unit: data.unit,
        discountPercentage: discountPercentageNumber,
        discountPrice:
          priceNumber - (priceNumber * discountPercentageNumber) / 100,
        minQuantityForDiscount: parseInt(data.minQuantityForDiscount) || 0,
        bulkDiscountPrice: parseInt(data.bulkDiscountPrice) || 0,
        bulkDiscountEnabled:
          data.bulkDiscountEnabled !== undefined
            ? data.bulkDiscountEnabled === 'true'
            : existingProduct.bulkDiscountEnabled,
        code: data.code,
        weight: data.weight ? parseInt(data.weight) : existingProduct.weight,
        weightUnit: data.weightUnit || existingProduct.weightUnit,
        purchasePrice: parseInt(data.purchasePrice),
      },
    });

    return updatedProduct;
  }

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.DELETE, PRODUCT_MESSAGE.FAILURE.DELETE)
  async deleteProduct(id: string) {
    const existingProduct = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    await this.prisma.product.delete({
      where: { id },
    });
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductMeta(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { name: true, description: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductById(productId: string, userId?: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let canReview = false;

    if (userId) {
      const hasBought = await this.prisma.orderItem.findFirst({
        where: {
          productId,
          order: {
            userId,
            orderStatus: { in: this.FINISHED_ORDER_STATUSES },
          },
        },
      });

      if (hasBought) {
        const alreadyReviewed = await this.prisma.productRating.findFirst({
          where: { productId, userId },
        });

        canReview = !alreadyReviewed;
      }
    }

    return {
      ...product,
      categoryName: product.category?.name || null,
      brandName: product.brand?.name || null,
      category: undefined,
      brand: undefined,
      canReview,
    };
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductByCode(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { code: id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }
}
