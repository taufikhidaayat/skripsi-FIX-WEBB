"use client";

import React, { useEffect, useState } from "react";
import { FaCheckCircle, FaRegCircle, FaShieldAlt } from "react-icons/fa";

interface AgreementCheckboxProps {
  status: boolean;
  onStatusChange: (newStatus: boolean) => void;
  message?: string;
}

function AgreementCheckbox({ status, onStatusChange, message }: AgreementCheckboxProps) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (status) {
      setAnimate(true);
      const timer = setTimeout(() => setAnimate(false), 400);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const defaultMessage = "Saya telah meninjau informasi pesanan dan setuju untuk melanjutkan tindakan yang dipilih.";

  return (
    <div className="my-4 mx-2">
      {/* Label hint */}
      <div className="flex items-center gap-1.5 mb-2 ml-1">
        <FaShieldAlt className="w-3 h-3 text-gray-400" />
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Konfirmasi Persetujuan</span>
      </div>

      <button
        type="button"
        onClick={() => onStatusChange(!status)}
        className={`
          group w-full flex items-start gap-4 px-5 py-4 rounded-2xl border-2
          transition-all duration-300 ease-out text-left relative overflow-hidden
          ${status
            ? "border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md shadow-blue-100"
            : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/30 hover:shadow-sm"
          }
        `}
      >
        {/* Background glow effect when checked */}
        {status && (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 pointer-events-none" />
        )}

        {/* Checkbox icon */}
        <div className={`
          relative shrink-0 mt-0.5
          transition-all duration-300 ease-out
          ${animate ? "scale-125" : "scale-100"}
        `}>
          {status ? (
            <div className="relative">
              {/* Pulse ring on check */}
              <div className={`absolute inset-0 rounded-full bg-blue-400 ${animate ? "animate-ping opacity-30" : "opacity-0"}`} />
              <FaCheckCircle className="w-6 h-6 text-blue-500 relative z-10 drop-shadow-sm" />
            </div>
          ) : (
            <FaRegCircle className="w-6 h-6 text-gray-300 group-hover:text-blue-300 transition-colors duration-300" />
          )}
        </div>

        {/* Text content */}
        <div className="flex-1 min-w-0">
          <span className={`
            text-sm leading-relaxed block transition-all duration-300
            ${status
              ? "text-blue-700 font-semibold"
              : "text-gray-600 group-hover:text-gray-700"
            }
          `}>
            {message || defaultMessage}
          </span>

          {/* Status indicator */}
          <span className={`
            inline-flex items-center gap-1.5 mt-2 text-xs font-medium
            transition-all duration-300
            ${status
              ? "text-green-600"
              : "text-gray-400"
            }
          `}>
            <span className={`
              w-1.5 h-1.5 rounded-full transition-all duration-300
              ${status ? "bg-green-500" : "bg-gray-300"}
            `} />
            {status ? "Persetujuan diberikan" : "Klik untuk menyetujui"}
          </span>
        </div>
      </button>
    </div>
  );
}

export default AgreementCheckbox;
