import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb, drawLine } from "pdf-lib";

interface GeneratePDFRequest {
  title: string;
  content: string;
  type: string;
}

/**
 * POST /api/generate-pdf
 * Generate a styled PDF from markdown content matching AICOE Design System
 */
export const runtime = 'nodejs';

// AICOE Design System Colors (converted to RGB 0-1 range)
const COLORS = {
  black: rgb(0, 0, 0),
  gray900: rgb(0.05, 0.05, 0.05),      // #171717
  gray500: rgb(0.4, 0.4, 0.4),          // #666666
  gray400: rgb(0.5, 0.5, 0.5),          // #808080
  gray300: rgb(0.65, 0.65, 0.65),       // #A3A3A3
  gray200: rgb(0.8, 0.8, 0.8),          // #CCCCCC
  gray100: rgb(0.9, 0.9, 0.9),          // #E5E5E5
  gray50: rgb(0.96, 0.96, 0.96),        // #F5F5F5
  white: rgb(1, 1, 1),
  blue: rgb(0, 0.4, 1),                 // #0066FF
};

interface ParsedSection {
  type: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'ul' | 'ol' | 'blockquote' | 'code' | 'hr' | 'table' | 'text';
  content: string;
  items?: string[];
  language?: string;
  rows?: string[][];
}

// Truncate very long lines to prevent PDF generation issues
function safeTruncateLine(line: string, maxLen: number = 500): string {
  if (line.length <= maxLen) return line;
  return line.substring(0, maxLen) + '...';
}

// Parse markdown into structured sections
function parseMarkdown(markdown: string): ParsedSection[] {
  const sections: ParsedSection[] = [];
  
  // Sanitize the entire markdown content first to remove problematic Unicode characters
  const sanitizedMarkdown = sanitizeForPdf(markdown);
  
  // Safety check: limit total lines to prevent memory issues
  const maxLines = 5000;
  const allLines = sanitizedMarkdown.split('\n');
  const lines = allLines.slice(0, maxLines);
  
  if (allLines.length > maxLines) {
    console.warn(`[parseMarkdown] Truncated from ${allLines.length} to ${maxLines} lines`);
  }
  
  let i = 0;
  let inCodeBlock = false;
  let codeContent = '';
  let codeLang = '';
  let inTable = false;
  let tableRows: string[][] = [];

  while (i < lines.length) {
    // Truncate very long lines to prevent issues
    let line = safeTruncateLine(lines[i], 1000);
    
    // Code blocks
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
        codeContent = '';
      } else {
        sections.push({ type: 'code', content: codeContent.trim(), language: codeLang });
        inCodeBlock = false;
      }
      i++;
      continue;
    }
    
    if (inCodeBlock) {
      codeContent += line + '\n';
      i++;
      continue;
    }
    
    // Tables
    if (line.includes('|') && !line.startsWith('#')) {
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      // Skip separator rows
      if (!line.match(/^\|[\s\-:|]+\|$/)) {
        const cells = line.split('|').map(c => c.trim()).filter(c => c);
        if (cells.length > 0) {
          tableRows.push(cells);
        }
      }
      i++;
      continue;
    } else if (inTable) {
      sections.push({ type: 'table', content: '', rows: tableRows });
      inTable = false;
      tableRows = [];
    }
    
    // Horizontal rule
    if (line.match(/^(---+|\*\*\*+|___+)$/)) {
      sections.push({ type: 'hr', content: '' });
      i++;
      continue;
    }
    
    // Headings
    if (line.startsWith('#### ')) {
      sections.push({ type: 'h4', content: line.slice(5).trim() });
      i++;
      continue;
    }
    if (line.startsWith('### ')) {
      sections.push({ type: 'h3', content: line.slice(4).trim() });
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      sections.push({ type: 'h2', content: line.slice(3).trim() });
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      sections.push({ type: 'h1', content: line.slice(2).trim() });
      i++;
      continue;
    }
    
    // Blockquote
    if (line.startsWith('> ')) {
      sections.push({ type: 'blockquote', content: line.slice(2).trim() });
      i++;
      continue;
    }
    
    // Lists
    if (line.match(/^(\*|-|\+)\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^(\*|-|\+)\s+/)) {
        items.push(lines[i].replace(/^(\*|-|\+)\s+/, '').trim());
        i++;
      }
      sections.push({ type: 'ul', content: '', items });
      continue;
    }
    
    if (line.match(/^\d+\.\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\d+\.\s+/)) {
        items.push(lines[i].replace(/^\d+\.\s+/, '').trim());
        i++;
      }
      sections.push({ type: 'ol', content: '', items });
      continue;
    }
    
    // Paragraph
    if (line.trim()) {
      let para = line;
      i++;
      while (i < lines.length && lines[i].trim() && !lines[i].startsWith('#') && !lines[i].startsWith('*') && !lines[i].startsWith('-') && !lines[i].match(/^\d+\./) && !lines[i].startsWith('>') && !lines[i].startsWith('```')) {
        para += ' ' + lines[i].trim();
        i++;
      }
      // Clean markdown formatting
      para = cleanMarkdown(para);
      sections.push({ type: 'p', content: para });
    } else {
      i++;
    }
  }
  
  // Close any open table
  if (inTable && tableRows.length > 0) {
    sections.push({ type: 'table', content: '', rows: tableRows });
  }
  
  return sections;
}

