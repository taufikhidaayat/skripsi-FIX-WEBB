"use client";

import React, { useEffect, useState, ReactNode } from "react";
import { createPortal } from "react-dom";
import { FaTimes } from "react-icons/fa";

type DetailDrawerProps = {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    size?: "default" | "lg" | "xl";
};

const sizeClasses = {
    default: "max-w-md",
    lg: "max-w-xl",
    xl: "max-w-2xl",
};

function DetailDrawer({ isOpen, onClose, children, size = "default" }: DetailDrawerProps) {
    const [mounted, setMounted] = useState(false);
    const [render, setRender] = useState(false);
    const [animateIn, setAnimateIn] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setRender(true);
            const t = setTimeout(() => setAnimateIn(true), 10);
            return () => clearTimeout(t);
        }
        setAnimateIn(false);
        const t = setTimeout(() => setRender(false), 300);
        return () => clearTimeout(t);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleEsc);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", handleEsc);
            document.body.style.overflow = "";
        };
    }, [isOpen, onClose]);

    if (!mounted || !render) return null;

    return createPortal(
        <div
            className={`fixed inset-0 z-50 transition-opacity duration-300 ${
                animateIn ? "bg-black/40 backdrop-blur-sm" : "bg-black/0"
            }`}
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className={`fixed top-0 right-0 h-full w-full ${sizeClasses[size]} bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
                    animateIn ? "translate-x-0" : "translate-x-full"
                }`}
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute top-4 right-4 z-10 w-9 h-9 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center transition"
                >
                    <FaTimes className="text-base" />
                </button>
                {children}
            </div>
        </div>,
        document.body,
    );
}

type SectionProps = {
    children: ReactNode;
    className?: string;
};

function DrawerHeader({ children, className = "" }: SectionProps) {
    return (
        <div
            className={`flex items-center px-6 py-4 pr-16 border-b border-gray-200 bg-gradient-to-r from-white to-gray-50/40 text-lg font-bold text-gray-800 ${className}`}
        >
            {children}
        </div>
    );
}
DrawerHeader.displayName = "DetailDrawer.Header";

function DrawerBody({ children, className = "" }: SectionProps) {
    return (
        <div className={`flex-1 overflow-y-auto px-6 py-5 ${className}`}>{children}</div>
    );
}
DrawerBody.displayName = "DetailDrawer.Body";

function DrawerFooter({ children, className = "" }: SectionProps) {
    return (
        <div
            className={`px-6 py-4 border-t border-gray-200 bg-gray-50/60 grid ${
                React.Children.count(children) > 1 ? "grid-cols-2" : "grid-cols-1"
            } gap-3 ${className}`}
        >
            {children}
        </div>
    );
}
DrawerFooter.displayName = "DetailDrawer.Footer";

DetailDrawer.Header = DrawerHeader;
DetailDrawer.Body = DrawerBody;
DetailDrawer.Footer = DrawerFooter;

export default DetailDrawer;
