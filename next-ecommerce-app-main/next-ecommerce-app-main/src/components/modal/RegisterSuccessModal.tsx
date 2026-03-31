import Link from "next/link";
import { FaCheckCircle } from "react-icons/fa";
import ModalBox from "./ModalBox";
import { useTranslations } from "next-intl";

type RegisterSuccessModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function RegisterSuccessModal({ isOpen, onClose }: RegisterSuccessModalProps) {
    const t = useTranslations("registerSuccess");

    return (
        <ModalBox isOpen={isOpen} onClose={onClose} withoutCloseButton={true}>
            <div className="flex flex-col items-center">
                <FaCheckCircle className="text-emerald-500 my-4 animate-bounce" size={64} />
                <h1 className="text-3xl font-bold mb-2 text-emerald-700 text-center">
                    {t("title")}
                </h1>
                <p className="text-gray-600 mb-6 text-center">
                    {t("desc")}
                </p>
                <Link
                    href="/login"
                    className="w-full inline-block text-center py-2 rounded-lg font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition"
                >
                    {t("login")}
                </Link>
            </div>
        </ModalBox>
    );
}