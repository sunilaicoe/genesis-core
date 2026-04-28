import { NextRequest, NextResponse } from "next/server";

interface ExtractPDFResponse {
  success: boolean;
  text?: string;
  error?: string;
  method?: string;
}

/**
 * POST /api/extract-pdf
 * Extract text from uploaded PDF, DOC, or DOCX files
 * Supports:
 * - PDF files (text-based and scanned/image-based with OCR)
 * - DOCX files (Word documents)
 * - DOC files (legacy Word documents)
 */
export const runtime = 'nodejs';

// Extract text from PDF using pdf.js (handles Type3 fonts better)
async function extractFromPdfJs(buffer: Buffer): Promise<{ text: string | null; error?: string }> {
  try {
    console.log("[extractFromPdfJs] Attempting extraction with pdf.js...");

    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.js');

    // Set worker to use the built-in worker
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = '';

    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({
      data: buffer,
      useSystemFonts: true,  // Use system fonts for better Type3 support
      useWorkerFetch: false,
    });

    const pdfDocument = await loadingTask.promise;
    console.log("[extractFromPdfJs] PDF loaded, pages:", pdfDocument.numPages);

    let fullText = "";

    // Extract text from all pages
    for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
      try {
        const page = await pdfDocument.getPage(pageNum);
        const textContent = await page.getTextContent();

        // Extract text items preserving order
        const textItems = textContent.items;
        const pageText = textItems
          .filter((item: any) => item.str)
          .map((item: any) => {
            let str = item.str;
            // Remove excessive whitespace
            str = str.replace(/\s+/g, ' ');
            return str;
          })
          .join(' ');

        fullText += pageText + "\n";
        console.log(`[extractFromPdfJs] Page ${pageNum} extracted, length: ${pageText.length}`);
      } catch (pageError) {
        console.warn(`[extractFromPdfJs] Error extracting page ${pageNum}:`, pageError);
        // Continue with next page
      }
    }

    await pdfDocument.destroy();

    const cleanedText = fullText
      .split("\n")
      .map((line: string) => line.trim())
      .filter((line: string) => line.length > 0)
      .join("\n");

    console.log("[extractFromPdfJs] Total extracted text length:", cleanedText.length);
    console.log("[extractFromPdfJs] Text preview (first 300 chars):", cleanedText.substring(0, 300));

    if (cleanedText.length > 50) {
      console.log("[extractFromPdfJs] ✓ Successfully extracted text");
      return { text: cleanedText };
    }

    return { text: null, error: "Extracted text too short" };
  } catch (error) {
    console.error("[extractFromPdfJs] Failed:", error);
    return { text: null, error: error instanceof Error ? error.message : String(error) };
  }
}

// Extract text from PDF using pdf-parse (more reliable for complex PDFs)
async function extractFromPdfParse(buffer: Buffer): Promise<{ text: string | null; error?: string }> {
  try {
    console.log("[extractFromPdfParse] Attempting extraction with pdf-parse v2...");

    // Import pdf-parse - v2.4.5 uses a function-based API
    const pdfParse = require('pdf-parse');

    // Extract text using the pdfParse function
    const data = await pdfParse(buffer) as { text?: string; pages?: any[]; numpages?: number };

    if (!data.text || data.text.trim().length === 0) {
      console.warn("[extractFromPdfParse] No text extracted");
      return { text: null, error: "No text found in PDF" };
    }

    const cleanedText = data.text
      .split("\n")
      .map((line: string) => line.trim())
      .filter((line: string) => line.length > 0)
      .join("\n");

    console.log("[extractFromPdfParse] Extracted text length:", cleanedText.length);
    console.log("[extractFromPdfParse] Text preview (first 300 chars):", cleanedText.substring(0, 300));

    // Validate text quality
    const suspiciousPatterns = [
      /^C\s*O\s*N\s*T\s*E\s*X\s*T\s+L\s*I\s*N\s*E\s*A\s*G\s*E/i,
      /^G\s{2,}G/,
      /ctx_[a-f0-9]+/i,
    ];

    const hasSuspiciousPattern = suspiciousPatterns.some(pattern =>
      pattern.test(cleanedText.substring(0, 500))
    );

    if (hasSuspiciousPattern) {
      console.warn("[extractFromPdfParse] Detected suspicious pattern in text");
      return { text: null, error: "Text extraction quality poor" };
    }

    if (cleanedText.length > 50) {
      console.log("[extractFromPdfParse] ✓ Successfully extracted text");
      return { text: cleanedText };
    }

    return { text: null, error: "Extracted text too short" };
  } catch (error) {
    console.error("[extractFromPdfParse] Failed:", error);
    console.error("[extractFromPdfParse] Error details:", error instanceof Error ? error.message : String(error));
    console.error("[extractFromPdfParse] Stack trace:", error instanceof Error ? error.stack : "No stack trace");
    return { text: null, error: error instanceof Error ? error.message : String(error) };
  }
}

