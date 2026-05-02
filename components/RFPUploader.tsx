"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface RFPUploaderProps {
  onRFPParsed: (text: string, fileName: string) => void;
  onLoadMock: () => void;
}

type UploadState = "idle" | "uploading" | "success" | "error";

export default function RFPUploader({ onRFPParsed, onLoadMock }: RFPUploaderProps) {
  const [state, setState] = useState<UploadState>("idle");
  const [error, setError] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [progress, setProgress] = useState<string>("");

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      if (file.type !== "application/pdf") {
        setState("error");
        setError("Only PDF files are accepted. Please upload a valid RFP document.");
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        setState("error");
        setError("File size exceeds 50MB limit.");
        return;
      }

      setState("uploading");
      setFileName(file.name);
      setError("");
      setProgress("Extracting document text...");

      try {
        const formData = new FormData();
        formData.append("file", file);

        setProgress("Parsing PDF structure...");
        const response = await fetch("/api/parse-rfp", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to parse PDF");
        }

        setProgress(`Extracted ${data.wordCount?.toLocaleString()} words across ${data.pages} pages`);

        await new Promise((r) => setTimeout(r, 600));

        setState("success");
        onRFPParsed(data.text, data.fileName || file.name);
      } catch (err) {
        setState("error");
        setError(err instanceof Error ? err.message : "Failed to process PDF.");
        setProgress("");
      }
    },
    [onRFPParsed]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: state === "uploading",
  });

  const reset = () => {
    setState("idle");
    setError("");
    setFileName("");
    setProgress("");
  };

  return (
    <div className="w-full space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded transition-all duration-200 cursor-pointer
          ${isDragActive
            ? "border-[#C9A84C] bg-[#C9A84C08]"
            : state === "error"
            ? "border-red-800 bg-red-950/20"
            : state === "success"
            ? "border-[#C9A84C]/60 bg-[#C9A84C]/5"
            : "border-[#2A2A2A] hover:border-[#C9A84C]/40 hover:bg-[#C9A84C]/3"
          }
          ${state === "uploading" ? "cursor-wait" : ""}
        `}
      >
        <input {...getInputProps()} />

        <div className="p-10 flex flex-col items-center gap-4">
          {state === "idle" && (
            <>
              <div className={`
                w-14 h-14 rounded border flex items-center justify-center transition-all duration-200
                ${isDragActive
                  ? "border-[#C9A84C] bg-[#C9A84C]/10"
                  : "border-[#2A2A2A] bg-[#111111]"
                }
              `}>
                <Upload
                  size={22}
                  className={isDragActive ? "text-[#C9A84C]" : "text-[#555555]"}
                />
              </div>
              <div className="text-center">
                <p className="text-[#E2E2E2] font-mono text-sm">
                  {isDragActive ? "Release to upload RFP" : "Drop RFP document here"}
                </p>
                <p className="text-[#555555] font-mono text-xs mt-1">
                  PDF format · Max 50MB
                </p>
              </div>
              <div className="flex items-center gap-3 text-[#333333] text-xs font-mono">
                <span>or</span>
              </div>
              <button
                type="button"
                className="px-5 py-2 border border-[#C9A84C]/40 text-[#C9A84C] font-mono text-xs hover:bg-[#C9A84C]/10 transition-colors rounded"
                onClick={(e) => e.stopPropagation()}
              >
                Browse Files
              </button>
            </>
          )}

          {state === "uploading" && (
            <>
              <div className="w-14 h-14 rounded border border-[#C9A84C]/30 bg-[#C9A84C]/5 flex items-center justify-center">
                <Loader2 size={22} className="text-[#C9A84C] animate-spin" />
              </div>
              <div className="text-center">
                <p className="text-[#E2E2E2] font-mono text-sm">{fileName}</p>
                <p className="text-[#C9A84C] font-mono text-xs mt-1 animate-pulse">
                  {progress}
                </p>
              </div>
            </>
          )}

          {state === "success" && (
            <>
              <div className="w-14 h-14 rounded border border-[#C9A84C]/50 bg-[#C9A84C]/8 flex items-center justify-center">
                <CheckCircle2 size={22} className="text-[#C9A84C]" />
              </div>
              <div className="text-center">
                <p className="text-[#E2E2E2] font-mono text-sm">{fileName}</p>
                <p className="text-[#C9A84C] font-mono text-xs mt-1">{progress}</p>
              </div>
            </>
          )}

          {state === "error" && (
            <>
              <div className="w-14 h-14 rounded border border-red-800/50 bg-red-950/20 flex items-center justify-center">
                <AlertCircle size={22} className="text-red-500" />
              </div>
              <div className="text-center">
                <p className="text-red-400 font-mono text-sm">{error}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    reset();
                  }}
                  className="text-[#555555] hover:text-[#C9A84C] font-mono text-xs mt-2 transition-colors"
                >
                  Try again →
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-[#1E1E1E]" />
        <span className="text-[#444444] font-mono text-xs">or</span>
        <div className="flex-1 h-px bg-[#1E1E1E]" />
      </div>

      {/* Mock RFP Option */}
      <button
        onClick={onLoadMock}
        className="w-full flex items-center gap-4 p-4 border border-[#1E1E1E] rounded hover:border-[#2A2A2A] hover:bg-[#0E0E0E] transition-all duration-200 group"
      >
        <div className="w-9 h-9 rounded border border-[#2A2A2A] bg-[#111111] flex items-center justify-center flex-shrink-0 group-hover:border-[#C9A84C]/30 transition-colors">
          <FileText size={16} className="text-[#444444] group-hover:text-[#C9A84C]/60 transition-colors" />
        </div>
        <div className="text-left flex-1">
          <p className="font-mono text-xs text-[#888888] group-hover:text-[#AAAAAA] transition-colors">
            Load sample Fortune 100 RFP
          </p>
          <p className="font-mono text-[11px] text-[#444444] mt-0.5">
            Meridian Financial Group · Enterprise Cybersecurity · $4.2M–$7.8M
          </p>
        </div>
        <span className="font-mono text-[11px] text-[#333333] group-hover:text-[#C9A84C]/60 transition-colors">
          Demo →
        </span>
      </button>
    </div>
  );
}
