"use client";

import { useParams } from "next/navigation";
import OrderSummary from "./OrderSummary";
import Breadcrumbs from "@/components/ui/layout/Breadcrumb";
import { useOrderById } from "@/satelite/services/orderService";
import OrderInformation from "./OrderInformation";
import PaymentInformation from "./PaymentInformation";
import OrderFlow from "@/components/ui/layout/OrderFlow";
import OrderSkeleton from "@/components/skeletons/orders/OrderSkeleton";
import ErrorComponent from "@/components/ui/feedback/Error";
import { currentStep } from "@/utils/currentStep";
import HistoriesOrder from "./HistoriesOrder";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function OrderPage() {
  const t = useTranslations("orderDetail.page");
  const params = useParams();
  const id = params?.id as string;

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const { data: order, isPending, isError, refetch } = useOrderById(id);

  const { step, isCancelled, isDeliveryFailed } = order?.data?.order
    ? currentStep(order.data.order.orderStatus, order.data.order.paymentStatus, order.data.order.orderType)
    : { step: 0, isCancelled: false, isDeliveryFailed: false };

  useEffect(() => {
    const shouldLockScroll = showPaymentModal || confirmModalOpen;

    if (shouldLockScroll) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }

    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [showPaymentModal, confirmModalOpen]);

  if (isError) return <ErrorComponent />;

  return (
    <div className="w-full max-w-screen-2xl mx-auto px-2 sm:px-4 lg:px-8 mt-2">
      <div className="container w-full px-2 sm:px-4 py-5 mx-auto">
        <Breadcrumbs
          items={[
            { label: t("breadcrumb.dashboard"), href: "/" },
            { label: t("breadcrumb.orders"), href: "/orders" },
            ...(order && order?.data?.order?.orderId
              ? [{ label: order.data.order.orderId }]
              : []),
          ]}
        />

        <div className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-green-800 mb-2">{t("title")}</h2>
            <p className="text-gray-600 text-sm">
              {t("subtitle")}
            </p>
          </div>
        </div>

        {isPending && <OrderSkeleton />}

        {order && (
          <div className="flex flex-col gap-6 mt-6">
            <div className="w-full">
              <OrderFlow currentStep={step} isCancelled={isCancelled} isDeliveryFailed={isDeliveryFailed} orderType={order?.data?.order?.orderType} />
            </div>
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="w-full lg:w-1/2 flex flex-col gap-6">
                <OrderInformation order={order.data.order} user={order.data.user} />
                <PaymentInformation
                  order={order.data.order}
                  payment={order.data.payment}
                  refetch={refetch}
                  confirmModalOpen={confirmModalOpen}
                  setConfirmModalOpen={setConfirmModalOpen}
                />
                <HistoriesOrder histories={order.data.histories} />
              </div>
              <div className="w-full lg:w-1/2 flex flex-col gap-6">
                <OrderSummary
                  order={order.data.order}
                  items={order.data.items}
                  showPaymentModal={showPaymentModal}
                  setShowPaymentModal={setShowPaymentModal}
                  refetch={refetch}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}