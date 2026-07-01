import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { ReviewReportReason } from '@prisma/client';

const VALID_REASONS: ReviewReportReason[] = [
  ReviewReportReason.SPAM,
  ReviewReportReason.ABUSIVE,
  ReviewReportReason.IRRELEVANT,
  ReviewReportReason.MISLEADING,
  ReviewReportReason.OTHER,
];

@Injectable()
export class ReviewReportService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors('Laporan ulasan berhasil dikirim', 'Gagal mengirim laporan ulasan')
  async reportReview(
    reporterId: string,
    reviewId: string,
    reason: ReviewReportReason,
    note?: string,
  ) {
    if (!VALID_REASONS.includes(reason)) {
      throw new BadRequestException('Alasan laporan tidak valid');
    }

    const review = await this.prisma.productRating.findUnique({
      where: { id: reviewId },
      select: { id: true, userId: true },
    });
    if (!review) throw new NotFoundException('Ulasan tidak ditemukan');

    if (review.userId === reporterId) {
      throw new BadRequestException('Tidak bisa melaporkan ulasan sendiri');
    }

    const safeNote = reason === ReviewReportReason.OTHER ? note?.trim() || null : null;

    const report = await this.prisma.reviewReport.upsert({
      where: {
        reviewId_reporterId: { reviewId, reporterId },
      },
      create: { reviewId, reporterId, reason, note: safeNote },
      update: { reason, note: safeNote },
    });

    return { reportId: report.id };
  }

  @HandleErrors('Daftar laporan ulasan berhasil diambil', 'Gagal mengambil laporan ulasan', [])
  async getAllReports() {
    return this.getReportsInternal();
  }

  @HandleErrors('Daftar laporan ulasan berhasil diambil', 'Gagal mengambil laporan ulasan', [])
  async getReportsByProduct(productId: string) {
    return this.getReportsInternal(productId);
  }

  private async getReportsInternal(productId?: string) {
    const reports = await this.prisma.reviewReport.findMany({
      where: productId ? { review: { productId } } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { id: true, name: true, profileImageUrl: true } },
        review: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            isHidden: true,
            hiddenAt: true,
            isPublic: true,
            user: { select: { id: true, name: true, profileImageUrl: true } },
            product: { select: { id: true, name: true, imageUrl: true } },
          },
        },
      },
    });

    const byReview = new Map<
      string,
      {
        review: (typeof reports)[number]['review'];
        reportCount: number;
        latestReportAt: Date;
        reasons: Record<string, number>;
        reports: Array<{
          id: string;
          reason: ReviewReportReason;
          note: string | null;
          createdAt: Date;
          reporter: (typeof reports)[number]['reporter'];
        }>;
      }
    >();

    for (const r of reports) {
      const key = r.reviewId;
      const existing = byReview.get(key);
      if (existing) {
        existing.reportCount += 1;
        existing.reasons[r.reason] = (existing.reasons[r.reason] ?? 0) + 1;
        if (r.createdAt > existing.latestReportAt) existing.latestReportAt = r.createdAt;
        existing.reports.push({
          id: r.id,
          reason: r.reason,
          note: r.note,
          createdAt: r.createdAt,
          reporter: r.reporter,
        });
      } else {
        byReview.set(key, {
          review: r.review,
          reportCount: 1,
          latestReportAt: r.createdAt,
          reasons: { [r.reason]: 1 },
          reports: [
            {
              id: r.id,
              reason: r.reason,
              note: r.note,
              createdAt: r.createdAt,
              reporter: r.reporter,
            },
          ],
        });
      }
    }

    const grouped = Array.from(byReview.values()).sort((a, b) => {
      if (b.reportCount !== a.reportCount) return b.reportCount - a.reportCount;
      return b.latestReportAt.getTime() - a.latestReportAt.getTime();
    });

    return grouped;
  }

  @HandleErrors('Visibilitas ulasan diperbarui', 'Gagal memperbarui visibilitas ulasan')
  async setReviewVisibility(adminId: string, reviewId: string, isHidden: boolean) {
    const review = await this.prisma.productRating.findUnique({
      where: { id: reviewId },
      select: { id: true, productId: true },
    });
    if (!review) throw new NotFoundException('Ulasan tidak ditemukan');

    return this.prisma.$transaction(async (tx) => {
      await tx.productRating.update({
        where: { id: reviewId },
        data: {
          isHidden,
          hiddenAt: isHidden ? new Date() : null,
          hiddenBy: isHidden ? adminId : null,
        },
      });

      const aggregate = await tx.productRating.aggregate({
        where: { productId: review.productId, isHidden: false },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await tx.product.update({
        where: { id: review.productId },
        data: {
          averageRating: aggregate._avg.rating ?? 0,
          ratingCount: aggregate._count.rating,
        },
      });

      return { reviewId, isHidden };
    });
  }

  @HandleErrors('Laporan dihapus', 'Gagal menghapus laporan')
  async dismissReportsForReview(reviewId: string) {
    const result = await this.prisma.reviewReport.deleteMany({
      where: { reviewId },
    });
    return { deletedCount: result.count };
  }
}
