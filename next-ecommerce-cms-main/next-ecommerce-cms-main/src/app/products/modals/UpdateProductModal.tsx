"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useCategories } from "@/satelite/services/categoryService";
import { useProductById, useUpdateProduct } from "@/satelite/services/productService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { useBrands } from "@/satelite/services/brandService";
import FormField from "@/components/ui/forms/FormField";
import FormSelect from "@/components/ui/forms/FormSelect";
import FormSearchableSelect from "@/components/ui/forms/FormSearchableSelect";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import { toOptions } from "@/utils/options";
import FormProductSkeleton from "@/components/skeletons/inputForm/formProductSkeleton";
import { FaSpinner, FaBarcode, FaTimes } from "react-icons/fa";
import { useTranslations } from "next-intl";

type UpdateProductModalProps = {
    productIdToUpdate: string | undefined;
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone: () => void;
};

export default function UpdateProductModal({
    productIdToUpdate,
    isOpen,
    onClose,
    onDone,
}: UpdateProductModalProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState<number>(2500);
    const [purchasePrice, setPurchasePrice] = useState<number>(2200);
    const [stock, setStock] = useState<number>(100);
    const [weight, setWeight] = useState<number>(0);
    const [categoryId, setCategoryId] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
    const [brandId, setBrandId] = useState("");
    const [unit, setUnit] = useState("");
    const [weightUnit, setWeightUnit] = useState("");
    const [discountPercentage, setDiscountPercentage] = useState<number>(0);
    const [minQuantityForDiscount, setMinQuantityForDiscount] = useState<number>(10);
    const [bulkDiscountPrice, setBulkDiscountPrice] = useState<number>(2000);
    const [bulkDiscountEnabled, setBulkDiscountEnabled] = useState<boolean>(true);
    const [code, setCode] = useState("");
    const [initialized, setInitialized] = useState(false);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const t = useTranslations("pages.products");
    const tc = useTranslations("common");

    const units = [
        'Piece', 'Pack', 'Box', 'Dozen', 'Bottle', 'Can',
        'Bag', 'Sachet', 'Roll', 'Carton', 'Set', 'Bundle'
    ];

    const weightUnits = [
        'Kilogram', 'Gram', 'Liter', 'Milliliter', 'Pound', 'Ounce', 'Sheet'
    ];

    const filters = { limit: 10000 };
    const { mutate: updateProduct, isPending: isPendingUpdate } = useUpdateProduct(productIdToUpdate)
    const { data: product, isPending, isError } = useProductById(productIdToUpdate);
    const { data: categoryData, isPending: isPendingCategory, isError: isErrorCategory } = useCategories(filters)
    const { data: brandData, isPending: isPendingBrand, isError: isErrorBrand } = useBrands(filters);

    const categoryOptions = toOptions(categoryData?.data.data, "id", "name");
    const brandOptions = toOptions(brandData?.data.data, "id", "name");

    const resetValue = () => {
        setName("");
        setDescription("");
        setPrice(2500);
        setPurchasePrice(2200);
        setStock(100);
        setCategoryId("");
        setImageFile(null);
        setImageUrl(undefined);
        setBrandId("");
        setUnit("");
        setDiscountPercentage(0);
        setMinQuantityForDiscount(10);
        setBulkDiscountPrice(2000);
        setBulkDiscountEnabled(true);
        setCode("");
        setInitialized(false);
    }

    const handleClose = () => {
        resetValue();
        onClose(false);
    };

    useEffect(() => {
        if (isOpen && product) {
            setName(product.data.name || "");
            setDescription(product.data.description || "");
            setPrice(product.data.price || 0);
            setPurchasePrice(product.data.purchasePrice ? parseFloat(product.data.purchasePrice) : 0);
            setStock(product.data.stock || 0);
            setCategoryId(product.data.categoryId || "");
            setBrandId(product.data.brandId || "");
            setWeight(product.data.weight || 0);
            setWeightUnit(product.data.weightUnit || "");
            setImageFile(null);
            setUnit(product.data.unit || "");
            setDiscountPercentage(product.data.discountPercentage || 0);
            setMinQuantityForDiscount(product.data.minQuantityForDiscount || 0);
            setBulkDiscountPrice(product.data.bulkDiscountPrice || 0);
            setBulkDiscountEnabled(product.data.bulkDiscountEnabled ?? true);
            setCode(product.data.code || "");
            setImageUrl(product.data.imageUrl)
            setInitialized(true);
        }
    }, [isOpen, product]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name) {
            toast.error(t("nameRequired"));
            return;
        } else if (!categoryId) {
            toast.error(t("categoryRequired"));
            return;
        } else if (!brandId) {
            toast.error(t("brandRequired"));
            return;
        } else if (!code) {
            toast.error(t("codeRequired"));
            return;
        } else if (weight > 0 && !weightUnit) {
            toast.error(t("weightUnitRequired"));
            return;
        } else if (bulkDiscountEnabled && !minQuantityForDiscount) {
            toast.error(t("minQtyRequired"));
            return;
        } else if (bulkDiscountEnabled && !bulkDiscountPrice) {
            toast.error(t("bulkPriceRequired"));
            return;
        } else if (bulkDiscountEnabled && bulkDiscountPrice >= price) {
            toast.error(t("bulkPriceMustBeLess"));
            return;
        }

        if (!productIdToUpdate) return;

        const updatedProduct = new FormData();
        updatedProduct.append("name", name);
        updatedProduct.append("description", description);
        updatedProduct.append("price", price.toString());
        updatedProduct.append("purchasePrice", purchasePrice.toString());
        updatedProduct.append("stock", stock.toString());
        updatedProduct.append("categoryId", categoryId);
        updatedProduct.append("brandId", brandId);
        updatedProduct.append("unit", unit);
        updatedProduct.append("weight", weight.toString());
        updatedProduct.append("weightUnit", weightUnit);
        updatedProduct.append("discountPercentage", discountPercentage.toString());
        updatedProduct.append("minQuantityForDiscount", minQuantityForDiscount.toString());
        updatedProduct.append("bulkDiscountPrice", bulkDiscountPrice.toString());
        updatedProduct.append("bulkDiscountEnabled", bulkDiscountEnabled.toString());
        updatedProduct.append("code", code);

        if (imageFile) {
            updatedProduct.append("file", imageFile);
        }

        updateProduct(updatedProduct, {
            onSuccess: () => {
                toast.success(t("updateSuccess"));
                onDone();
                resetValue();
                onClose(false);
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("updateFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("updateFailed") + t("unknownError"));
                }
            }
        });
    }

    const handleRemoveImage = () => {
        setImageFile(null);
        setImageUrl(undefined);
    };

    if (!isOpen || !mounted) return null;

    if (isError || isErrorCategory || isErrorBrand) return <ErrorComponent />

    const disabled = isPendingUpdate;

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-3xl flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[740px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{t("editTitle")}</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                {isPending || !initialized ? (
                    <div className="flex-1 overflow-y-auto p-4">
                        <FormProductSkeleton />
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                        <div className="flex-1 space-y-3 overflow-y-auto p-4">
                            {/* Card: Code (read-only) */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("codeSection")}
                                </p>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        {t("codeLabel")} <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex items-center gap-2.5 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                        <FaBarcode className="text-gray-400 text-sm flex-shrink-0" />
                                        <span className="text-gray-800 font-mono tracking-wider text-sm">{code}</span>
                                    </div>
                                </div>
                            </section>

                            {/* Card: Detail */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("detailSection")}
                                </p>
                                <FormField
                                    label={t("nameLabel")}
                                    id="name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder={t("namePlaceholder")}
                                    disabled={disabled}
                                    required
                                />
                                <FormField
                                    label={t("descriptionLabel")}
                                    id="description"
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    placeholder={t("descriptionPlaceholder")}
                                    disabled={disabled}
                                    rows={3}
                                    type="textarea"
                                />
                            </section>

                            {/* Card: Price & Stock */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("priceStockSection")}
                                </p>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        label={t("purchasePriceLabel")}
                                        id="purchasePrice"
                                        type="number"
                                        value={purchasePrice}
                                        onChange={(e) => setPurchasePrice(Number(e.target.value))}
                                        disabled={disabled}
                                        placeholder="Enter purchase price"
                                        required
                                        min={0}
                                    />
                                    <FormField
                                        label={t("sellingPriceLabel")}
                                        id="price"
                                        type="number"
                                        value={price}
                                        onChange={(e) => setPrice(Number(e.target.value))}
                                        disabled={disabled}
                                        placeholder="Enter selling price"
                                        required
                                        min={0}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        label={t("stockLabel")}
                                        id="stock"
                                        type="number"
                                        value={stock}
                                        onChange={e => setStock(Number(e.target.value))}
                                        disabled={disabled}
                                        placeholder="Enter stock"
                                        min={0}
                                        required
                                    />
                                    <FormSelect
                                        label={t("unitLabel")}
                                        id="unit"
                                        value={unit}
                                        onChange={(e) => setUnit(e.target.value)}
                                        disabled={disabled}
                                        options={units.map((u) => ({ value: u, label: u }))}
                                        required
                                        placeholder={t("selectUnit")}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        label={t("weightLabel")}
                                        id="weight"
                                        type="number"
                                        value={weight}
                                        onChange={e => {
                                            const val = Number(e.target.value);
                                            setWeight(val);
                                            if (!val || val <= 0) setWeightUnit("");
                                        }}
                                        disabled={disabled}
                                        placeholder="Enter weight"
                                        min={0}
                                    />
                                    <FormSelect
                                        label={t("weightUnitLabel")}
                                        id="weightUnit"
                                        value={weightUnit}
                                        onChange={(e) => setWeightUnit(e.target.value)}
                                        disabled={disabled || !weight || weight <= 0}
                                        options={weightUnits.map((wu) => ({ value: wu, label: wu }))}
                                        placeholder={t("selectWeightUnit")}
                                    />
                                </div>
                            </section>

                            {/* Card: Discount */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("discountSection")}
                                </p>
                                <FormField
                                    label={t("discountPercentLabel")}
                                    optionalText={t("discountOptionalHint")}
                                    id="discountPercentage"
                                    type="number"
                                    value={discountPercentage}
                                    onChange={e => setDiscountPercentage(Number(e.target.value))}
                                    disabled={disabled}
                                    placeholder="e.g. 10"
                                    min={0}
                                />
                                {discountPercentage > 0 && price > 0 && (
                                    <div className="flex items-center justify-between rounded-lg bg-blue-50 border border-blue-100 px-3 py-2">
                                        <span className="text-xs text-blue-600">Pelanggan membayar</span>
                                        <div className="text-right">
                                            <span className="text-xs text-gray-400 line-through mr-2">
                                                Rp {price.toLocaleString("id-ID")}
                                            </span>
                                            <span className="text-sm font-bold text-blue-700">
                                                Rp {Math.round(price - (price * discountPercentage / 100)).toLocaleString("id-ID")}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Wholesale / Bulk Pricing Section */}
                                <div className={`border rounded-xl p-4 space-y-3 transition-colors ${bulkDiscountEnabled ? "border-emerald-200 bg-emerald-50/30" : "border-gray-200 bg-gray-50/30"}`}>
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${bulkDiscountEnabled ? "bg-emerald-500" : "bg-gray-300"}`} />
                                            <p className={`text-sm font-semibold ${bulkDiscountEnabled ? "text-emerald-800" : "text-gray-500"}`}>{t("bulkSectionTitle")}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setBulkDiscountEnabled(!bulkDiscountEnabled)}
                                            disabled={disabled}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${bulkDiscountEnabled ? "bg-emerald-500" : "bg-gray-300"}`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${bulkDiscountEnabled ? "translate-x-6" : "translate-x-1"}`} />
                                        </button>
                                    </div>
                                    <p className={`text-xs -mt-2 ${bulkDiscountEnabled ? "text-emerald-600" : "text-gray-400"}`}>{t("bulkSectionDesc")}</p>
                                    <div className={`grid grid-cols-2 gap-4 transition-opacity ${bulkDiscountEnabled ? "" : "opacity-40 pointer-events-none"}`}>
                                        <FormField
                                            label={t("bulkPriceLabel")}
                                            id="bulkDiscountPrice"
                                            type="number"
                                            value={bulkDiscountPrice}
                                            onChange={e => setBulkDiscountPrice(Number(e.target.value))}
                                            disabled={disabled || !bulkDiscountEnabled}
                                            placeholder="e.g. 2000"
                                            min={0}
                                            required
                                        />
                                        <FormField
                                            label={t("minQtyLabel")}
                                            id="minQuantityForDiscount"
                                            type="number"
                                            value={minQuantityForDiscount}
                                            onChange={e => setMinQuantityForDiscount(Number(e.target.value))}
                                            disabled={disabled || !bulkDiscountEnabled}
                                            placeholder="e.g. 10"
                                            min={0}
                                            required
                                        />
                                    </div>
                                    {bulkDiscountEnabled && bulkDiscountPrice > 0 && price > 0 && bulkDiscountPrice < price && (
                                        <p className="text-xs text-emerald-700 bg-emerald-100 rounded-lg px-3 py-2">
                                            {t("bulkSavingPreview", {
                                                percent: Math.round(((price - bulkDiscountPrice) / price) * 100),
                                                qty: minQuantityForDiscount,
                                                saving: (price - bulkDiscountPrice).toLocaleString("id-ID"),
                                            })}
                                        </p>
                                    )}
                                </div>
                            </section>

                            {/* Card: Image & Classification */}
                            <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    {t("mediaSection")}
                                </p>
                                <FormFileUpload
                                    label={t("productImageLabel")}
                                    file={imageFile}
                                    setFile={setImageFile}
                                    url={imageUrl}
                                    onRemoveUrl={handleRemoveImage}
                                    disabled={disabled}
                                    maxSize={200_000}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormSelect
                                        label={t("categoryLabel")}
                                        id="categoryName"
                                        value={categoryId}
                                        onChange={(e) => setCategoryId(e.target.value)}
                                        options={categoryOptions}
                                        required
                                        placeholder={t("selectCategory")}
                                        disabled={isPendingCategory || disabled}
                                        isLoading={isPendingCategory}
                                    />
                                    <FormSearchableSelect
                                        label={t("brandLabel")}
                                        id="brandName"
                                        value={brandId}
                                        onChange={(val) => setBrandId(val)}
                                        options={brandOptions}
                                        required
                                        placeholder={t("selectBrand")}
                                        disabled={isPendingBrand || disabled}
                                        isLoading={isPendingBrand}
                                        searchPlaceholder={tc("searchPlaceholder")}
                                        noResultsText={tc("noData")}
                                    />
                                </div>
                            </section>
                        </div>

                        {/* Footer */}
                        <div className="flex gap-3 border-t border-gray-100 bg-white px-4 py-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                            >
                                {tc("cancel")}
                            </button>
                            <button
                                type="submit"
                                disabled={isPendingUpdate}
                                className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isPendingUpdate ? (
                                    <>
                                        <FaSpinner className="animate-spin" /> {tc("updating")}
                                    </>
                                ) : (
                                    t("editTitle")
                                )}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>,
        document.body
    );
}
