"use client"

import React from "react";
import ModalBox from "@/components/ui/modal/ModalBox";
import Image from "next/image";
import { FaQrcode } from "react-icons/fa";

type ShowQrisImageModalProps = {
    isOpen: boolean;
    onClose: React.Dispatch<React.SetStateAction<boolean>>;
    url: string;
}

export default function ShowQrisImageModal({
    isOpen,
    onClose,
    url,
}: ShowQrisImageModalProps) {

    if (!isOpen) return null;

    return (
        <ModalBox isOpen={isOpen} onClose={() => onClose(false)}>
            <ModalBox.Header>
                <div className="flex items-center gap-2">
                    <FaQrcode className="text-purple-600" />
                    <h2>QRIS Image</h2>
                </div>
            </ModalBox.Header>

            <ModalBox.Body>
                <div className="text-center">
                    {url ? (
                        <Image
                            src={url}
                            alt="QRIS Payment"
                            width={800}
                            height={400}
                            className="mx-auto w-full h-auto rounded-lg"
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                            <FaQrcode className="text-5xl mb-3" />
                            <p className="text-sm">No QRIS image available</p>
                        </div>
                    )}
                </div>
            </ModalBox.Body>
        </ModalBox>
    )
}
