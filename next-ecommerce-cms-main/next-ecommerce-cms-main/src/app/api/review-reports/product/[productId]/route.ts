import { api } from "@/lib/axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ productId: string }> }
) {
    const token = (await cookies()).get("cms_token")?.value;

    if (!token) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId } = await params;

    try {
        const response = await api.get(`/review-reports/product/${productId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return NextResponse.json(response.data, { status: response.status });
    } catch (error: any) {
        console.error("Error fetching review reports:", error?.response?.data || error);
        const status = error?.response?.status || 500;
        const data = error?.response?.data || { message: "Internal Server Error" };
        return NextResponse.json(data, { status });
    }
}
