"use client";

interface Props {
  onFile: (file: File) => void;
}

export default function FileUploader({ onFile }: Props) {
  return (
    <label className="cursor-pointer bg-slate-700 px-4 py-2 rounded-lg text-sm hover:bg-slate-600">
      Upload Excel
      <input
        type="file"
        accept=".xlsx,.xls"
        hidden
        onChange={(e) => e.target.files && onFile(e.target.files[0])}
      />
    </label>
  );
}
