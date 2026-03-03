import { useState } from "react";

export function usePendingBusinessDetails() {
  const [pdfUrl, setPdfUrl] = useState("");
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [currentFileName, setCurrentFileName] = useState("");

  function handleClickPdf(base64: string, fileName: string) {
    try {
      let base64Data = base64;

      if (base64.includes("base64,")) {
        base64Data = base64.split("base64,")[1];
      }

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      setPdfUrl(url);
      setCurrentFileName(fileName);
      setIsOpenModal(true);
    } catch (error) {
      console.error("Erro ao processar o PDF:", error);
      alert("Erro ao abrir o documento. Verifique se o arquivo está no formato correto.");
    }
  }

  return {
    pdfUrl,
    isOpenModal,
    setIsOpenModal,
    handleClickPdf,
    currentFileName,
  };
}
