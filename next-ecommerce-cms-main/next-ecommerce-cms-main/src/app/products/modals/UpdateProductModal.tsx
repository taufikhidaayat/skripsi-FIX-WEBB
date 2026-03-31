"use client";

import ErrorComponent from "@/components/ui/feedback/Error";
import { useCategories } from "@/satelite/services/categoryService";
import { useProductById, useUpdateProduct } from "@/satelite/services/productService";
import { AxiosError } from "axios";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useBrands } from "@/satelite/services/brandService";
import Button from "@/components/ui/button/Button";
import ModalBox from "@/components/ui/modal/ModalBox";
import FormField from "@/components/ui/forms/FormField";
import FormSelect from "@/components/ui/forms/FormSelect";
import FormFileUpload from "@/components/ui/forms/FormFileUpload";
import { toOptions } from "@/utils/options";
import FormProductSkeleton from "@/components/skeletons/inputForm/formProductSkeleton";
import { FaSpinner, FaBarcode } from "react-icons/fa";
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
    const [code, setCode] = useState("");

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
        setCategoryId("");
        setImageFile(null);
        setImageUrl(undefined);
        setBrandId("");
        setUnit("");
        setDiscountPercentage(0);
        setMinQuantityForDiscount(10);
        setBulkDiscountPrice(2000);
        setCode("");
    }

    useEffect(() => {
        if (isOpen && product) {
            setName(product.data.name || "");
            setDescription(product.data.description || "");
            setPrice(product.data.price || 0);
            setPurchasePrice(product.data.purchasePrice ? parseFloat(product.data.purchasePrice) : 0);
            setStock(product.data.stock || 0);
            setCategoryId(product.data.categoryId || "");
            setBrandId(product.data.brandId || "");
            setImageFile(null);
            setUnit(product.data.unit || "");
            setDiscountPercentage(product.data.discountPercentage || 0);
            setMinQuantityForDiscount(product.data.minQuantityForDiscount || 0);
            setBulkDiscountPrice(product.data.bulkDiscountPrice || 0);
            setCode(product.data.code || "");
            setImageUrl(product.data.imageUrl)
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
        } else if (bulkDiscountPrice >= price) {
            toast.error(t("bulkPriceMustBeLess"));
            return;
        }

        if (!productIdToUpdate) return <ErrorComponent />

        const updatedProduct = new FormData();
        updatedProduct.append("name", name);
        updatedProduct.append("description", description);
        updatedProduct.append("price", price.toString());
        updatedProduct.append("purchasePrice", purchasePrice.toString());
        updatedProduct.append("stock", stock.toString());
        updatedProduct.append("categoryId", categoryId);
        updatedProduct.append("brandId", brandId);
        updatedProduct.append("unit", unit);
        updatedProduct.append("discountPercentage", discountPercentage.toString());
        updatedProduct.append("minQuantityForDiscount", minQuantityForDiscount.toString());
        updatedProduct.append("bulkDiscountPrice", bulkDiscountPrice.toString());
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

    if (isError || isErrorCategory || isErrorBrand) return <ErrorComponent />

    if (!isOpen) return null;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose} size="lg">
            <ModalBox.Header>
                <h2>{t("editTitle")}</h2>
            </ModalBox.Header>

            <ModalBox.Body>
                {isPending ? (
                    <FormProductSkeleton />
                ) : (
                    <>
                        {/* Code - read-only display */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 pl-1">
                                {t("codeLabel")} <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center gap-2.5 mt-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                <FaBarcode className="text-gray-400 text-sm flex-shrink-0" />
                                <span className="text-gray-800 font-mono tracking-wider text-sm">{code}</span>
                            </div>
                        </div>

                        <FormField
                            label={t("nameLabel")}
                            id="name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder={t("namePlaceholder")}
                            disabled={isPendingUpdate}
                            required
                        />

                        <FormField
                            label={t("descriptionLabel")}
                            id="description"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder={t("descriptionPlaceholder")}
                            disabled={isPendingUpdate}
                            rows={3}
                            type="textarea"
                        />

                        {/* Pricing - 2 columns */}
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                label={t("purchasePriceLabel")}
                                id="purchasePrice"
                                type="number"
                                value={purchasePrice}
                                onChange={(e) => setPurchasePrice(Number(e.target.value))}
                                disabled={isPendingUpdate}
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
                                disabled={isPendingUpdate}
                                placeholder="Enter selling price"
                                required
                                min={0}
                            />
                        </div>

                        {/* Stock & Unit - 2 columns */}
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                label={t("stockLabel")}
                                id="stock"
                                type="number"
                                value={stock}
                                onChange={e => setStock(Number(e.target.value))}
                                disabled={isPendingUpdate}
                                placeholder="Enter stock"
                                min={0}
                                required
                            />

                            <FormSelect
                                label={t("unitLabel")}
                                id="unit"
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                disabled={isPendingUpdate}
                                options={units.map((u) => ({ value: u, label: u }))}
                                required
                                placeholder={t("selectUnit")}
                            />
                        </div>

                        {/* Weight & Weight Unit - 2 columns */}
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                label={t("weightLabel")}
                                id="weight"
                                type="number"
                                value={weight}
                                onChange={e => setWeight(Number(e.target.value))}
                                disabled={isPendingUpdate}
                                placeholder="Enter weight"
                                min={0}
                                required
                            />

                            <FormSelect
                                label={t("weightUnitLabel")}
                                id="weightUnit"
                                value={weightUnit}
                                onChange={(e) => setWeightUnit(e.target.value)}
                                disabled={isPendingUpdate}
                                options={weightUnits.map((wu) => ({ value: wu, label: wu }))}
                                required
                                placeholder={t("selectWeightUnit")}
                            />
                        </div>

                        {/* Discount - 3 columns */}
                        <div className="grid grid-cols-3 gap-4">
                            <FormField
                                label={t("discountPercentLabel")}
                                id="discountPercentage"
                                type="number"
                                value={discountPercentage}
                                onChange={e => setDiscountPercentage(Number(e.target.value))}
                                disabled={isPendingUpdate}
                                placeholder="e.g. 10"
                                min={0}
                                required
                            />

                            <FormField
                                label={t("minQtyLabel")}
                                id="minQuantityForDiscount"
                                type="number"
                                value={minQuantityForDiscount}
                                onChange={e => setMinQuantityForDiscount(Number(e.target.value))}
                                disabled={isPendingUpdate}
                                placeholder="e.g. 10"
                                min={0}
                                required
                            />

                            <FormField
                                label={t("bulkPriceLabel")}
                                id="bulkDiscountPrice"
                                type="number"
                                value={bulkDiscountPrice}
                                onChange={e => setBulkDiscountPrice(Number(e.target.value))}
                                disabled={isPendingUpdate}
                                placeholder="e.g. 2000"
                                min={0}
                                required
                            />
                        </div>

                        <FormFileUpload
                            label={t("productImageLabel")}
                            file={imageFile}
                            setFile={setImageFile}
                            url={imageUrl}
                            onRemoveUrl={handleRemoveImage}
                            disabled={isPendingUpdate}
                            maxSize={200_000}
                        />

                        {/* Category & Brand - 2 columns */}
                        <div className="grid grid-cols-2 gap-4">
                            <FormSelect
                                label={t("categoryLabel")}
                                id="categoryName"
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                options={categoryOptions}
                                required
                                placeholder={t("selectCategory")}
                                disabled={isPendingCategory || isPendingUpdate}
                                isLoading={isPendingCategory}
                            />

                            <FormSelect
                                label={t("brandLabel")}
                                id="brandName"
                                value={brandId}
                                onChange={(e) => setBrandId(e.target.value)}
                                options={brandOptions}
                                required
                                placeholder={t("selectBrand")}
                                disabled={isPendingBrand || isPendingUpdate}
                                isLoading={isPendingBrand}
                            />
                        </div>
                    </>
                )}
            </ModalBox.Body>

            <ModalBox.Footer>
                <Button
                    onClick={handleSave}
                    loading={isPendingUpdate}
                    disabled={isPendingUpdate}
                    variant="primary"
                    icon={isPendingUpdate ? <FaSpinner className="animate-spin" /> : undefined}
                >
                    {isPendingUpdate ? tc("updating") : t("editTitle")}
                </Button>

                <Button
                    onClick={handleClose}
                    variant="secondary"
                >
                    {tc("cancel")}
                </Button>
            </ModalBox.Footer>
        </ModalBox>
    )
}
