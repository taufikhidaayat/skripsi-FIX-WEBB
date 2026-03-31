import { useEffect, useState } from "react";
import { PaymentMethod } from "@/enum/paymentMethod";
import { FaQrcode, FaTruck, FaUniversity } from "react-icons/fa";
import { Order } from "@/types/order/order";
import ConfirmModal from "@/components/modal/ConfirmModal";
import { useUpdatePaymentMethod } from "@/satelite/services/orderService";
import { toast } from "react-toastify";
import { formatWaitTime } from "@/utils/formatWaitTime";
import { Payment } from "@/types/order/payment";
import Image from "next/image";
import { PaymentStatus } from "@/enum/paymentStatus";
import { FiXCircle } from "react-icons/fi";
import { useTranslations } from "next-intl";

type Props = {
  order: Order;
  payment: Payment;
  refetch: () => void;
  confirmModalOpen: boolean;
  setConfirmModalOpen: (show: boolean) => void;
};

export default function PaymentInformation({ order, payment, refetch, confirmModalOpen, setConfirmModalOpen }: Props) {
  const t = useTranslations("orderDetail.payment");

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    order.paymentMethod || PaymentMethod.COD
  );
  const [pendingMethod, setPendingMethod] = useState<PaymentMethod | null>(null);
  const [waitSeconds, setWaitSeconds] = useState(order.waitSeconds || 0);

  const isUnpaid = order.paymentStatus === PaymentStatus.UNPAID;
  const isCancelled = order.paymentStatus === PaymentStatus.CANCELLED;
  const isWaitingConfirmation = order.paymentStatus === PaymentStatus.PENDING;
  const isPaid = order.paymentStatus === PaymentStatus.CONFIRMED;

  const { mutate: updatePaymentMethod, isPending } = useUpdatePaymentMethod(order.id);

  const handleMethodChange = (method: PaymentMethod) => {
    if (method === selectedMethod) return;
    setPendingMethod(method);
    setConfirmModalOpen(true);
  };

  const handleConfirmChange = async () => {
    if (!pendingMethod) return;

    updatePaymentMethod(
      {
        paymentMethod: pendingMethod,
      },
      {
        onSuccess: () => {
          setSelectedMethod(pendingMethod);
          toast.success(t("toast.success"));
          setConfirmModalOpen(false);
          setPendingMethod(null);
          setWaitSeconds(300);
          refetch();
        },
        onError: () => {
          toast.error(t("toast.error"));
        },
      }
    );
  };

  useEffect(() => {
    if (waitSeconds <= 0) return;

    const interval = setInterval(() => {
      setWaitSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [waitSeconds]);

  const paymentMethods = [
    {
      label: t("method.cod"),
      value: PaymentMethod.COD,
      icon: <FaTruck className="w-4 h-4 text-orange-500" />,
    },
    {
      label: t("method.bankTransfer"),
      value: PaymentMethod.BANK_TRANSFER,
      icon: <FaUniversity className="w-4 h-4 text-purple-600" />,
    },
    {
      label: t("method.qris"),
      value: PaymentMethod.QRIS,
      icon: <FaQrcode className="w-4 h-4 text-pink-600" />,
    },
  ];

  return (
    <>
      <div className="p-4 sm:p-6 bg-white rounded-2xl shadow-md border space-y-6">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-green-700">{t("title")}</h2>
          <hr className="mt-2 border-gray-200" />
        </div>

        {isCancelled && (
          <div className="flex items-start gap-3 p-4 bg-red-100 border border-red-200 rounded-xl">
            <FiXCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <div className="text-sm text-red-800 space-y-1">
              <p className="font-semibold">{t("cancelledTitle")}</p>
              <p>{t("cancelledDesc")}</p>
            </div>
          </div>
        )}

        {isUnpaid && (
          <>
            {/* SELECT PAYMENT METHOD */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {paymentMethods.map((method) => {
                const isDisabled = method.value === PaymentMethod.COD || (waitSeconds > 0 && order.paymentMethodUpdateCount > 0);

                return (
                  <label
                    key={method.value}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg border w-full transition ${selectedMethod === method.value ? "border-green-600 bg-green-50" : "border-gray-300"
                      } ${isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={selectedMethod === method.value}
                      disabled={isDisabled}
                      onChange={() => handleMethodChange(method.value)}
                      className="form-radio accent-green-600"
                    />
                    {method.icon}
                    <span className="text-xs sm:text-sm font-medium text-gray-700 break-words">{method.label}</span>
                  </label>
                );
              })}
            </div>

            {/* INFO */}
            <div className="space-y-1 text-xs text-gray-500 italic">
              {order.paymentMethodUpdateCount >= 3 ? (
                <p className="text-red-600 font-semibold">
                  {t("limitInfo")}
                </p>
              ) : waitSeconds > 0 && order.paymentMethodUpdateCount > 0 ? (
                <p className="flex items-center justify-between">
                  <span>
                    {t("waitInfo", { time: formatWaitTime(waitSeconds) })}
                  </span>
                  <span className="font-semibold text-gray-600">({order.paymentMethodUpdateCount}/3)</span>
                </p>
              ) : (
                <p className="flex items-center justify-between">
                  <span>
                    {t("changeInfo")}
                  </span>
                  <span className="font-semibold text-gray-600">({order.paymentMethodUpdateCount}/3)</span>
                </p>
              )}
            </div>
          </>
        )}

        {(isWaitingConfirmation || isPaid) && payment.paymentProof && (
          <div className="space-y-4 text-center">
            <p className="text-xs sm:text-sm text-gray-600">
              {isWaitingConfirmation ? (
                <>{t("pendingConfirmation")}</>
              ) : (
                <>{t("confirmed")}</>
              )}
            </p>
            <div className="flex justify-center">
              <Image
                src={payment.paymentProof}
                alt="Payment Proof"
                width={400}
                height={600}
                className="rounded-lg border border-gray-200 shadow object-contain max-h-80"
                style={{ width: "auto", height: "auto" }}
                unoptimized
              />
            </div>
            <p className="text-xs text-gray-400 italic">{t("transactionId")}: {payment.transactionId}</p>
          </div>
        )}

        {payment.paymentStatus === PaymentStatus.CONFIRMED && !payment.transactionId && (
          <div className="space-y-4 text-center">
            <p className="text-xs sm:text-sm text-gray-600">
              {t("posPaid")}
            </p>
          </div>
        )}

        {payment.paymentStatus === PaymentStatus.REJECTED && payment.paymentProof && (
          <div className="space-y-4 text-center">
            <p className="text-xs sm:text-sm text-red-600">
              {t("rejected")}
            </p>
            <div className="flex justify-center">
              <Image
                src={payment.paymentProof}
                alt="Payment Proof"
                width={400}
                height={600}
                className="rounded-lg border border-gray-200 shadow object-contain max-h-80"
                style={{ width: "auto", height: "auto" }}
                unoptimized
              />
            </div>
            {payment.transactionId && (
              <p className="text-xs text-gray-400 italic">
                {t("transactionId")}: {payment.transactionId}
              </p>
            )}
          </div>
        )}
      </div>

      {isUnpaid && (
        <ConfirmModal
          open={confirmModalOpen}
          loading={isPending}
          title={t("confirmTitle")}
          message={t("confirmMessage")}
          onCancel={() => setConfirmModalOpen(false)}
          onConfirm={handleConfirmChange}
          confirmButtonText={t("confirmButton")}
        />
      )}
    </>
  );
}