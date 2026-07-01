import { api } from "@/lib/axios";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
    const token = (await cookies()).get("cms_token")?.value;

    if (!token) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const response = await api.get(`/review-reports`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return NextResponse.json(response.data, { status: response.status });
    } catch (error: any) {
        console.error("Error fetching all review reports:", error?.response?.data || error);
        const status = error?.response?.status || 500;
        const data = error?.response?.data || { message: "Internal Server Error" };
        return NextResponse.json(data, { status });
    }
}
