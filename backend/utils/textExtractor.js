import { createRequire } from "module";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
const pdfParseModule = require("pdf-parse");

export const extractTextFromPDF = async (fileBuffer) => {
  try {
    let pdfFn = pdfParseModule;
    if (typeof pdfFn !== "function" && pdfParseModule?.default) {
      pdfFn = pdfParseModule.default;
    }
    if (typeof pdfFn !== "function" && pdfParseModule?.PDFParse) {
      const parser = new pdfParseModule.PDFParse();
      const res = await parser.parseBuffer(fileBuffer);
      return res.text ? res.text.trim() : "";
    }
    if (typeof pdfFn !== "function") {
      throw new Error("pdf-parse loader failed to resolve a valid parsing function.");
    }
    const data = await pdfFn(fileBuffer);
    return data.text ? data.text.trim() : "";
  } catch (error) {
    console.error("PDF Parsing Error:", error.message);
    throw new Error("Failed to parse PDF file: " + error.message);
  }
};

export const extractTextFromDOCX = async (fileBuffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    return result.value ? result.value.trim() : "";
  } catch (error) {
    console.error("DOCX Parsing Error:", error.message);
    throw new Error("Failed to parse DOCX file: " + error.message);
  }
};

export const extractText = async (fileBuffer, mimeType, filename) => {
  const ext = (filename || "").split(".").pop().toLowerCase();
  if (ext === "pdf" || mimeType === "application/pdf") {
    return await extractTextFromPDF(fileBuffer);
  } else if (ext === "docx" || mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return await extractTextFromDOCX(fileBuffer);
  } else {
    throw new Error("Unsupported file format. Please upload a PDF or DOCX file.");
  }
};