// Extract text from DOCX buffer using mammoth
async function extractFromDocx(buffer: Buffer): Promise<{ text: string | null; error?: string }> {
  try {
    console.log("[extractFromDocx] Extracting from DOCX...");

    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ buffer: buffer });

    if (!result || !result.value) {
      return { text: null, error: "No text extracted from DOCX" };
    }

    const cleanedText = result.value
      .split("\n")
      .map((line: string) => line.trim())
      .filter((line: string) => line.length > 0)
      .join("\n");

    if (cleanedText.length > 10) {
      console.log("[extractFromDocx] Successfully extracted text, length:", cleanedText.length);
      return { text: cleanedText };
    }

    return { text: null, error: "Extracted text too short" };
  } catch (error) {
    console.error("[extractFromDocx] Failed:", error);
    return { text: null, error: error instanceof Error ? error.message : String(error) };
  }
}

// Extract text from PDF using pdf2json
async function extractFromPdf2Json(buffer: Buffer): Promise<{ text: string | null; error?: string; needsOCR?: boolean }> {
  return new Promise((resolve) => {
    try {
      console.log("[extractFromPdf2Json] Attempting extraction...");

      const PDFParser = require('pdf2json');
      const parser = new PDFParser();

      let extractedText = "";

      parser.on('pdfParser_dataReady', (pdfData: any) => {
        console.log("[extractFromPdf2Json] PDF parsed successfully");

        try {
          // CRITICAL: Try multiple extraction methods
          const pages = pdfData.formImage?.Pages || pdfData.Pages || [];

          if (pages.length === 0) {
            console.warn("[extractFromPdf2Json] No pages found, trying raw text extraction...");
            // Try accessing raw text data
            if (pdfData.formImage?.RawText) {
              extractedText = pdfData.formImage.RawText;
            } else {
              resolve({ text: null, error: "No pages found in PDF", needsOCR: true });
              return;
            }
          } else {
            console.log(`[extractFromPdf2Json] Found ${pages.length} pages`);

            for (let i = 0; i < pages.length; i++) {
              const page = pages[i];
              const texts = page.Texts || [];

              if (texts.length === 0) {
                console.warn(`[extractFromPdf2Json] Page ${i + 1} has no text content, might need OCR`);
                continue;
              }

              // Sort texts by vertical position (y) then horizontal (x) to maintain reading order
              texts.sort((a: any, b: any) => {
                if (a.y !== b.y) return a.y - b.y;
                return a.x - b.x;
              });

              for (const textItem of texts) {
                if (textItem.R) {
                  for (const run of textItem.R) {
                    if (run.T) {
                      try {
                        extractedText += decodeURIComponent(run.T) + " ";
                      } catch {
                        // Fallback: some PDFs contain malformed percent-encoded sequences
                        extractedText += run.T + " ";
                      }
                    }
                  }
                } else if (textItem.T) {
                  try {
                    extractedText += decodeURIComponent(textItem.T) + " ";
                  } catch {
                    extractedText += textItem.T + " ";
                  }
                }
              }

              extractedText += "\n";
            }
          }

          const cleanedText = extractedText
            .split("\n")
            .map((line: string) => line.trim())
            .filter((line: string) => line.length > 0)
            .join("\n");

          console.log("[extractFromPdf2Json] Raw extracted text length:", cleanedText.length);
          console.log("[extractFromPdf2Json] Text preview (first 300 chars):", cleanedText.substring(0, 300));

          // CRITICAL: Check for garbage patterns BEFORE returning
          const suspiciousPatterns = [
            /^C\s*O\s*N\s*T\s*E\s*X\s*T\s+L\s*I\s*N\s*E\s*A\s*G\s*E/i,
            /^G\s{2,}G/,  // "G  G" pattern
            /ctx_[a-f0-9]+/i,  // Context IDs
          ];

          const hasSuspiciousPattern = suspiciousPatterns.some(pattern =>
            pattern.test(cleanedText.substring(0, 500))
          );

          if (hasSuspiciousPattern) {
            console.warn("[extractFromPdf2Json] Detected garbage/suspicious pattern in extracted text");
            console.warn("[extractFromPdf2Json] Pattern indicates PDF might be image-based or using special encoding");
            resolve({ text: null, error: "Text extraction quality poor - PDF may be image-based", needsOCR: true });
            return;
          }

          // Check if text is meaningful (has actual words)
          const words = cleanedText.split(/\s+/).filter((w: string) => w.length > 3);
          const meaningfulWords = words.filter((w: string) => /^[a-zA-Z]{3,}$/.test(w));
          const meaningfulRatio = meaningfulWords.length / (words.length || 1);

          console.log("[extractFromPdf2Json] Meaningful word ratio:", meaningfulRatio);

          if (meaningfulRatio < 0.15) {
            console.warn("[extractFromPdf2Json] Text has too few meaningful words, might need OCR");
            resolve({ text: null, error: "Text quality too low - may need OCR", needsOCR: true });
            return;
          }

          if (cleanedText.length > 50) {
            console.log("[extractFromPdf2Json] ✓ Successfully extracted meaningful text, length:", cleanedText.length);
            resolve({ text: cleanedText });
          } else {
            console.warn("[extractFromPdf2Json] Extracted text too short, might need OCR");
            resolve({ text: null, error: "Text too short - may need OCR", needsOCR: true });
          }
        } catch (error) {
          console.error("[extractFromPdf2Json] Error processing parsed data:", error);
          resolve({ text: null, error: error instanceof Error ? error.message : String(error) });
        }
      });

      parser.on('pdfParser_dataError', (errData: any) => {
        console.error("[extractFromPdf2Json] Parser error:", errData.parserError);
        resolve({ text: null, error: errData.parserError?.message || "PDF parsing failed" });
      });

      parser.parseBuffer(buffer);

    } catch (error) {
      console.error("[extractFromPdf2Json] Failed:", error);
      resolve({ text: null, error: error instanceof Error ? error.message : String(error) });
    }
  });
}

