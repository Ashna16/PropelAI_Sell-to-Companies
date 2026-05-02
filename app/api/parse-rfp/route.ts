import { NextRequest, NextResponse } from "next/server";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PDFParse } = require("pdf-parse");

/**
 * Production: RunPod serverless endpoint processes 200-page PDFs in parallel,
 * generates embeddings for semantic search, handles 10,000 concurrent RFPs
 * during procurement season.
 */

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const FAST_PAGE_LIMIT = 35;

async function extractPdfText(
  data: ArrayBuffer,
  mode: "auto" | "fast" | "full" = "auto"
) {
  const parser = new PDFParse({ data });
  const info = await parser.getInfo();
  const totalPages = info.total || 1;
  const shouldUseFastMode =
    mode === "fast" || (mode === "auto" && totalPages > FAST_PAGE_LIMIT);
  const parsedPages = shouldUseFastMode
    ? Math.min(totalPages, FAST_PAGE_LIMIT)
    : totalPages;
  const textResult = shouldUseFastMode
    ? await parser.getText({ first: parsedPages })
    : await parser.getText();

  const fullText = textResult.text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  await parser.destroy().catch(() => {});

  return {
    fullText,
    totalPages,
    parsedPages,
    fastModeApplied: parsedPages < totalPages,
  };
}

function splitIntoSections(fullText: string): string[] {
  const normalized = fullText.replace(/\r\n/g, "\n").trim();
  const blocks = normalized
    .split(/\n(?=(SECTION|Section|[0-9]+\.)\s)/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (blocks.length >= 3) {
    return blocks.slice(0, 20);
  }

  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
  return paragraphs.slice(0, 20);
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let fullText = "";
    let pageCount = 1;
    const statusTimeline = [
      { status: "processing", message: "RunPod: Spinning up GPU..." },
      { status: "processing", message: "RunPod: Extracting text..." },
    ];

    if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        rawText?: string;
        text?: string;
        pdfUrl?: string;
        parseMode?: "auto" | "fast" | "full";
      };

      if (body.pdfUrl) {
        const remoteRes = await fetch(body.pdfUrl);
        if (!remoteRes.ok) {
          return NextResponse.json(
            { error: `Unable to fetch demo PDF (${remoteRes.status}).` },
            { status: 400 }
          );
        }
        const arrayBuffer = await remoteRes.arrayBuffer();
        const extracted = await extractPdfText(
          arrayBuffer,
          body.parseMode || "auto"
        );
        fullText = extracted.fullText;
        pageCount = extracted.totalPages;
        const sections = splitIntoSections(fullText);
        await wait(1500);
        return NextResponse.json({
          status: "complete",
          message: extracted.fastModeApplied
            ? `RunPod: Fast extraction complete (${extracted.parsedPages}/${extracted.totalPages} pages parsed).`
            : "RunPod: Extraction complete.",
          statusTimeline: [
            ...statusTimeline,
            { status: "complete", message: "RunPod: Sections ready." },
          ],
          sections,
          fullText,
          pageCount: extracted.totalPages,
          pages: extracted.totalPages,
          parsedPages: extracted.parsedPages,
          fastModeApplied: extracted.fastModeApplied,
        });
      } else {
        const inputText = body.rawText ?? body.text ?? "";
        if (!inputText.trim()) {
          return NextResponse.json(
            { error: "Provide rawText/text/pdfUrl in JSON or upload a PDF file." },
            { status: 400 }
          );
        }
        fullText = inputText.trim();
        pageCount = Math.max(1, Math.ceil(fullText.length / 4000));
      }
    } else {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const parseMode = (formData.get("parseMode") as string | null) || "auto";

      if (!file) {
        return NextResponse.json(
          { error: "No file provided. Upload a PDF or send raw text JSON." },
          { status: 400 }
        );
      }

      if (file.type !== "application/pdf") {
        return NextResponse.json(
          { error: "Only PDF files are supported for file uploads." },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const extracted = await extractPdfText(
        arrayBuffer,
        parseMode === "fast" || parseMode === "full" ? parseMode : "auto"
      );
      fullText = extracted.fullText;
      pageCount = extracted.totalPages;
      const sections = splitIntoSections(fullText);
      await wait(1500);
      return NextResponse.json({
        status: "complete",
        message: extracted.fastModeApplied
          ? `RunPod: Fast extraction complete (${extracted.parsedPages}/${extracted.totalPages} pages parsed).`
          : "RunPod: Extraction complete.",
        statusTimeline: [
          ...statusTimeline,
          { status: "complete", message: "RunPod: Sections ready." },
        ],
        sections,
        fullText,
        pageCount: extracted.totalPages,
        pages: extracted.totalPages,
        parsedPages: extracted.parsedPages,
        fastModeApplied: extracted.fastModeApplied,
      });
    }

    if (!fullText || fullText.length < 40) {
      return NextResponse.json(
        {
          error:
            "Could not extract meaningful text. Try a text-based PDF or provide raw text.",
        },
        { status: 422 }
      );
    }

    // Mock RunPod processing delay for demo.
    await wait(1500);
    const sections = splitIntoSections(fullText);
    return NextResponse.json({
      status: "complete",
      message: "RunPod: Extraction complete.",
      statusTimeline: [
        ...statusTimeline,
        { status: "complete", message: "RunPod: Sections ready." },
      ],
      sections,
      fullText,
      pageCount,
      pages: pageCount,
    });
  } catch (err) {
    console.error("PDF parse error:", err);
    return NextResponse.json(
      { error: "Failed to parse PDF. Please try again." },
      { status: 500 }
    );
  }
}

