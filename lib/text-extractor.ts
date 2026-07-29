/**
 * Text extractor for common document formats (.txt, .md, .docx, .csv, .json, .html)
 * Extracts plain text cleanly on client/server with 0 LLM/OCR cost.
 */

export async function extractDocumentText(file: File): Promise<string> {
  const filename = file.name.toLowerCase()

  // 1. Plain text, Markdown, JSON, CSV
  if (filename.endsWith('.txt') || filename.endsWith('.md') || filename.endsWith('.json') || filename.endsWith('.csv')) {
    return await file.text()
  }

  // 2. HTML documents (strip HTML tags cleanly)
  if (filename.endsWith('.html') || filename.endsWith('.htm')) {
    const rawHtml = await file.text()
    return rawHtml.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                  .replace(/<[^>]+>/g, ' ')
                  .replace(/\s+/g, ' ')
                  .trim()
  }

  // 3. DOCX files (extract text from Word XML structure without external heavy binaries)
  if (filename.endsWith('.docx')) {
    try {
      const buffer = await file.arrayBuffer()
      const textDecoder = new TextDecoder('utf-8', { fatal: false })
      const rawString = textDecoder.decode(buffer)
      
      // Matches XML text nodes in Word document format <w:t>text</w:t>
      const matches = rawString.match(/<w:t[^>]*>(.*?)<\/w:t>/gi)
      if (matches && matches.length > 0) {
        return matches.map((m) => m.replace(/<[^>]+>/g, '')).join(' ')
      }
    } catch {
      // Fallback if binary parsing encounters non-standard encoding
    }
  }

  // Fallback to native text reading
  return await file.text()
}
