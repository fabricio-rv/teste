type Props = {
  handleClick: () => void;
  fileName: string;
};

export function PdfFile({ handleClick, fileName }: Props) {
  return (
    <button
      type="button"
      className="w-58 h-16 bg-white rounded-lg border border-gray-600 hover:border-gray-300 flex items-center px-3 gap-2 cursor-pointer transition-colors"
      onClick={handleClick}
    >
      <span className="text-xs bg-red-500 text-white font-bold rounded py-1 px-2 flex-shrink-0">
        PDF
      </span>
      <span className="text-xs text-gray-800 truncate text-left">{fileName}</span>
    </button>
  );
}
