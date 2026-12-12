"""Compare PDFs Service - Text-based diff comparison"""
import pdfplumber
import difflib

def compare_pdfs(file1_path: str, file2_path: str) -> dict:
    """Compare two PDFs and return differences."""
    text1 = extract_text(file1_path)
    text2 = extract_text(file2_path)

    lines1 = text1.splitlines()
    lines2 = text2.splitlines()

    differ = difflib.unified_diff(lines1, lines2,
                                   fromfile='Document 1',
                                   tofile='Document 2',
                                   lineterm='')
    diff_lines = list(differ)

    # Also create HTML diff
    html_differ = difflib.HtmlDiff()
    html_table = html_differ.make_table(lines1, lines2,
                                         fromdesc='Document 1',
                                         todesc='Document 2',
                                         context=True, numlines=3)

    # Summary stats
    added = sum(1 for l in diff_lines if l.startswith('+') and not l.startswith('+++'))
    removed = sum(1 for l in diff_lines if l.startswith('-') and not l.startswith('---'))

    return {
        'diff': '\n'.join(diff_lines),
        'html_diff': html_table,
        'added_lines': added,
        'removed_lines': removed,
        'text1_lines': len(lines1),
        'text2_lines': len(lines2),
        'identical': added == 0 and removed == 0
    }

def extract_text(path: str) -> str:
    """Extract text from PDF."""
    try:
        with pdfplumber.open(path) as pdf:
            parts = []
            for page in pdf.pages:
                parts.append(page.extract_text() or '')
            return '\n'.join(parts)
    except Exception:
        from pypdf import PdfReader
        reader = PdfReader(path)
        parts = []
        for page in reader.pages:
            parts.append(page.extract_text() or '')
        return '\n'.join(parts)
