"use client";

import { useState, useCallback, useEffect } from "react";

const STORAGE_KEY = "read_orders";
const MAX_STORED = 500;

function getStoredReadOrders(): Set<string> {
    if (typeof window === "undefined") return new Set();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return new Set();
        const arr: string[] = JSON.parse(raw);
        return new Set(arr);
    } catch {
        return new Set();
    }
}

function saveReadOrders(ids: Set<string>) {
    try {
        const arr = Array.from(ids);
        const trimmed = arr.slice(-MAX_STORED);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
        // localStorage might be full — silently fail
    }
}

export function useReadOrders() {
    const [readIds, setReadIds] = useState<Set<string>>(new Set());
    useEffect(() => {
        setReadIds(getStoredReadOrders());
    }, []);

    const markAsRead = useCallback((orderId: string | undefined) => {
        if (!orderId) return;
        setReadIds((prev) => {
            const next = new Set(prev);
            next.add(orderId);
            saveReadOrders(next);
            return next;
        });
    }, []);

    const isUnread = useCallback(
        (orderId: string | undefined): boolean => {
            if (!orderId) return false;
            // If already marked as read, it's not unread
            if (readIds.has(orderId)) return false;
            // Otherwise it's unread (never opened)
            return true;
        },
        [readIds]
    );

    return { readIds, markAsRead, isUnread };
}
