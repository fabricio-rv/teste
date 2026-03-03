import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ModalProps = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  downloadButton?: ReactNode; // Corrigido o nome da prop
};

export default function Modal({
  isOpen,
  onClose,
  children,
  title,
  size = "sm",
  downloadButton, // Corrigido o nome da prop
}: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-background/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            key="modal-container"
            initial={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
            transition={{ duration: 0.2 }}
            className={cn(
              "fixed left-1/2 top-1/2 z-[9999] max-h-[90dvh] w-full overflow-auto border bg-background p-6 shadow-lg sm:rounded-lg",
              {
                "max-w-lg": size === "sm",
                "max-w-2xl": size === "md",
                "max-w-4xl": size === "lg",
              },
            )}
          >
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-base font-medium">{title}</h1>
              <div className="flex items-center gap-2">
                {downloadButton}
                <button
                  className="text-gray-400 hover:text-gray-600"
                  onClick={onClose}
                  aria-label="Fechar modal"
                  type="button"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="mt-4">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
