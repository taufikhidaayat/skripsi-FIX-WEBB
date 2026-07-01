"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useCategories } from "@/satelite/services/categoryService";
import { useAddProduct } from "@/satelite/services/productService";
import { fetchProductByCode } from "@/satelite/hook/product/useProductByCode";
import { AxiosError } from "axios";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaSpinner, FaBarcode, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import { useBrands } from "@/satelite/services/brandService";
import FormField from "@/components/ui/forms/FormField";
import FormSelect from "@/components/ui/forms/FormSelect";
import FormSearchableSelect from "@/components/ui/forms/FormSearchableSelect";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import { toOptions } from "@/utils/options";
import { useTranslations } from "next-intl";

type AddProductModalProps = {
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    onDone?: () => void;
    onDirectAdd?: (code: string) => void;
    initialCode?: string;
    context?: "admin" | "pos";
};

export default function AddProductModal({
    isOpen,
    onClose,
    onDone,
    onDirectAdd,
    initialCode = "",
    context = "admin",
}: AddProductModalProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState<number>(2500);
    const [purchasePrice, setPurchasePrice] = useState<number>(2200);
    const [stock, setStock] = useState<number>(100);
    const [weight, setWeight] = useState<number>(0);
    const [categoryId, setCategoryId] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [brandId, setBrandId] = useState("");
    const [unit, setUnit] = useState("");
    const [weightUnit, setWeightUnit] = useState("");
    const [discountPercentage, setDiscountPercentage] = useState<number>(0);
    const [minQuantityForDiscount, setMinQuantityForDiscount] = useState<number>(10);
    const [bulkDiscountPrice, setBulkDiscountPrice] = useState<number>(2000);
    const [bulkDiscountEnabled, setBulkDiscountEnabled] = useState<boolean>(true);
    const [code, setCode] = useState("");

    // Scan state
    const [isScanActive, setIsScanActive] = useState(false);
    const [isScanLoading, setIsScanLoading] = useState(false);
    const [isCodeFromScan, setIsCodeFromScan] = useState(false);
    const [isCodeFocused, setIsCodeFocused] = useState(false);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const t = useTranslations("pages.products");
    const tc = useTranslations("common");

    const nameInputRef = useRef<HTMLInputElement>(null);
    const codeInputRef = useRef<HTMLInputElement>(null);

    const units = [
        'Piece', 'Pack', 'Box', 'Dozen', 'Bottle', 'Can',
        'Bag', 'Sachet', 'Roll', 'Carton', 'Set', 'Bundle'
    ];

    const weightUnits = [
        'Kilogram', 'Gram', 'Liter', 'Milliliter', 'Pound', 'Ounce', 'Sheet'
    ];

    const filters = { limit: 10000 };
    const { mutate: addProduct, isPending, isError } = useAddProduct();
    const { data: categoryData, isPending: isPendingCategory, isError: isErrorCategory } = useCategories(filters);
    const { data: brandData, isPending: isPendingBrand, isError: isErrorBrand } = useBrands(filters);

    const categoryOptions = toOptions(categoryData?.data.data, "id", "name");
    const brandOptions = toOptions(brandData?.data.data, "id", "name");

    useEffect(() => {
        if (isOpen && initialCode) {
            setCode(initialCode);
            setIsCodeFromScan(true);
            setIsScanActive(true);
            setTimeout(() => nameInputRef.current?.focus(), 150);
        }
    }, [initialCode, isOpen]);

    const handleClose = () => {
        resetValue();
        onClose(false);
    };

    const resetValue = () => {
        setName("");
        setDescription("");
        setPrice(2500);
        setPurchasePrice(2200);
        setStock(100);
        setWeight(0);
        setCategoryId("");
        setImageFile(null);
        setBrandId("");
        setUnit("");
        setWeightUnit("");
        setDiscountPercentage(0);
        setMinQuantityForDiscount(10);
        setBulkDiscountPrice(2000);
        setBulkDiscountEnabled(true);
        setCode("");
        setIsScanActive(false);
        setIsScanLoading(false);
        setIsCodeFromScan(false);
        setIsCodeFocused(false);
    };

    const handleToggleScan = () => {
        if (isScanActive) {
            setIsScanActive(false);
        } else {
            setIsScanActive(true);
            setCode("");
            setIsCodeFromScan(false);
            setTimeout(() => codeInputRef.current?.focus(), 100);
        }
    };

    const handleCodeKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== "Enter" || !code.trim()) return;
        e.preventDefault();

        // Cek keberadaan kode saat Enter — berlaku untuk mode scan maupun input manual.
        setIsScanLoading(true);
        try {
            const res = await fetchProductByCode(code.trim());
            const product = res?.data;

            if (product) {
                toast.warning(t("productExistsWarning", { name: product.name }));
                setCode("");
                codeInputRef.current?.focus();
            }
        } catch (err: unknown) {
            if (err instanceof Error && err.message.includes("404")) {
                setIsCodeFromScan(true);
                toast.success(t("newBarcodeSuccess"));
                nameInputRef.current?.focus();
            } else {
                toast.error(t("barcodeLookupFailed"));
            }
        } finally {
            setIsScanLoading(false);
        }
    };

    const handleClearCode = () => {
        setCode("");
        setIsCodeFromScan(false);
        setIsScanActive(false);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name) {
            toast.error(t("nameRequired"));
            return;
        } else if (!price) {
            toast.error(t("priceRequired"));
            return;
        } else if (!purchasePrice) {
            toast.error(t("purchasePriceRequired"));
            return;
        } else if (!stock) {
            toast.error(t("stockRequired"));
            return;
        } else if (!unit) {
            toast.error(t("unitRequired"));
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
        } else if (!categoryId) {
            toast.error(t("categoryRequired"));
            return;
        } else if (!brandId) {
            toast.error(t("brandRequired"));
            return;
        } else if (!code) {
            toast.error(t("codeRequired"));
            return;
        } else if (bulkDiscountEnabled && bulkDiscountPrice >= price) {
            toast.error(t("bulkPriceMustBeLess"));
            return;
        }

        const newProduct = new FormData();
        newProduct.append("name", name);
        newProduct.append("description", description);
        newProduct.append("price", price.toString());
        newProduct.append("purchasePrice", purchasePrice.toString());
        newProduct.append("stock", stock.toString());
        newProduct.append("unit", unit);
        newProduct.append("weight", weight.toString());
        newProduct.append("weightUnit", weightUnit);
        newProduct.append("categoryId", categoryId);
        newProduct.append("brandId", brandId);
        newProduct.append("discountPercentage", discountPercentage.toString());
        newProduct.append("minQuantityForDiscount", minQuantityForDiscount.toString());
        newProduct.append("bulkDiscountPrice", bulkDiscountPrice.toString());
        newProduct.append("bulkDiscountEnabled", bulkDiscountEnabled.toString());
        if (imageFile) {
            newProduct.append("file", imageFile);
        }
        newProduct.append("code", code);

        addProduct(newProduct, {
            onSuccess: (data) => {
                toast.success(t("addSuccess"));
                if (onDone) onDone();
                if (onDirectAdd) onDirectAdd(data.data.code);
                resetValue();
                onClose(false);
            },
            onError: (error: unknown) => {
                if (error instanceof AxiosError) {
                    if (error.response?.data?.message) {
                        toast.error(t("addFailed") + error.response.data.message);
                    }
                } else {
                    toast.error(t("addFailed") + t("unknownError"));
                }
            }
        });
    };

    if (!isOpen || !mounted) return null;

    if (isError || isErrorCategory || isErrorBrand) return <ErrorComponent />;

    const isPOS = context === "pos";

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
            <div className="flex w-full max-w-3xl flex-col rounded-t-3xl sm:rounded-3xl bg-gray-50 shadow-2xl max-h-[94vh] sm:min-h-[740px] overflow-hidden">
                {/* Header */}
                <div className="relative flex items-center justify-center bg-white px-5 pt-6 pb-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-blue-600 text-center">{isPOS ? t("registerTitle") : t("addTitle")}</h3>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        aria-label="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex-1 space-y-3 overflow-y-auto p-4">
                        {/* POS Context Banner */}
                        {isPOS && (
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                                <p className="text-xs text-blue-700">
                                    {t("posContextInfo")}
                                </p>
                            </div>
                        )}

                        {/* Card: Code / Barcode */}
                        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {t("codeSection")}
                            </p>

                            {/* Toggle Button */}
                            {!isCodeFromScan && (
                                <button
                                    type="button"
                                    onClick={handleToggleScan}
                                    className={`w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border-2 border-dashed text-sm font-medium transition-all duration-300 ${
                                        isScanActive
                                            ? "border-green-400 bg-green-50 text-green-700 hover:bg-green-100"
                                            : "border-gray-300 bg-gray-50 text-gray-500 hover:bg-gray-100 hover:border-gray-400"
                                    }`}
                                >
                                    <FaBarcode className={isScanActive ? "animate-pulse text-green-600" : ""} />
                                    {isScanActive ? t("scannerActiveLabel") : t("scannerInactiveLabel")}
                                </button>
                            )}

                            {/* Scan Active Banner */}
                            {isScanActive && !isCodeFromScan && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-3 animate-fade-in">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse flex-shrink-0" />
                                    <p className="text-xs text-green-700 flex-1">
                                        {t("scannerReadyText")}
                                    </p>
                                    {isScanLoading && <FaSpinner className="animate-spin text-green-600 text-sm" />}
                                </div>
                            )}

                            {/* Code Field */}
                            <div>
                                <label htmlFor="code" className="mb-1 block text-sm font-medium text-gray-700">
                                    {t("codeLabel")} <span className="text-red-500">*</span>
                                </label>

                                {isCodeFromScan ? (
                                    /* Locked state after successful scan */
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 flex items-center gap-2.5 p-3 bg-gray-50 border border-green-300 rounded-lg">
                                            <FaBarcode className="text-green-500 text-sm flex-shrink-0" />
                                            <span className="text-gray-800 font-mono tracking-wider text-sm">{code}</span>
                                        </div>
                                        <span className="text-[10px] text-green-600 bg-green-50 border border-green-200 px-2 py-1.5 rounded-md font-medium">
                                            {t("verifiedLabel")}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleClearCode}
                                            className="text-xs text-gray-400 hover:text-red-500 px-2 py-1.5 rounded-md hover:bg-red-50 transition-colors"
                                        >
                                            {t("clearLabel")}
                                        </button>
                                    </div>
                                ) : (
                                    /* Editable input */
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                            {isScanLoading ? (
                                                <FaSpinner className="animate-spin text-blue-500 text-sm" />
                                            ) : (
                                                <FaBarcode className={`text-sm transition-colors ${
                                                    isScanActive && isCodeFocused ? "text-green-500" : isCodeFocused ? "text-blue-500" : "text-gray-400"
                                                }`} />
                                            )}
                                        </div>
                                        <input
                                            ref={codeInputRef}
                                            type="text"
                                            id="code"
                                            value={code}
                                            onChange={(e) => setCode(e.target.value)}
                                            onKeyDown={handleCodeKeyDown}
                                            onFocus={() => setIsCodeFocused(true)}
                                            onBlur={() => setIsCodeFocused(false)}
                                            placeholder={isScanActive ? t("waitingForScan") : t("enterCode")}
                                            required
                                            disabled={isScanLoading}
                                            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none text-gray-900 font-mono tracking-wider transition-all duration-200 ${
                                                isScanActive
                                                    ? isCodeFocused
                                                        ? "border-green-400 ring-2 ring-green-100 shadow-sm"
                                                        : "border-green-300 bg-green-50/30"
                                                    : isCodeFocused
                                                        ? "border-blue-400 ring-2 ring-blue-100 shadow-sm"
                                                        : "border-gray-300"
                                            }`}
                                        />
                                        {isCodeFocused && !isScanLoading && !!code.trim() && (
                                            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-1.5">
                                                <span className="hidden sm:inline text-[11px] font-medium text-green-600">{t("enterToVerify")}</span>
                                                <kbd className="inline-flex items-center gap-1 rounded-md border border-green-300 bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-700 shadow-sm">
                                                    <span className="text-xs leading-none">↵</span> Enter
                                                </kbd>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Hint */}
                                {!isCodeFromScan && !isScanActive && (
                                    <p className="text-[11px] text-gray-400 mt-1.5 pl-1">
                                        {t("codeHint")}
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* Hint: must verify code before filling the rest */}
                        {!isCodeFromScan && (
                            <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-700">
                                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                                {t("verifyCodeFirst")}
                            </div>
                        )}

                        {/* Fields below are locked until the code is verified */}
                        <fieldset disabled={!isCodeFromScan} className="space-y-3 disabled:opacity-50 transition-opacity">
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
                                required
                                refProp={nameInputRef}
                            />
                            <FormField
                                label={t("descriptionLabel")}
                                id="description"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder={t("descriptionPlaceholder")}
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
                                    placeholder="Enter stock"
                                    min={0}
                                    required
                                />
                                <FormSelect
                                    label={t("unitLabel")}
                                    id="unit"
                                    value={unit}
                                    onChange={(e) => setUnit(e.target.value)}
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
                                    placeholder="Enter weight"
                                    min={0}
                                />
                                <FormSelect
                                    label={t("weightUnitLabel")}
                                    id="weightUnit"
                                    value={weightUnit}
                                    onChange={(e) => setWeightUnit(e.target.value)}
                                    options={weightUnits.map((wu) => ({ value: wu, label: wu }))}
                                    disabled={!weight || weight <= 0}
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
                                        placeholder="e.g. 2000"
                                        min={0}
                                        required
                                        disabled={!bulkDiscountEnabled}
                                    />
                                    <FormField
                                        label={t("minQtyLabel")}
                                        id="minQuantityForDiscount"
                                        type="number"
                                        value={minQuantityForDiscount}
                                        onChange={e => setMinQuantityForDiscount(Number(e.target.value))}
                                        placeholder="e.g. 10"
                                        min={0}
                                        required
                                        disabled={!bulkDiscountEnabled}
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
                                    isLoading={isPendingBrand}
                                    searchPlaceholder={tc("searchPlaceholder")}
                                    noResultsText={tc("noData")}
                                />
                            </div>
                        </section>
                        </fieldset>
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
                            disabled={isPending || !isCodeFromScan}
                            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isPending ? (
                                <>
                                    <FaSpinner className="animate-spin" /> {tc("adding")}
                                </>
                            ) : (
                                isPOS ? t("registerTitle") : t("addTitle")
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
