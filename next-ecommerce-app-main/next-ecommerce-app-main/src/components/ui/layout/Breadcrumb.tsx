import React from "react";
import Link from "next/link";
import { BiChevronRight } from "react-icons/bi";

type BreadcrumbItem = {
    label: string;
    href?: string;
};

type BreadcrumbsProps = {
    items: BreadcrumbItem[];
};

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
    return (
        <nav className="text-sm font-extrabold text-gray-600 mb-5">
            <ol className="flex items-center space-x-2">
                {items.map((item, index) => (
                    <li key={index} className="flex items-center">
                        {item.href ? (
                            <Link href={item.href} className="hover:text-green-700">
                                {item.label}
                            </Link>
                        ) : (
                            <span className="text-gray-400">{item.label}</span>
                        )}
                        {index < items.length - 1 && <BiChevronRight className="mx-2 w-4 h-4" />}
                    </li>
                ))}
            </ol>
        </nav>
    );
};
