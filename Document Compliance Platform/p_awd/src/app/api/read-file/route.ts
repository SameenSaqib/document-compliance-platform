import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const uploaded = formData.get("file");

    if (!(uploaded instanceof File)) {
      return NextResponse.json({ error: "Please upload a file." }, { status: 400 });
    }

    if (uploaded.size === 0) {
      return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
    }

    if (uploaded.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: "Please upload a file smaller than 20 MB." }, { status: 400 });
    }

    const extension = uploaded.name.toLowerCase().split(".").pop();
    const buffer = Buffer.from(await uploaded.arrayBuffer());
    let text = "";

    if (extension === "csv") {
      text = buffer.toString("utf8").replace(/^\uFEFF/, "");
    } else if (extension === "pdf") {
      // pdf-parse extracts selectable text from PDF files; it does not perform OCR.
      const pdfParse = require("pdf-parse") as (input: Buffer) => Promise<{ text: string }>;
      const pdf = await pdfParse(buffer);
      text = pdf.text;
    } else if (extension === "docx") {
      const mammoth = require("mammoth") as {
        extractRawText: (input: { buffer: Buffer }) => Promise<{ value: string }>;
      };
      const document = await mammoth.extractRawText({ buffer });
      text = document.value;
    } else if (extension === "doc") {
      const WordExtractor = require("word-extractor") as new () => {
        extract: (input: Buffer) => Promise<{ getBody: () => string }>;
      };
      const extractor = new WordExtractor();
      const document = await extractor.extract(buffer);
      text = document.getBody();
    } else if (extension === "xls" || extension === "xlsx") {
      const XLSX = require("xlsx") as typeof import("xlsx");
      const workbook = XLSX.read(buffer, { type: "buffer" });
      text = workbook.SheetNames.map((sheetName: string) => {
        const sheet = workbook.Sheets[sheetName];
        return `Sheet: ${sheetName}\n${XLSX.utils.sheet_to_csv(sheet)}`;
      }).join("\n\n");
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Please choose Word (.doc/.docx), PDF, Excel (.xls/.xlsx), or CSV." },
        { status: 400 },
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("File reading failed:", error);
    return NextResponse.json(
      { error: "Could not read this file. Please check that it is a valid and unprotected document." },
      { status: 400 },
    );
  }
}