// Extract text from scanned PDF using OCR (Tesseract)
// Requires: canvas (npm install canvas) for image rendering
async function extractWithOCR(buffer: Buffer): Promise<{ text: string | null; error?: string }> {
  try {
    console.log("[extractWithOCR] Attempting OCR extraction...");

    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.js');
    const { createWorker } = await import('tesseract.js');

    // Set worker to use the built-in worker
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = '';

    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({ data: buffer });
    const pdfDocument = await loadingTask.promise;
    console.log("[extractWithOCR] PDF loaded for OCR, pages:", pdfDocument.numPages);

    // Initialize Tesseract worker
    const worker = await createWorker('eng', 1, {
      logger: (m: any) => {
        if (m.status === 'recognizing text') {
          console.log(`[extractWithOCR] OCR progress: ${(m.progress * 100).toFixed(0)}%`);
        }
      }
    });

    let fullText = "";
    const totalPages = pdfDocument.numPages;
    const maxPages = 5; // Limit OCR to first 5 pages for performance

    for (let pageNum = 1; pageNum <= Math.min(totalPages, maxPages); pageNum++) {
      try {
        console.log(`[extractWithOCR] Processing page ${pageNum}/${Math.min(totalPages, maxPages)}...`);

        const page = await pdfDocument.getPage(pageNum);

        // Get viewport at a higher scale for better OCR
        const scale = 2.0;
        const viewport = page.getViewport({ scale });

        // Render page to canvas (for Node.js)
        let imageData: Buffer;
        try {
          // Check if we're in Node.js environment
          if (typeof window === 'undefined') {
            // Node.js: use canvas package
            const { createCanvas } = require('canvas');
            const canvas = createCanvas(viewport.width, viewport.height);
            const context = canvas.getContext('2d');

            if (!context) {
              throw new Error('Failed to get 2D context from canvas');
            }

            // Render PDF page to canvas
            await page.render({
              canvasContext: context,
              viewport: viewport
            }).promise;

            // Get image buffer as PNG
            imageData = canvas.toBuffer('image/png');
          } else {
            // Browser: use standard canvas
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const context = canvas.getContext('2d');

            if (!context) {
              throw new Error('Failed to get 2D context from canvas');
            }

            await page.render({
              canvasContext: context,
              viewport: viewport
            }).promise;

            // Convert canvas to blob then to buffer
            const blob = await new Promise<Blob>((resolve, reject) => {
              canvas.toBlob((b) => b ? resolve(b) : reject(new Error('Failed to create blob')), 'image/png');
            });
            imageData = Buffer.from(await blob.arrayBuffer());
          }
        } catch (canvasError) {
          console.warn(`[extractWithOCR] Canvas not available for page ${pageNum}:`, canvasError);
          // Fallback: try to extract text content directly (might fail for image-only PDFs)
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .filter((item: any) => item.str)
            .map((item: any) => item.str)
            .join(' ');
          fullText += pageText + "\n";
          continue;
        }

        // Run OCR on the image buffer
        const { data: { text: pageText } } = await worker.recognize(imageData);
        fullText += pageText + "\n";
        console.log(`[extractWithOCR] Page ${pageNum} OCR complete, extracted ${pageText.length} chars`);

      } catch (pageError) {
        console.warn(`[extractWithOCR] Error processing page ${pageNum}:`, pageError);
        // Continue with next page
      }
    }

    await worker.terminate();
    await pdfDocument.destroy();

    const cleanedText = fullText
      .split("\n")
      .map((line: string) => line.trim())
      .filter((line: string) => line.length > 0)
      .join("\n");

    console.log("[extractWithOCR] Total OCR text length:", cleanedText.length);

    if (cleanedText.length > 10) {
      console.log("[extractWithOCR] Successfully extracted text with OCR");
      return { text: cleanedText };
    }

    console.warn("[extractWithOCR] OCR extracted text too short:", cleanedText.length);
    return { text: null, error: "OCR extracted text too short - PDF may be blank or have no recognizable text" };
  } catch (error) {
    console.error("[extractWithOCR] Failed:", error);
    return { text: null, error: error instanceof Error ? error.message : String(error) };
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json<ExtractPDFResponse>(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (file.size > maxSize) {
      return NextResponse.json<ExtractPDFResponse>(
        { success: false, error: "File size exceeds 10MB limit" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    console.log("[ExtractFile] Processing file:", file.name, "size:", buffer.length, "bytes", "type:", file.type);

    let result = { text: null as string | null, error: "", method: "" };

    // Route to appropriate extractor based on file type
    if (fileName.endsWith('.docx') || file.type.includes('wordprocessingml') || file.type.includes('officedocument.wordprocessingml')) {
      // DOCX file
      console.log("[ExtractFile] Detected DOCX file");
      const docxResult = await extractFromDocx(buffer);
      result = { text: docxResult.text, error: docxResult.error || "", method: "docx-mammoth" };
    } else if (fileName.endsWith('.doc') || file.type.includes('msword')) {
      // Legacy DOC file - try mammoth (limited support)
      console.log("[ExtractFile] Detected DOC file (limited support)");
      const docResult = await extractFromDocx(buffer);
      result = { text: docResult.text, error: docResult.error || "", method: "doc-mammoth" };
    } else if (fileName.endsWith('.pdf') || file.type.includes('pdf')) {
      // PDF file - try multiple extraction methods
      console.log("[ExtractFile] Detected PDF file - attempting multiple extraction methods");

      // Method 1: Try pdf.js (best for Type3 fonts and complex PDFs)
      console.log("[ExtractFile] Method 1: Trying pdf.js (handles Type3 fonts)...");
      const pdfJsResult = await extractFromPdfJs(buffer);

      if (pdfJsResult.text) {
        console.log("[ExtractFile] ✓ pdf.js succeeded!");
        result = { text: pdfJsResult.text, error: "", method: "pdf.js" };
      } else {
        console.log("[ExtractFile] ✗ pdf.js failed, trying pdf2json...");

        // Method 2: Try pdf2json
        const pdf2JsonResult = await extractFromPdf2Json(buffer);

        if (pdf2JsonResult.text) {
          console.log("[ExtractFile] ✓ pdf2json succeeded!");
          result = { text: pdf2JsonResult.text, error: "", method: "pdf2json" };
        } else if (pdf2JsonResult.needsOCR) {
          // Method 3: Try OCR for image-based PDFs
          console.log("[ExtractFile] ✗ pdf2json indicates OCR needed, trying Tesseract...");
          const ocrResult = await extractWithOCR(buffer);

          if (ocrResult.text) {
            console.log("[ExtractFile] ✓ OCR succeeded!");
            result = { text: ocrResult.text, error: "", method: "ocr-tesseract" };
          } else {
            console.log("[ExtractFile] ✗ All methods failed");
            result = {
              text: null,
              error: "Could not extract text from this PDF. Tried: pdf.js, pdf2json, and OCR.\n\nYour PDF may have:\n- Type3 custom fonts (very complex)\n- Strong encryption\n- Image-only content\n\nPlease try:\n1. Opening the PDF in a browser and copying the text manually\n2. Converting the PDF to DOCX format (Save As DOCX in Word)\n3. Using the Paste/Type Text option with the content",
              method: "all-failed"
            };
          }
        } else {
          console.log("[ExtractFile] ✗ pdf2json failed:", pdf2JsonResult.error);
          result = { text: null, error: pdf2JsonResult.error || "PDF extraction failed", method: "pdf2json-failed" };
        }
      }
    } else {
      // Unknown file type
      return NextResponse.json<ExtractPDFResponse>(
        {
          success: false,
          error: `Unsupported file type: ${file.type || 'unknown'}. Please upload PDF, DOC, or DOCX files.`,
        },
        { status: 400 }
      );
    }

    if (!result.text) {
      console.error("[ExtractFile] Extraction failed:", result.error);
      return NextResponse.json<ExtractPDFResponse>(
        {
          success: false,
          error: result.error || "Failed to extract text from file.",
        },
        { status: 400 }
      );
    }

    // CRITICAL: Validate extracted content quality
    console.log("[ExtractFile] Extracted text sample:", result.text.substring(0, 200));
    console.log("[ExtractFile] Extracted text length:", result.text.length);

    // Check for suspicious patterns that indicate garbage content
    const suspiciousPatterns = [
      /^C\s*O\s*N\s*T\s*E\s*X\s*T\s+L\s*I\s*N\s*E\s*A\s*G\s*E/i, // Weird spaced "CONTEXT LINEAGE"
      /^G\s*G\s*G\s*G/,                                   // Repeating G characters
      /■+|─+|▬+|│+/,                                     // Box drawing chars
      /^[A-Z]\s+[A-Z]\s+[A-Z]\s+[A-Z]\s+/,                // Single letters with spaces
    ];

    const hasSuspiciousPattern = suspiciousPatterns.some(pattern => pattern.test(result.text?.substring(0, 500) || ""));

    if (hasSuspiciousPattern) {
      console.error("[ExtractFile] Extracted content appears to be garbage or corrupted");
      return NextResponse.json<ExtractPDFResponse>(
        {
          success: false,
          error: "The PDF content could not be extracted properly. This PDF may be:\n" +
            "- Image-based/scanned (needs OCR)\n" +
            "- Password-protected\n" +
            "- Corrupted or in an unsupported format\n\n" +
            "Please try:\n" +
            "1. Opening the PDF and copying the text manually\n" +
            "2. Using the 'Paste/Type Text' option instead\n" +
            "3. Converting the PDF to a DOCX file first",
        },
        { status: 400 }
      );
    }

    // Additional check: verify the content has meaningful words
    const textContent = result.text || "";
    const words = textContent.split(/\s+/).filter(w => w.length > 3);
    const meaningfulWords = words.filter(w => /^[a-zA-Z]{3,}$/.test(w));
    const meaningfulRatio = meaningfulWords.length / (words.length || 1);

    if (meaningfulRatio < 0.2 && result.text.length > 100) {
      console.error("[ExtractFile] Extracted content has too few meaningful words:", meaningfulRatio);
      return NextResponse.json<ExtractPDFResponse>(
        {
          success: false,
          error: "The PDF text extraction produced poor quality results. This PDF appears to be:\n" +
            "- Image-based or scanned\n" +
            "- Using special fonts or encoding\n\n" +
            "Please use the 'Paste/Type Text' option to manually add your content.",
        },
        { status: 400 }
      );
    }

    console.log("[ExtractFile] Successfully extracted text, length:", result.text.length, "method:", result.method);
    return NextResponse.json<ExtractPDFResponse>({
      success: true,
      text: result.text,
      method: result.method,
    });

  } catch (error) {
    console.error("[ExtractFile] Error:", error);
    return NextResponse.json<ExtractPDFResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/extract-pdf
 * Returns API information
 */
export async function GET() {
  return NextResponse.json({
    name: "Document Text Extraction API",
    version: "10.0.0",
    endpoints: {
      POST: "Extract text from uploaded documents",
    },
    supportedFormats: [
      "application/pdf",
      "application/msword (.doc)",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document (.docx)"
    ],
    maxFileSize: "10MB",
    methods: [
      "PDF: pdf2json, OCR (tesseract.js) for scanned PDFs",
      "DOCX/DOC: mammoth library"
    ],
    features: [
      "PDF text extraction",
      "OCR for scanned/image-based PDFs",
      "DOCX file support",
      "DOC file support (limited)",
      "Multi-page document support"
    ],
  });
}
