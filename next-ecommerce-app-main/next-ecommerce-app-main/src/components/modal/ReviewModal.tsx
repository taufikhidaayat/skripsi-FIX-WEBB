import { useState, useEffect } from "react";
import ModalBox from "./ModalBox";
import RatingStars from "../ui/layout/RatingStar";
import Image from "next/image";
import { OrderItems } from "@/types/order/orderItems";
import FormSelect from "../ui/forms/FormSelect";
import FormField from "../ui/forms/FormField";
import { DEFAULT_PRODUCT_URL } from "@/lib/constant";
import { useAddRating, useUpdateRating } from "@/satelite/services/productService";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { Checkbox } from "../ui/button/Checkbox";
import { useTranslations } from "next-intl";

type ReviewModalProps = {
    isOpen: boolean;
    onClose: () => void;
    orderItem: OrderItems[];
    isResult?: boolean;
};

export default function ReviewModal({
    orderItem,
    isOpen,
    onClose,
    isResult = false,
}: ReviewModalProps) {
    const t = useTranslations("reviewModal");
    const queryClient = useQueryClient();

    const [selectedItem, setSelectedItem] = useState<OrderItems | undefined>();
    const [reviews, setReviews] = useState<string>("");
    const [rating, setRating] = useState<number>(0);
    const [isPublic, setIsPublic] = useState<boolean>(true);

    const { mutate: addReview, isPending: isAdding } = useAddRating();
    const { mutate: updateReview, isPending: isUpdating } = useUpdateRating();

    const isSubmitting = isAdding || isUpdating;

    useEffect(() => {
        if (orderItem && orderItem.length > 0) {
            const firstItem = orderItem[0];
            setSelectedItem(firstItem);

            if (isResult && firstItem.productRating) {
                setReviews(firstItem.productRating.comment);
                setRating(firstItem.productRating.rating);
                setIsPublic(firstItem.productRating.isPublic);
            }
        }
    }, [orderItem, isResult]);

    const handleSubmit = () => {
        if (!selectedItem) return;

        if (isResult && selectedItem.productRating) {
            // UPDATE
            updateReview(
                {
                    reviewId: selectedItem.productRating.id,
                    rating,
                    comment: reviews,
                    productId: selectedItem.productId,
                    orderItemId: selectedItem.id,
                    isPublic: isPublic,

                },
                {
                    onSuccess: () => {
                        toast.success(t("updateSuccess"));
                        queryClient.invalidateQueries({ queryKey: ['my-orders'] });
                        queryClient.invalidateQueries({ queryKey: ['order', selectedItem.orderId] });
                        handleClose();
                    },
                    onError: () => {
                        toast.error(t("updateFailed"));
                    },
                }
            );
        } else {
            // CREATE
            addReview(
                {
                    productId: selectedItem.productId,
                    rating,
                    comment: reviews,
                    orderItemId: selectedItem.id,
                    isPublic: isPublic,
                },
                {
                    onSuccess: () => {
                        toast.success(t("addSuccess"));
                        queryClient.invalidateQueries({ queryKey: ['my-orders'] });
                        queryClient.invalidateQueries({ queryKey: ['order', selectedItem.orderId] });
                        handleClose();
                    },
                    onError: () => {
                        toast.error(t("addFailed"));
                    },
                }
            );
        }
    };

    const handleClose = () => {
        setSelectedItem(undefined);
        setReviews("");
        setRating(0);
        setIsPublic(true);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            {/* Header */}
            <ModalBox.Header>
                <h2 className="text-lg font-bold">
                    {isResult ? t("updateTitle") : t("reviewTitle")}
                </h2>
            </ModalBox.Header>

            {/* Body */}
            <ModalBox.Body>
                <div className="space-y-4 max-h-screen overflow-y-auto px-2">
                    {/* Dropdown select product */}
                    <div className="mb-3">
                        <FormSelect
                            label={t("selectProduct")}
                            id="selectedItem"
                            value={selectedItem?.id || ""}
                            onChange={(e) => {
                                const item = orderItem.find((i) => i.id === e.target.value);
                                setSelectedItem(item);

                                if (isResult && item?.productRating) {
                                    setReviews(item.productRating.comment);
                                    setRating(item.productRating.rating);
                                } else {
                                    setReviews("");
                                    setRating(0);
                                }
                            }}
                            options={orderItem.map((r) => ({
                                value: r.id,
                                label: r.productName,
                            }))}
                            required
                            placeholder={t("selectProductPlaceholder")}
                        />
                    </div>

                    {/* Review Card */}
                    <div className="border-b pb-2">
                        <Image
                            src={selectedItem?.productImageUrl || DEFAULT_PRODUCT_URL}
                            alt={t("productImage")}
                            width={120}
                            height={120}
                            className="object-cover mx-auto rounded-md shadow-sm"
                        />

                        {/* Rating & Review */}
                        <p className="mt-3 text-center font-semibold text-gray-800">
                            {isResult
                                ? t("updateRating")
                                : t("rateProduct")}
                        </p>

                        <div className="w-full flex justify-center mt-3 mb-5 px-40">
                            <RatingStars value={rating} onChange={setRating} />
                        </div>

                        <FormField
                            label={t("review")}
                            id="productRating"
                            value={reviews}
                            onChange={(e) => setReviews(e.target.value)}
                            placeholder={t("reviewPlaceholder")}
                            rows={4}
                            type="textarea"
                        />

                        <div className="flex items-start gap-2 my-5 mx-2">
                            <Checkbox
                                checked={isPublic}
                                onChange={(checked) => setIsPublic(checked)}
                                disabled={isSubmitting}
                            />
                            <span className="text-sm text-gray-600 font-bold">
                                {t("shareProfile")}
                            </span>
                        </div>
                    </div>
                </div>
            </ModalBox.Body>

            {/* Footer */}
            <ModalBox.Footer>
                <button
                    onClick={handleSubmit}
                    disabled={
                        isSubmitting ||
                        !rating ||
                        (selectedItem?.productRating &&
                            reviews === selectedItem.productRating.comment &&
                            rating === selectedItem.productRating.rating &&
                            isPublic === selectedItem.productRating.isPublic
                        )
                    }
                    className="relative flex items-center justify-center px-4 py-2 rounded bg-green-600 text-white font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    <span>
                        {isSubmitting
                            ? (isResult ? t("updating") : t("submitting"))
                            : (isResult ? t("updateBtn") : t("submitBtn"))}
                    </span>
                </button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