// Sanitize content to remove Unicode characters that WinAnsi fonts can't encode
function sanitizeForPdf(text: string): string {
  // Replace common emoji/symbols with ASCII equivalents using Unicode escape sequences
  // to avoid encoding issues in the source file itself
  const replacements: Array<{ pattern: RegExp; replacement: string }> = [
    { pattern: /\u2705/g, replacement: '[OK]' },       // ✅
    { pattern: /\u274C/g, replacement: '[X]' },        // ❌
    { pattern: /\u26A0\uFE0F?/g, replacement: '[!]' }, // ⚠️ or ⚠
    { pattern: /\u2713/g, replacement: '[v]' },        // ✓
    { pattern: /\u2717/g, replacement: '[x]' },        // ✗
    { pattern: /\u2192/g, replacement: '->' },         // →
    { pattern: /\u2190/g, replacement: '<-' },         // ←
    { pattern: /\u2194/g, replacement: '<->' },        // ↔
    { pattern: /\u2022/g, replacement: '-' },          // •
    { pattern: /\u00B7/g, replacement: '-' },          // ·
    { pattern: /\u2026/g, replacement: '...' },        // …
    { pattern: /\u201C/g, replacement: '"' },          // "
    { pattern: /\u201D/g, replacement: '"' },          // "
    { pattern: /\u2018/g, replacement: "'" },          // '
    { pattern: /\u2019/g, replacement: "'" },          // '
    { pattern: /\u2014/g, replacement: '--' },         // —
    { pattern: /\u2013/g, replacement: '-' },          // -
    { pattern: /\u20AC/g, replacement: 'EUR' },        // €
    { pattern: /\u00A3/g, replacement: 'GBP' },        // £
    { pattern: /\u00A5/g, replacement: 'JPY' },        // ¥
    { pattern: /\u00A9/g, replacement: '(c)' },        // ©
    { pattern: /\u00AE/g, replacement: '(R)' },        // ®
    { pattern: /\u2122/g, replacement: '(TM)' },      // ™
    { pattern: /\u00B0/g, replacement: ' deg' },       // °
    { pattern: /\u00B1/g, replacement: '+/-' },        // ±
    { pattern: /\u00D7/g, replacement: 'x' },          // ×
    { pattern: /\u00F7/g, replacement: '/' },          // ÷
    { pattern: /\u2264/g, replacement: '<=' },         // ≤
    { pattern: /\u2265/g, replacement: '>=' },         // ≥
    { pattern: /\u2260/g, replacement: '!=' },         // ≠
    { pattern: /\u2248/g, replacement: '~=' },         // ≈
    { pattern: /\u221E/g, replacement: 'infinity' },   // ∞
    { pattern: /\u2191/g, replacement: '^' },          // ↑
    { pattern: /\u2193/g, replacement: 'v' },          // ↓
  ];
  
  let result = text;
  for (const { pattern, replacement } of replacements) {
    result = result.replace(pattern, replacement);
  }
  
  // Remove any remaining non-ASCII characters that WinAnsi can't handle
  // Keep newlines, tabs, and standard printable ASCII range + extended ASCII
  result = result.replace(/[^\x00-\xFF]/g, (char) => {
    // Try to get a reasonable ASCII fallback
    const code = char.charCodeAt(0);
    if (code >= 0x2000 && code <= 0x206F) return ' '; // Various spaces
    if (code >= 0x2100 && code <= 0x214F) return ''; // Letterlike symbols
    if (code >= 0x2190 && code <= 0x21FF) return '->'; // Arrows
    if (code >= 0x2200 && code <= 0x22FF) return ''; // Math operators
    if (code >= 0x2300 && code <= 0x23FF) return ''; // Misc technical
    if (code >= 0x2500 && code <= 0x257F) return '|'; // Box drawing
    if (code >= 0x25A0 && code <= 0x25FF) return '*'; // Geometric shapes
    if (code >= 0x2600 && code <= 0x26FF) return ''; // Misc symbols
    if (code >= 0x2700 && code <= 0x27BF) return ''; // Dingbats
    return '?';
  });
  
  return result;
}

