import { useState } from "react";
import ModalBox from "./ModalBox";
import { useForgotPassword } from "@/satelite/services/authService";
import FormField from "../ui/forms/FormField";
import { toast } from "react-toastify";
import { useTranslations } from "next-intl";

type ForgotPasswordRequestModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function ForgotPasswordRequestModal({
    isOpen,
    onClose,
}: ForgotPasswordRequestModalProps) {
    const t = useTranslations("forgotPassword");
    const [email, setEmail] = useState("");

    const { mutate: forgotPassword, isPending } = useForgotPassword();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;

        if (!/\S+@\S+\.\S+/.test(email)) {
            toast.error(t("invalidEmail"));
            return;
        }

        forgotPassword(
            { email: email.trim() },
            {
                onSettled: () => {
                    toast.success(t("successMessage"));
                    setEmail("");
                    handleClose();
                }
            }
        );
    };

    const handleClose = () => {
        if (isPending) return;
        setEmail("");
        onClose();
    }

    return (
        <ModalBox isOpen={isOpen} onClose={handleClose}>
            {/* Header */}
            <ModalBox.Header>
                <h2 className="text-lg font-bold">{t("title")}</h2>
            </ModalBox.Header>

            {/* Body */}
            <ModalBox.Body>
                <div className="space-y-4 max-h-screen overflow-y-auto px-2 py-4">
                    <p className="text-gray-600 mb-4 text-center">
                        {t("description")}
                    </p>

                    <FormField
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("emailPlaceholder")}
                    />
                </div>
            </ModalBox.Body>

            {/* Footer */}
            <ModalBox.Footer>
                <button
                    onClick={handleSubmit}
                    disabled={isPending || !email.trim()}
                    className="relative flex items-center justify-center px-4 py-2 rounded bg-green-600 text-white font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    <span>{isPending ? t("sending") : t("sendButton")}</span>
                </button>
            </ModalBox.Footer>
        </ModalBox>
    );
}
