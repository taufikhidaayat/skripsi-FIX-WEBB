import { api } from "@/lib/axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const token = (await cookies()).get("cms_token")?.value;
    if (!token) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    try {
        const formData = await req.formData();

        const backendFormData = new FormData();
        const file = formData.get('file');
        if (file) {
            backendFormData.append('file', file);
        }

        const response = await api.put(`/orders/mark-as-delivered/${id}`, backendFormData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
            },
        });

        return NextResponse.json(response.data, { status: response.status });
    } catch (error) {
        console.error("Error marking order as delivered:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
