// components/modal.tsx

import { useEffect } from "react";
import { Card } from "@/components/ui/card";

interface MessagePopupProps {
  message: string;
  type: "success" | "error";
  isVisible: boolean;
  onClose: () => void;
}

export function MessagePopup({ message, type, isVisible, onClose }: MessagePopupProps) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-300">
      <Card
        className={`p-4 ${type === "success" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {type === "success" ? (
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-sm">✓</span>
              </div>
            ) : (
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-sm">✕</span>
              </div>
            )}
            <span className={type === "success" ? "text-green-800" : "text-red-800"}>
              {message}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`ml-4 ${type === "success" ? "text-green-600 hover:text-green-800" : "text-red-600 hover:text-red-800"}`}
          >
            ✕
          </button>
        </div>
      </Card>
    </div>
  );
}