// Clean markdown formatting from text
function cleanMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')  // Bold
    .replace(/\*([^*]+)\*/g, '$1')       // Italic
    .replace(/__([^_]+)__/g, '$1')       // Bold
    .replace(/_([^_]+)_/g, '$1')         // Italic
    .replace(/`([^`]+)`/g, '$1')         // Inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');  // Links
}

function wordWrap(text: string, maxChars: number): string[] {
  const result: string[] = [];
  const words = text.split(/\s+/);
  let currentLine = '';
  
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (testLine.length > maxChars && currentLine) {
      result.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) result.push(currentLine);
  return result;
}

async function generatePDF(title: string, content: string, type: string): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  
  // Embed fonts
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const monoFont = await pdfDoc.embedFont(StandardFonts.Courier);
  
  // Page settings
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 54;
  const contentWidth = pageWidth - (margin * 2);
  
  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  
  const addNewPage = () => {
    currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  };
  
  const checkSpace = (needed: number) => {
    if (y - needed < margin + 40) {
      addNewPage();
    }
  };
  
  // Draw title page with AICOE styling
  // Type label (uppercase, small, gray)
  const typeLabel = type.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).toUpperCase();
  currentPage.drawText(typeLabel, {
    x: margin,
    y: y,
    size: 10,
    font: boldFont,
    color: COLORS.gray500,
  });
  y -= 25;
  
  // Main title (large, black, left border)
  const displayTitle = title || type || 'Document';
  currentPage.drawLine({
    start: { x: margin, y: y },
    end: { x: margin, y: y - 35 },
    thickness: 3,
    color: COLORS.black,
  });
  
  // Word wrap title if needed
  const titleLines = wordWrap(displayTitle, 50);
  for (const titleLine of titleLines.slice(0, 2)) {
    currentPage.drawText(titleLine, {
      x: margin + 15,
      y: y - (titleLines.indexOf(titleLine) * 22),
      size: 28,
      font: regularFont,
      color: COLORS.black,
    });
  }
  y -= Math.max(titleLines.length, 1) * 22 + 15;
  
  // Separator line
  currentPage.drawLine({
    start: { x: margin, y: y },
    end: { x: pageWidth - margin, y: y },
    thickness: 1,
    color: COLORS.gray200,
  });
  y -= 30;
  
  // Parse markdown content
  const sections = parseMarkdown(content);
  
  // Render each section
  for (const section of sections) {
    switch (section.type) {
      case 'h1': {
        checkSpace(60);
        // Left border
        currentPage.drawLine({
          start: { x: margin, y: y + 5 },
          end: { x: margin, y: y - 30 },
          thickness: 3,
          color: COLORS.black,
        });
        const h1Lines = wordWrap(section.content, 40);
        for (const line of h1Lines.slice(0, 2)) {
          currentPage.drawText(line, {
            x: margin + 15,
            y: y - (h1Lines.indexOf(line) * 24),
            size: 24,
            font: regularFont,
            color: COLORS.black,
          });
        }
        y -= Math.max(h1Lines.length, 1) * 24 + 20;
        break;
      }
      
      case 'h2': {
        checkSpace(50);
        y -= 10;
        // Small square icon + uppercase text
        currentPage.drawRectangle({
          x: margin,
          y: y - 8,
          width: 8,
          height: 8,
          color: COLORS.black,
        });
        const h2Text = section.content.toUpperCase();
        const h2Lines = wordWrap(h2Text, 60);
        currentPage.drawText(h2Lines[0], {
          x: margin + 15,
          y: y - 5,
          size: 11,
          font: boldFont,
          color: COLORS.gray500,
        });
        y -= 20;
        // Underline
        currentPage.drawLine({
          start: { x: margin, y: y },
          end: { x: pageWidth - margin, y: y },
          thickness: 1,
          color: COLORS.gray200,
        });
        y -= 20;
        break;
      }
      
      case 'h3': {
        checkSpace(40);
        // Left border
        currentPage.drawLine({
          start: { x: margin, y: y + 3 },
          end: { x: margin, y: y - 15 },
          thickness: 2,
          color: COLORS.gray300,
        });
        const h3Lines = wordWrap(section.content, 55);
        currentPage.drawText(h3Lines[0], {
          x: margin + 12,
          y: y - 3,
          size: 14,
          font: boldFont,
          color: COLORS.black,
        });
        y -= 28;
        break;
      }
      
      case 'h4': {
        checkSpace(35);
        const h4Text = section.content.toUpperCase();
        currentPage.drawText(h4Text, {
          x: margin,
          y: y - 3,
          size: 12,
          font: boldFont,
          color: COLORS.gray500,
        });
        y -= 22;
        break;
      }
      
      case 'p': {
        const lines = wordWrap(section.content, 80);
        for (const line of lines) {
          checkSpace(18);
          currentPage.drawText(line, {
            x: margin,
            y: y,
            size: 11,
            font: regularFont,
            color: COLORS.gray900,
          });
          y -= 16;
        }
        y -= 8;
        break;
      }
      
      case 'ul':
      case 'ol': {
        checkSpace(30);
        // Draw background box
        const listHeight = (section.items?.length || 0) * 18 + 20;
        currentPage.drawRectangle({
          x: margin,
          y: y - listHeight,
          width: contentWidth,
          height: listHeight,
          color: COLORS.gray50,
        });
        // Left border
        currentPage.drawLine({
          start: { x: margin, y: y },
          end: { x: margin, y: y - listHeight },
          thickness: 3,
          color: COLORS.gray300,
        });
        
        y -= 12;
        const items = section.items || [];
        for (let idx = 0; idx < items.length; idx++) {
          const item = items[idx];
          const bullet = section.type === 'ol' ? `${idx + 1}.` : '•';
          
          // Small bullet
          if (section.type === 'ul') {
            currentPage.drawRectangle({
              x: margin + 15,
              y: y - 3,
              width: 4,
              height: 4,
              color: COLORS.black,
            });
          }
          
          const lines = wordWrap(item, 70);
          for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
            checkSpace(16);
            const prefix = lineIdx === 0 ? (section.type === 'ol' ? bullet + ' ' : '') : '    ';
            currentPage.drawText(prefix + lines[lineIdx], {
              x: margin + (section.type === 'ul' ? 25 : 15),
              y: y,
              size: 10,
              font: regularFont,
              color: COLORS.gray900,
            });
            y -= 15;
          }
        }
        y -= 15;
        break;
      }
      
      case 'blockquote': {
        checkSpace(40);
        // Left border (thick, black)
        currentPage.drawLine({
          start: { x: margin, y: y + 5 },
          end: { x: margin, y: y - 30 },
          thickness: 4,
          color: COLORS.black,
        });
        // Light background
        const quoteHeight = 40;
        currentPage.drawRectangle({
          x: margin,
          y: y - quoteHeight,
          width: contentWidth,
          height: quoteHeight,
          color: COLORS.gray50,
        });
        
        const lines = wordWrap(section.content, 70);
        for (const line of lines.slice(0, 2)) {
          currentPage.drawText(line, {
            x: margin + 15,
            y: y - 5 - (lines.indexOf(line) * 14),
            size: 11,
            font: italicFont,
            color: COLORS.gray500,
          });
        }
        y -= quoteHeight + 15;
        break;
      }
      
      case 'code': {
        const codeLines = section.content.split('\n');
        const codeHeight = Math.min(codeLines.length, 20) * 13 + 30;
        checkSpace(codeHeight + 30);
        
        // Code header
        currentPage.drawRectangle({
          x: margin,
          y: y - 20,
          width: contentWidth,
          height: 20,
          color: COLORS.gray900,
        });
        const langLabel = (section.language || 'CODE').toUpperCase();
        currentPage.drawText(langLabel, {
          x: margin + 10,
          y: y - 14,
          size: 9,
          font: boldFont,
          color: COLORS.gray400,
        });
        y -= 20;
        
        // Code body
        const codeBodyHeight = Math.min(codeLines.length, 20) * 13 + 15;
        currentPage.drawRectangle({
          x: margin,
          y: y - codeBodyHeight,
          width: contentWidth,
          height: codeBodyHeight,
          color: COLORS.gray900,
        });
        
        y -= 10;
        for (let i = 0; i < Math.min(codeLines.length, 20); i++) {
          const codeLine = codeLines[i].substring(0, 75);
          currentPage.drawText(codeLine, {
            x: margin + 10,
            y: y,
            size: 9,
            font: monoFont,
            color: COLORS.gray300,
          });
          y -= 13;
        }
        y -= 15;
        break;
      }
      
      case 'hr': {
        checkSpace(20);
        currentPage.drawLine({
          start: { x: margin, y: y },
          end: { x: pageWidth - margin, y: y },
          thickness: 1,
          color: COLORS.gray200,
        });
        y -= 25;
        break;
      }
      
      case 'table': {
        const rows = section.rows || [];
        if (rows.length === 0) break;
        
        const colCount = Math.max(...rows.map(r => r.length));
        const colWidth = Math.min(100, contentWidth / colCount);
        const tableHeight = rows.length * 22 + 15;
        
        checkSpace(tableHeight + 20);
        
        // Table container
        currentPage.drawRectangle({
          x: margin,
          y: y - tableHeight,
          width: colWidth * colCount,
          height: tableHeight,
          color: COLORS.white,
          borderColor: COLORS.gray200,
          borderWidth: 1,
        });
        
        // Header row
        if (rows.length > 0) {
          currentPage.drawRectangle({
            x: margin,
            y: y - 22,
            width: colWidth * colCount,
            height: 22,
            color: COLORS.gray50,
          });
          
          for (let col = 0; col < rows[0].length; col++) {
            const cellText = rows[0][col].substring(0, 20).toUpperCase();
            currentPage.drawText(cellText, {
              x: margin + col * colWidth + 8,
              y: y - 15,
              size: 9,
              font: boldFont,
              color: COLORS.gray500,
            });
          }
          y -= 22;
        }
        
        // Data rows
        for (let row = 1; row < rows.length; row++) {
          for (let col = 0; col < rows[row].length; col++) {
            const cellText = rows[row][col].substring(0, 25);
            currentPage.drawText(cellText, {
              x: margin + col * colWidth + 8,
              y: y - 15,
              size: 10,
              font: regularFont,
              color: COLORS.gray900,
            });
          }
          // Row line
          currentPage.drawLine({
            start: { x: margin, y: y - 22 },
            end: { x: margin + colWidth * colCount, y: y - 22 },
            thickness: 0.5,
            color: COLORS.gray100,
          });
          y -= 22;
        }
        y -= 15;
        break;
      }
    }
  }
  
  // Add footer to all pages
  const pages = pdfDoc.getPages();
  const timestamp = new Date().toISOString().split('T')[0];
  
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    
    // Footer line
    page.drawLine({
      start: { x: margin, y: 35 },
      end: { x: pageWidth - margin, y: 35 },
      thickness: 0.5,
      color: COLORS.gray200,
    });
    
    // Footer text
    const footerLeft = 'Generated by Genesis AI · AICOE Design System';
    const footerRight = `Page ${i + 1} of ${pages.length}`;
    
    page.drawText(footerLeft, {
      x: margin,
      y: 22,
      size: 8,
      font: regularFont,
      color: COLORS.gray400,
    });
    
    page.drawText(footerRight, {
      x: pageWidth - margin - 60,
      y: 22,
      size: 8,
      font: regularFont,
      color: COLORS.gray400,
    });
  }
  
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as GeneratePDFRequest;
    
    if (!body.content) {
      return NextResponse.json(
        { success: false, error: "No content provided" },
        { status: 400 }
      );
    }
    
    // Increased limit to handle larger documents
    if (body.content.length > 1000000) {
      return NextResponse.json(
        { success: false, error: "Content too large. Maximum 1MB allowed." },
        { status: 400 }
      );
    }
    
    // Handle special content types that might not be markdown
    let processedContent = body.content;
    const type = body.type || 'document';
    
    // Helper to convert XML to Markdown (same as in lib/utils.ts)
    const convertXmlToMarkdown = (xmlContent: string, docType: 'useCases' | 'uiFlows', docTitle: string): string => {
      const stripXmlFences = (s: string) => s.replace(/```xml\n?/gi, '').replace(/```/g, '').trim();
      const clean = stripXmlFences(xmlContent);
      
      const getTextContent = (xml: string, tag: string): string => {
        const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
        const match = xml.match(regex);
        if (!match) return '';
        return match[1].trim();
      };
      
      const getAttribute = (xml: string, attr: string): string => {
        const regex = new RegExp(`${attr}="([^"]*)"`, 'i');
        const match = xml.match(regex);
        return match ? match[1] : '';
      };
      
      if (docType === 'useCases') {
        let markdown = `# ${docTitle || 'Use Cases'}\n\n`;
        
        const useCaseRegex = /<use_case[^>]*>([\s\S]*?)<\/use_case>/gi;
        const useCases = clean.match(useCaseRegex) || [];
        
        let ucNum = 1;
        for (const uc of useCases) {
          const id = getAttribute(uc, 'id') || `UC${String(ucNum).padStart(3, '0')}`;
          const ucTitle = getTextContent(uc, 'title');
          const description = getTextContent(uc, 'description');
          const priority = getTextContent(uc, 'priority');
          const preconditions = getTextContent(uc, 'preconditions');
          const trigger = getTextContent(uc, 'trigger');
          const postconditions = getTextContent(uc, 'postconditions');
          const businessRules = getTextContent(uc, 'business_rules');
          const acceptanceCriteria = getTextContent(uc, 'acceptance_criteria');
          
          const actorsSection = getTextContent(uc, 'actors');
          const primaryActor = getTextContent(actorsSection, 'primary_actor');
          const secondaryActors = getTextContent(actorsSection, 'secondary_actors');
          
          const mainFlowSection = getTextContent(uc, 'main_flow');
          const stepRegex = /<step[^>]*>([\s\S]*?)<\/step>/gi;
          const steps = mainFlowSection.match(stepRegex) || [];
          
          const altFlowSection = getTextContent(uc, 'alternate_flows');
          const altFlows = altFlowSection.match(/<flow[^>]*>([\s\S]*?)<\/flow>/gi) || [];
          
          const excFlowSection = getTextContent(uc, 'exception_flows');
          const excFlows = excFlowSection.match(/<flow[^>]*>([\s\S]*?)<\/flow>/gi) || [];
          
          markdown += `---\n\n## ${id}: ${ucTitle || 'Untitled Use Case'}\n\n`;
          if (priority) markdown += `> **Priority:** ${priority}\n\n`;
          if (description) markdown += `### Description\n\n${description}\n\n`;
          
          if (primaryActor || secondaryActors) {
            markdown += `### Actors\n\n| Actor | Type |\n|-------|------|\n`;
            if (primaryActor) markdown += `| ${primaryActor} | Primary |\n`;
            if (secondaryActors) markdown += `| ${secondaryActors} | Secondary |\n`;
            markdown += '\n';
          }
          
          if (preconditions) markdown += `### Preconditions\n\n${preconditions}\n\n`;
          if (trigger) markdown += `### Trigger\n\n${trigger}\n\n`;
          
          if (steps.length > 0) {
            markdown += `### Main Flow\n\n`;
            let stepNum = 1;
            for (const step of steps) {
              const stepText = step.replace(/<step[^>]*>/i, '').replace(/<\/step>/i, '').trim();
              if (stepText) markdown += `${stepNum}. ${stepText}\n`;
              stepNum++;
            }
            markdown += '\n';
          }
          
          if (altFlows.length > 0) {
            markdown += `### Alternate Flows\n\n`;
            for (const flow of altFlows) {
              const flowId = getAttribute(flow, 'id');
              const flowText = flow.replace(/<flow[^>]*>/i, '').replace(/<\/flow>/i, '').trim();
              markdown += `- **${flowId || 'AF'}:** ${flowText}\n`;
            }
            markdown += '\n';
          }
          
          if (excFlows.length > 0) {
            markdown += `### Exception Flows\n\n`;
            for (const flow of excFlows) {
              const flowId = getAttribute(flow, 'id');
              const flowText = flow.replace(/<flow[^>]*>/i, '').replace(/<\/flow>/i, '').trim();
              markdown += `- **${flowId || 'EF'}:** ${flowText}\n`;
            }
            markdown += '\n';
          }
          
          if (postconditions) markdown += `### Postconditions\n\n${postconditions}\n\n`;
          if (businessRules) markdown += `### Business Rules\n\n${businessRules}\n\n`;
          if (acceptanceCriteria) markdown += `### Acceptance Criteria\n\n${acceptanceCriteria}\n\n`;
          
          ucNum++;
        }
        return markdown;
      }
      
      if (docType === 'uiFlows') {
        let markdown = `# ${docTitle || 'UI Flows'}\n\n`;
        
        const flowRegex = /<ui_flow[^>]*>([\s\S]*?)<\/ui_flow>/gi;
        const flows = clean.match(flowRegex) || [];
        
        let flowNum = 1;
        for (const flow of flows) {
          const id = getAttribute(flow, 'id') || `UF${String(flowNum).padStart(3, '0')}`;
          const flowName = getTextContent(flow, 'name');
          const description = getTextContent(flow, 'description');
          const userType = getTextContent(flow, 'user_type');
          const entryPoint = getTextContent(flow, 'entry_point');
          const successState = getTextContent(flow, 'success_state');
          
          const screensSection = getTextContent(flow, 'screens');
          const screenRegex = /<screen[^>]*>([\s\S]*?)<\/screen>/gi;
          const screens = screensSection.match(screenRegex) || [];
          
          const errorsSection = getTextContent(flow, 'error_states');
          const errors = errorsSection.match(/<error[^>]*>([\s\S]*?)<\/error>/gi) || [];
          
          markdown += `---\n\n## ${id}: ${flowName || 'Untitled Flow'}\n\n`;
          if (userType || entryPoint) {
            markdown += `> **User Type:** ${userType || 'N/A'}  \n`;
            markdown += `> **Entry Point:** ${entryPoint || 'N/A'}\n\n`;
          }
          if (description) markdown += `### Description\n\n${description}\n\n`;
          
          if (screens.length > 0) {
            markdown += `### Screen Sequence\n\n`;
            let screenNum = 1;
            for (const screen of screens) {
              const screenName = getTextContent(screen, 'name');
              const purpose = getTextContent(screen, 'purpose');
              
              const componentsSection = getTextContent(screen, 'components');
              const compRegex = /<component[^>]*>([\s\S]*?)<\/component>/gi;
              const components = componentsSection.match(compRegex) || [];
              
              markdown += `#### Screen ${screenNum}: ${screenName || 'Untitled'}\n\n`;
              markdown += `**Purpose:** ${purpose || 'N/A'}\n\n`;
              
              if (components.length > 0) {
                markdown += `| Component | Type | Description |\n|-----------|------|-------------|\n`;
                for (const comp of components) {
                  const compType = getAttribute(comp, 'type') || 'element';
                  const compText = comp.replace(/<component[^>]*>/i, '').replace(/<\/component>/i, '').trim();
                  markdown += `| Component | ${compType} | ${compText} |\n`;
                }
                markdown += '\n';
              }
              screenNum++;
            }
          }
          
          if (successState) markdown += `### Success State\n\n${successState}\n\n`;
          if (errors.length > 0) {
            markdown += `### Error States\n\n`;
            for (const error of errors) {
              const errorText = error.replace(/<error[^>]*>/i, '').replace(/<\/error>/i, '').trim();
              markdown += `- ${errorText}\n`;
            }
            markdown += '\n';
          }
          flowNum++;
        }
        return markdown;
      }
      
      return xmlContent;
    };
    
    // Convert XML content to Markdown for PDF generation
    if (type === 'useCases' && processedContent.includes('<use_cases')) {
      processedContent = convertXmlToMarkdown(processedContent, 'useCases', body.title || 'Use Cases');
    } else if (type === 'uiFlows' && processedContent.includes('<ui_flows')) {
      processedContent = convertXmlToMarkdown(processedContent, 'uiFlows', body.title || 'UI Flows');
    }
    
    // Convert JSON Synthetic Data to Markdown for PDF generation
    if (type === 'syntheticData' && processedContent.trim().startsWith('{')) {
      const clean = processedContent.replace(/```json\n?/gi, '').replace(/```/g, '').trim();
      
      let parsed: unknown;
      try {
        parsed = JSON.parse(clean);
      } catch {
        // If parsing fails, keep original
      }
      
      if (parsed && typeof parsed === 'object') {
        const d = parsed as Record<string, unknown>;
        const entities = (
          (d.data_entities as Array<Record<string, unknown>>) ||
          (d.entities as Array<Record<string, unknown>>) ||
          (d.tables as Array<Record<string, unknown>>) ||
          (d.datasets as Array<Record<string, unknown>>) ||
          []
        ) as Array<Record<string, unknown>>;
        
        if (entities.length > 0) {
          let markdown = `# ${body.title || 'Synthetic Data'}\n\n`;
          
          // Summary
          const totalFields = entities.reduce((sum: number, e: Record<string, unknown>) => {
            const schema = (e.schema || e.fields) as Array<unknown> | undefined;
            return sum + (schema?.length || 0);
          }, 0);
          const totalRecords = entities.reduce((sum: number, e: Record<string, unknown>) => {
            const records = (e.records || e.sample_data || e.data) as Array<unknown> | undefined;
            const count = (e.record_count as number) || records?.length || 0;
            return sum + count;
          }, 0);
          
          markdown += `## Overview\n\n`;
          markdown += `| Metric | Count |\n|--------|-------|\n`;
          markdown += `| Entities | ${entities.length} |\n`;
          markdown += `| Total Fields | ${totalFields} |\n`;
          markdown += `| Total Records | ${totalRecords} |\n\n`;
          
          // Each entity
          for (let i = 0; i < entities.length; i++) {
            const e = entities[i];
            const name = (e.entity_name || e.name || 'Unknown') as string;
            const description = e.description as string | undefined;
            const schema = (e.schema || e.fields || []) as Array<Record<string, unknown>>;
            const records = (e.records || e.sample_data || e.data || []) as Array<Record<string, unknown>>;
            
            markdown += `---\n\n## Entity ${i + 1}: ${name}\n\n`;
            if (description) markdown += `${description}\n\n`;
            
            // Metrics
            markdown += `| Fields | Records |\n|--------|----------|\n`;
            markdown += `| ${schema.length} | ${records.length} |\n\n`;
            
            // Schema
            if (schema.length > 0) {
              markdown += `### Schema\n\n`;
              markdown += `| Field | Type | Description |\n|-------|------|-------------|\n`;
              for (const f of schema) {
                const fName = (f.name || f.field_name || f.field || 'field') as string;
                const fType = (f.type || f.data_type || 'unknown') as string;
                const fDesc = (f.description || '—') as string;
                markdown += `| \`${fName}\` | \`${fType}\` | ${fDesc} |\n`;
              }
              markdown += '\n';
            }
            
            // Sample records
            if (records.length > 0) {
              markdown += `### Sample Records\n\n`;
              const headers = Object.keys(records[0] || {});
              if (headers.length > 0) {
                markdown += `| ${headers.slice(0, 5).map(h => `\`${h}\``).join(' | ')} |\n`;
                markdown += `| ${headers.slice(0, 5).map(() => '---').join(' | ')} |\n`;
                for (const record of records.slice(0, 5)) {
                  const values = headers.slice(0, 5).map(h => {
                    const val = record[h];
                    if (val === null) return '*null*';
                    if (typeof val === 'object') return '{...}';
                    return String(val).substring(0, 30);
                  });
                  markdown += `| ${values.join(' | ')} |\n`;
                }
                if (records.length > 5) {
                  markdown += `\n*Showing 5 of ${records.length} records*\n`;
                }
              }
              markdown += '\n';
            }
          }
          
          processedContent = markdown;
        } else {
          // Not synthetic data format, wrap in code block
          processedContent = `# ${body.title || 'JSON Data'}\n\n\`\`\`json\n${clean}\n\`\`\``;
        }
      }
    }
    
    // For mockup HTML content, create a text representation
    if (type === 'mockup' && processedContent.includes('<!DOCTYPE')) {
      // Extract key information from the HTML
      const titleMatch = processedContent.match(/<title[^>]*>([^<]*)<\/title>/i);
      const title = titleMatch ? titleMatch[1] : 'Interactive Mockup';
      
      // Create a readable version
      processedContent = `# ${title}\n\nThis is an interactive HTML mockup.\n\n## Overview\n\nThe full HTML source is available in the .html file included in your download.\n\n## Key Features\n\n- Interactive UI components\n- Responsive design\n- AICOE Design System styling\n\n---\n\n## HTML Source (first 3000 characters)\n\n\`\`\`html\n${processedContent.substring(0, 3000)}${processedContent.length > 3000 ? '\n... (truncated)' : ''}\n\`\`\``;
    }
    
    const pdfBuffer = await generatePDF(
      body.title || 'Document',
      processedContent,
      type
    );
    
    return NextResponse.json({
      success: true,
      pdf: pdfBuffer.toString('base64'),
      filename: `${(body.title || body.type || 'document').replace(/[^a-z0-9\-_]/gi, '_').toLowerCase()}.pdf`,
      size: pdfBuffer.length,
    });
    
  } catch (error) {
    console.error("[GeneratePDF] Error:", error);
    // Return more detailed error for debugging
    const errorMessage = error instanceof Error 
      ? `${error.message}${error.stack ? `\nStack: ${error.stack.split('\n').slice(0, 3).join('\n')}` : ''}`
      : "Failed to generate PDF";
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    name: "PDF Generation API",
    version: "2.0.0",
    description: "Generate styled PDF documents matching AICOE Design System",
    features: [
      "AICOE design system styling",
      "Headings with left borders",
      "Styled lists with backgrounds",
      "Code blocks with syntax highlighting",
      "Tables with professional styling",
      "Blockquotes with accent borders",
    ],
  });
}
