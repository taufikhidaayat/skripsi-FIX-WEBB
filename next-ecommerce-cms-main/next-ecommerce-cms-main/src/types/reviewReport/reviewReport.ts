export type ReviewReportReason =
    | "SPAM"
    | "ABUSIVE"
    | "IRRELEVANT"
    | "MISLEADING"
    | "OTHER";

export type ReportedReviewUser = {
    id: string;
    name: string;
    profileImageUrl: string | null;
};

export type ReportedReviewProduct = {
    id: string;
    name: string;
    imageUrl: string | null;
};

export type ReportedReview = {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    isHidden: boolean;
    hiddenAt: string | null;
    isPublic: boolean;
    user: ReportedReviewUser;
    product?: ReportedReviewProduct;
};

export type ReviewReportItem = {
    id: string;
    reason: ReviewReportReason;
    note: string | null;
    createdAt: string;
    reporter: ReportedReviewUser;
};

export type ReviewReportGroup = {
    review: ReportedReview;
    reportCount: number;
    latestReportAt: string;
    reasons: Partial<Record<ReviewReportReason, number>>;
    reports: ReviewReportItem[];
};

export type ReviewReportsResponse = {
    status?: string;
    message?: string;
    data: ReviewReportGroup[];
};
