"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Product } from "@/types/product/product";
import { FaPlus, FaFileExcel } from "react-icons/fa";
import ProductList from "./ProductList";
import ExportPreviewModal from "@/components/export/ExportPreviewModal";
import { fetchProducts } from "@/satelite/hook/product/useProducts";
import { ExcelColumn, fetchAllPaginated } from "@/utils/excel/exportExcel";
import Pagination from "@/components/ui/table/Pagination";
import ErrorComponent from "@/components/ui/feedback/Error";
import { useProducts } from "@/satelite/services/productService";
import AddProductModal from "./modals/AddProductModal";
import UpdateProductModal from "./modals/UpdateProductModal";
import DetailProductModal from "./modals/DetailProductModal";
import AllReviewReportsSection from "./sections/AllReviewReportsSection";
import { SectionDivider } from "@/components/ui/layout/SectionDivider";
import PageHeader from "@/components/ui/layout/PageHeader";
import SearchSortBar from "@/components/ui/table/SearchSortBar";
import { PRODUCT_SORT_FIELDS } from "@/lib/constant";
import { useTranslations } from "next-intl";

// Kolom export produk. Header dipertahankan Bahasa Indonesia agar konsisten
// dengan format export toko + kolom tambahan (Brand, Satuan, Stok) untuk opname.
const PRODUCT_EXPORT_COLUMNS: ExcelColumn<Product>[] = [
    { header: "Kode Barang", type: "text", width: 18, value: (p) => p.code },
    { header: "Nama Barang", type: "text", width: 38, value: (p) => p.name },
    { header: "Kategori", type: "text", width: 20, value: (p) => p.categoryName },
    { header: "Brand", type: "text", width: 18, value: (p) => p.brandName },
    { header: "Satuan", type: "text", width: 10, value: (p) => p.unit },
    { header: "Stok", type: "number", width: 9, numFmt: "0", value: (p) => p.stock },
    { header: "Harga Pokok", type: "number", width: 16, value: (p) => p.purchasePrice },
    { header: "Harga Jual Grosir", type: "number", width: 18, value: (p) => p.bulkDiscountPrice },
    { header: "Harga Jual Umum", type: "number", width: 18, value: (p) => p.price },
];

export default function ProductPage() {
    const t = useTranslations("pages.products");
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<keyof Product>("updatedAt");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [isModalAddOpen, setIsModalAddOpen] = useState(false);
    const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
    const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);

    const [productIdToUpdate, setProductIdToUpdate] = useState<string | undefined>("");
    const [productIdDetail, setProductIdDetail] = useState<string | undefined>("");

    const [products, setProducts] = useState<Product[]>([]);
    const [totalItems, setTotalItems] = useState(0);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, sortField, sortOrder, pageSize]);

    const router = useRouter();
    const searchParams = useSearchParams();
    useEffect(() => {
        const editId = searchParams?.get("edit");
        if (editId) {
            setProductIdToUpdate(editId);
            setIsModalUpdateOpen(true);
            router.replace("/products");
        }
    }, [searchParams, router]);

    const filters = {
        page: currentPage,
        limit: pageSize,
        search,
        sortField,
        sortOrder,
    };

    const { data, isLoading, isError, refetch } = useProducts(filters);

    const fetchAllForExport = useCallback(
        () => fetchAllPaginated<Product>(fetchProducts, { search, sortField, sortOrder }),
        [search, sortField, sortOrder]
    );

    useEffect(() => {
        if (data) {
            setProducts(data.data.data || []);
            setTotalItems(data.data.meta.totalItems || 0);
        }
    }, [data]);

    const handleAddProduct = () => {
        setIsModalAddOpen(true);
    };

    const handleUpdateProduct = (productId: string | undefined) => {
        setIsModalUpdateOpen(true);
        setProductIdToUpdate(productId);
    };

    const handleClickDetail = (productId: string | undefined) => {
        setIsModalDetailOpen(true);
        setProductIdDetail(productId);
    };

    if (isError) return <ErrorComponent />;

    return (
        <>
            <div className="p-8 min-h-screen space-y-8">
                <PageHeader
                    variant="full"
                    title={t("title")}
                    subtitle={t("subtitle")}
                    actionElement={
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsExportOpen(true)}
                                className="group inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-5 py-3 text-base font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-50"
                            >
                                <FaFileExcel className="text-emerald-500 transition-colors group-hover:text-emerald-600" />
                                <span>{t("exportExcel")}</span>
                            </button>
                            <button
                                onClick={handleAddProduct}
                                className="group inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-6 py-3 text-base font-medium text-blue-600 transition-all duration-200 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                            >
                                <span className="text-blue-400 transition-colors group-hover:text-blue-600">
                                    <FaPlus />
                                </span>
                                <span>{t("addProduct")}</span>
                            </button>
                        </div>
                    }
                />

                <SearchSortBar
                    search={search}
                    setSearch={setSearch}
                    sortFields={PRODUCT_SORT_FIELDS}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    setSortField={setSortField}
                    setSortOrder={setSortOrder}
                    pageSizes={[5, 10, 15, 20]}
                    setPageSize={setPageSize}
                    sortFieldLabels={{
                        price: t("sortPrice"),
                        stock: t("sortStock"),
                    }}
                />

                <ProductList
                    onUpdate={handleUpdateProduct}
                    onClickDetail={handleClickDetail}
                    onLoading={isLoading}
                    products={products}
                    search={search}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    currentPage={currentPage}
                    pageSize={pageSize}
                />

                <Pagination
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalItems={totalItems}
                    pageSize={pageSize}
                />

                <SectionDivider label="Ulasan Dilaporkan" className="pt-4" />

                <div id="review-reports" className="scroll-mt-6">
                    <AllReviewReportsSection onOpenProductDetail={handleClickDetail} />
                </div>
            </div>

            {/* MODAL */}
            <AddProductModal
                isOpen={isModalAddOpen}
                onClose={() => setIsModalAddOpen(false)}
                onDone={refetch}
            />
            <UpdateProductModal
                isOpen={isModalUpdateOpen}
                productIdToUpdate={productIdToUpdate}
                onClose={() => setIsModalUpdateOpen(false)}
                onDone={refetch}
            />
            <DetailProductModal
                isOpen={isModalDetailOpen}
                productId={productIdDetail}
                onClose={() => setIsModalDetailOpen(false)}
            />
            <ExportPreviewModal<Product>
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                entity={t("exportEntity")}
                columns={PRODUCT_EXPORT_COLUMNS}
                fetchAll={fetchAllForExport}
                fileNamePrefix="produk"
                sheetName="Produk"
                searchTerm={search}
            />
        </>
    );
}
