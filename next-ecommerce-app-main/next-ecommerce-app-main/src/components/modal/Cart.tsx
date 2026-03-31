"use client";

import { useState } from "react";
import { useCartsByUserId, useDeleteCartById, useUpdateCart } from "@/satelite/services/cartService";
import StateIndicator from "../ui/feedback/StateIndicator";
import { DataNotFound } from "../ui/feedback/DataNotFound";
import Link from "next/link";
import CartCard from "../card/CartCard";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import CartPaymentInfo from "../ui/layout/CartPaymentInfo";
import { useAddOrder } from "@/satelite/services/orderService";
import { PaymentMethod } from "@/enum/paymentMethod";
import { OrderType } from "@/enum/orderType";
import { useRouter } from "next/navigation";
import { calculateTotalPrice } from "@/utils/productPricing";
import { useTranslations } from "next-intl";
import ModalBox from "./ModalBox";
import { useStoreSettings } from "@/satelite/services/storeSettingsService";
import { DeliveryData } from "../ui/layout/OrderTypeSelector";
import { useUser } from "@/satelite/services/userService";
import { useUserAddresses } from "@/satelite/services/userAddressService";

interface CartModalProps {
  onClose: () => void;
  isCartOpen: boolean;
}

export default function CartModal({ onClose, isCartOpen }: CartModalProps) {
  const t = useTranslations("cart");
  const { data: itemsOrder, isPending: isLoading, isError, refetch } = useCartsByUserId();
  const { data: storeSettingsData } = useStoreSettings();
  const { data: userData } = useUser();
  const { data: addressesData, isPending: isLoadingAddresses } = useUserAddresses();

  const [pendingItemId, setPendingItemId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.QRIS);
  const [note, setNote] = useState<string>("");
  const [orderType, setOrderType] = useState<OrderType>(OrderType.PICKUP);
  const [deliveryData, setDeliveryData] = useState<DeliveryData>({
    address: "",
    phone: "",
    notes: "",
    latitude: null,
    longitude: null,
  });

  const { mutate: updateCart } = useUpdateCart();
  const { mutate: deleteCart } = useDeleteCartById();
  const { mutate: createOrder, isPending } = useAddOrder();

  const queryClient = useQueryClient();
  const router = useRouter();

  const cartItems = itemsOrder?.data?.itemOrder ?? [];

  const storeSettings = storeSettingsData?.data ?? null;

  const savedAddresses = addressesData?.data ?? [];

  // Pre-fill delivery data from default saved address or user profile when switching to delivery
  const handleOrderTypeChange = (type: OrderType) => {
    setOrderType(type);
    if (type === OrderType.DELIVERY) {
      const defaultAddr = savedAddresses.find((a) => a.isDefault);
      if (defaultAddr) {
        setDeliveryData((prev) => ({
          ...prev,
          phone: prev.phone || defaultAddr.phone || "",
          address: prev.address || defaultAddr.address || "",
          latitude: prev.latitude ?? defaultAddr.latitude ?? null,
          longitude: prev.longitude ?? defaultAddr.longitude ?? null,
        }));
      } else if (userData?.data) {
        const user = userData.data;
        setDeliveryData((prev) => ({
          ...prev,
          phone: prev.phone || user.phone || "",
          address: prev.address || user.address || "",
          latitude: prev.latitude ?? user.latitude ?? null,
          longitude: prev.longitude ?? user.longitude ?? null,
        }));
      }
    }
  };

  const initialTotalPrice = cartItems.reduce((total, item) => {
    return total + item.product.price * item.quantity;
  }, 0);

  const actualTotalPrice = calculateTotalPrice(cartItems.map(item => ({
    quantity: item.quantity,
    product: item.product,
  })));

  const handleCheckout = () => {
    if (isPending) return;

    if (!cartItems.length) {
      toast.error(t("cartEmpty"));
      return;
    }

    const orderData: Record<string, unknown> = {
      paymentMethod: paymentMethod,
      note: note,
      orderType: orderType,
    };

    if (orderType === OrderType.DELIVERY) {
      orderData.deliveryAddress = deliveryData.address;
      orderData.deliveryPhone = deliveryData.phone;
      orderData.deliveryNotes = deliveryData.notes;
      orderData.deliveryLatitude = deliveryData.latitude;
      orderData.deliveryLongitude = deliveryData.longitude;
    }

    createOrder(orderData as never, {
      onSuccess: (data) => {
        toast.success(t("checkoutSuccess"));
        queryClient.invalidateQueries({ queryKey: ["carts"] });
        onClose();
        router.push(`/orders/${data.id}`);
      },
      onError: () => {
        toast.error(t("checkoutFailed"));
      },
    });
  };

  const findCartItem = (itemId: string) => {
    return itemsOrder?.data?.itemOrder.find((item) => item.id === itemId);
  };

  const afterMutationSuccess = async () => {
    await queryClient.invalidateQueries({ queryKey: ["carts"] });
    const result = await refetch();
    await new Promise((resolve) => setTimeout(resolve, 50));
    if (!result.isFetching && !result.isLoading) {
      setPendingItemId(null);
    }
  };

  const onDecrease = (itemId: string) => {
    if (pendingItemId) return;

    const cartItem = findCartItem(itemId);
    if (!cartItem) return;

    const updatedQuantity = cartItem.quantity - 1;
    if (updatedQuantity <= 0) {
      onDelete(itemId);
      return;
    }

    setPendingItemId(itemId);

    updateCart(
      { id: cartItem.id, quantity: updatedQuantity },
      {
        onSuccess: afterMutationSuccess,
        onError: () => {
          toast.error(t("updateFailed"));
          setPendingItemId(null);
        },
      }
    );
  };

  const onIncrease = (itemId: string) => {
    if (pendingItemId) return;

    const cartItem = findCartItem(itemId);
    if (!cartItem) return;

    const updatedQuantity = cartItem.quantity + 1;
    const stock = cartItem.product?.stock ?? 0;

    if (updatedQuantity > stock) {
      toast.error(t("exceedsStock"));
      return;
    }

    setPendingItemId(itemId);

    updateCart(
      { id: cartItem.id, quantity: updatedQuantity },
      {
        onSuccess: afterMutationSuccess,
        onError: () => {
          toast.error(t("updateFailed"));
          setPendingItemId(null);
        },
      }
    );
  };

  const onDelete = (itemId: string) => {
    if (pendingItemId) return;

    const cartItem = findCartItem(itemId);
    if (!cartItem) return;

    setPendingItemId(itemId);

    deleteCart(cartItem.id!, {
      onSuccess: afterMutationSuccess,
      onError: () => {
        toast.error(t("deleteFailed"));
        setPendingItemId(null);
      },
    });
  };

  if (!isCartOpen) return null;

  return (
    <ModalBox
      isOpen={isCartOpen}
      onClose={onClose}
      maxWidth="max-w-6xl"
      modalHeight="sm:max-h-screen"
    >
      <ModalBox.Header>
        <h2 className="text-xl font-bold text-green-700 text-center pb-2 tracking-wide">{t("title")}</h2>
      </ModalBox.Header>
      <ModalBox.Body className="!p-0">
        <div className="flex flex-col sm:flex-row sm:gap-6 gap-2 sm:px-8 py-3 sm:py-6 sm:h-screen">
          <div className={
            !cartItems.length
              ? "w-full flex flex-col items-center justify-center text-center sm:my-0"
              : "w-full sm:w-2/3 sm:h-full"
          }>
            {isLoading || isError ? (
              <StateIndicator isLoading={isLoading} isError={isError} />
            ) : !cartItems.length ? (
              <>
                <DataNotFound
                  title={t("emptyTitle")}
                  description={t("emptyDesc")}
                  notFoundImage="/images/icons/empty-cart.png"
                  className="max-w-md w-full mx-auto flex flex-col items-center justify-center text-center gap-4 p-4 sm:p-6"
                />
                <Link href="/products">
                  <span
                    className="inline-block mt-4 bg-emerald-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl hover:bg-emerald-700 transition font-semibold shadow-md"
                    onClick={onClose}
                  >
                    {t("browseProducts")}
                  </span>
                </Link>
              </>
            ) : (
              <div className="space-y-3 sm:space-y-4 overflow-y-auto h-full pr-1 sm:pr-2">
                {cartItems.map((item) => (
                  <CartCard
                    key={item.id}
                    item={item}
                    onDecrease={onDecrease}
                    onIncrease={onIncrease}
                    onDelete={onDelete}
                    isPending={pendingItemId === item.id}
                    isDisable={isPending}
                  />
                ))}
              </div>
            )}
          </div>
          {cartItems.length > 0 && (
            <div className="w-full sm:w-1/3 sm:h-full flex flex-col">
              <CartPaymentInfo
                initialTotalPrice={initialTotalPrice}
                actualTotalPrice={actualTotalPrice}
                onCheckout={handleCheckout}
                isPending={isPending}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                note={note}
                setNote={setNote}
                isDisable={isPending}
                orderType={orderType}
                onOrderTypeChange={handleOrderTypeChange}
                deliveryData={deliveryData}
                onDeliveryDataChange={setDeliveryData}
                storeSettings={storeSettings}
                savedAddresses={savedAddresses}
                isLoadingAddresses={isLoadingAddresses}
              />
            </div>
          )}
        </div>
      </ModalBox.Body>
    </ModalBox>
  );
}
