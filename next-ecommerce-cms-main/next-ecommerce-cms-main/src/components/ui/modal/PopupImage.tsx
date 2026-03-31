import React, { useEffect } from "react";
import Image from "next/image";
import { FaTimes } from "react-icons/fa";
import { createPortal } from "react-dom";

interface PopupImageProps {
    visible: boolean;
    onClose: () => void;
    imageUrl: string;
    alt?: string;
    width?: number;
    height?: number;
}

const PopupImage: React.FC<PopupImageProps> = ({
    visible,
    onClose,
    imageUrl,
    alt = "Image",
}) => {
    useEffect(() => {
        if (!visible) return;
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleEsc);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", handleEsc);
            document.body.style.overflow = "";
        };
    }, [visible, onClose]);

    if (!visible) return null;

    const content = (
        <div
            className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-md z-[9999]"
            onClick={onClose}
        >
            <div
                className="relative w-[90vw] h-[90vh] max-w-[1200px] max-h-[900px]"
                onClick={(e) => e.stopPropagation()}
            >
                <Image
                    src={imageUrl}
                    alt={alt}
                    fill
                    className="object-contain drop-shadow-2xl"
                    sizes="90vw"
                />
                <button
                    className="absolute -top-3 -right-3 bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full p-2 shadow-lg transition-all duration-200 z-10"
                    onClick={onClose}
                    type="button"
                >
                    <FaTimes className="w-5 h-5" />
                </button>
            </div>
        </div>
    );

    if (typeof document !== "undefined") {
        return createPortal(content, document.body);
    }

    return content;
};

export default PopupImage;
