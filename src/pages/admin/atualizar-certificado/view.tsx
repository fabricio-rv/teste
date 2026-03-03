import { AlertCircle, Eye, EyeOff, FileKey, Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAtualizarCertificadoService } from "@/services/atualizarCertificado";

export function AtualizarCertificadoView() {
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [certificatePassword, setCertificatePassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const atualizarCertificadoService = useAtualizarCertificadoService();

  const acceptedFormats = [".pfx", ".p12"];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf("."));
    if (!acceptedFormats.includes(fileExtension)) {
      alert(`Formato inválido.\n\nFormatos aceitos: ${acceptedFormats.join(", ")}`);
      setCertificateFile(null);
      setFileName("");
      setFileSize("");
      return;
    }

    setCertificateFile(file);
    setFileName(file.name);
    setFileSize(`${(file.size / 1024).toFixed(2)} KB`);
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(",")[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (!certificateFile) {
      alert("Por favor, selecione um arquivo de certificado");
      return;
    }

    if (!certificatePassword.trim()) {
      alert("Por favor, insira a senha do certificado");
      return;
    }

    const confirmUpload = window.confirm(
      `Tem certeza que deseja atualizar o certificado?\n\nArquivo: ${fileName}\nEsta operação atualizará o certificado em todo o sistema.`,
    );

    if (!confirmUpload) return;

    setIsLoading(true);

    try {
      const base64Certificate = await convertToBase64(certificateFile);
      await atualizarCertificadoService.atualizaCeriticado(base64Certificate, certificatePassword);

      alert(
        "✅ Certificado atualizado com sucesso!\n\nO sistema será atualizado com as novas credenciais.",
      );

      setCertificatePassword("");
      setCertificateFile(null);
      setFileName("");
      setFileSize("");

      const fileInput = document.getElementById("certificate-file") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido ao enviar certificado";
      alert(`❌ Erro ao atualizar certificado:\n\n${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (certificateFile || certificatePassword) {
      const confirmCancel = window.confirm(
        "Tem certeza que deseja cancelar?\n\nTodos os dados preenchidos serão perdidos.",
      );

      if (!confirmCancel) return;
    }

    setCertificateFile(null);
    setCertificatePassword("");
    setFileName("");
    setFileSize("");
    const fileInput = document.getElementById("certificate-file") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  return (
    <Card className="p-6 max-w-2xl mx-auto">
      <header className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FileKey className="h-6 w-6" />
          Atualizar Certificado Lybber
        </h2>
        <p className="text-gray-600 mt-2">
          Faça o upload do certificado digital da Lybber para atualização do sistema.
        </p>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="certificate-file" className="text-base font-medium">
            Certificado Digital
          </Label>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
            <input
              id="certificate-file"
              type="file"
              accept=".pfx,.p12"
              onChange={handleFileChange}
              className="hidden"
            />

            {certificateFile ? (
              <div className="space-y-2">
                <FileKey className="h-12 w-12 mx-auto text-green-500" />
                <p className="font-medium text-green-700">{fileName}</p>
                <p className="text-sm text-gray-500">{fileSize}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCertificateFile(null);
                    setFileName("");
                    setFileSize("");
                    const fileInput = document.getElementById(
                      "certificate-file",
                    ) as HTMLInputElement;
                    if (fileInput) fileInput.value = "";
                  }}
                >
                  Remover arquivo
                </Button>
              </div>
            ) : (
              <label htmlFor="certificate-file" className="cursor-pointer block">
                <Upload className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                <p className="font-medium mb-1">Clique para fazer upload</p>
                <p className="text-xs text-gray-400">
                  Formatos aceitos: {acceptedFormats.join(", ")}
                </p>
              </label>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="certificate-password" className="text-base font-medium">
            Senha do Certificado
          </Label>
          <div className="relative">
            <Input
              id="certificate-password"
              type={showPassword ? "text" : "password"}
              placeholder="Digite a senha do certificado"
              value={certificatePassword}
              onChange={(e) => setCertificatePassword(e.target.value)}
              className="h-12 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <p className="text-sm text-gray-500">A senha é necessária para validar o certificado.</p>
        </div>

        <Separator />

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-blue-800 mb-2">Informações importantes:</p>
              <ul className="list-disc pl-4 space-y-1 text-sm text-blue-700">
                <li>O certificado deve estar válido e não expirado</li>
                <li>Certifique-se de que a senha está correta</li>
                <li>Após o upload, o sistema será atualizado automaticamente</li>
                <li>Recomenda-se fazer essa operação fora do horário comercial</li>
                <li>Formatos aceitos: .pfx, .p12</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Button
            onClick={handleSubmit}
            disabled={!certificateFile || !certificatePassword.trim() || isLoading}
            className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"
          >
            {isLoading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                Enviando...
              </>
            ) : (
              <>Atualizar Certificado</>
            )}
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={isLoading}
            className="w-full mt-4"
          >
            Cancelar
          </Button>
        </div>
      </div>
    </Card>
  );
}
