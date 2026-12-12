#!/usr/bin/env python3
"""MyPDF - Local PDF Toolkit - FastAPI Server"""

import os
import sys
import io
import zipfile
import tempfile
import shutil
from pathlib import Path
from typing import List, Optional
import json
import base64
import time

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from starlette.requests import Request

# Set Tesseract path for Windows
TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR"
os.environ['PATH'] = TESSERACT_PATH + os.pathsep + os.environ.get('PATH', '')

app = FastAPI(title="MyPDF", description="Local PDF Toolkit")

# Mount static files
BASE_DIR = Path(__file__).resolve().parent
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

# Temp directory for processing
TEMP_DIR = BASE_DIR / "temp"
TEMP_DIR.mkdir(exist_ok=True)

def save_upload(upload: UploadFile, dest: Path):
    with open(dest, "wb") as f:
        shutil.copyfileobj(upload.file, f)

def cleanup_files(*paths):
    for p in paths:
        try:
            if isinstance(p, Path) and p.exists():
                if p.is_dir():
                    shutil.rmtree(p)
                else:
                    p.unlink()
        except Exception:
            pass

def send_file_response(file_path, filename: str, media_type: str = "application/pdf"):
    """Read file into memory and return StreamingResponse.
    This avoids the race condition where FileResponse tries to read
    after the finally block has already cleaned up the file."""
    with open(file_path, "rb") as f:
        content = f.read()
    return StreamingResponse(
        io.BytesIO(content),
        media_type=media_type,
        headers={"Content-Disposition": f"attachment; filename=\"{filename}\""}
    )

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
async def index(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


# ─── PDF Info ─────────────────────────────────────────────────────────────────

@app.post("/api/pdf-info")
async def pdf_info(file: UploadFile = File(...)):
    from services.pages import get_pdf_info
    tmp = TEMP_DIR / f"info_{file.filename}"
    try:
        save_upload(file, tmp)
        info = get_pdf_info(str(tmp))
        return JSONResponse(info)
    finally:
        cleanup_files(tmp)


# ─── Merge ────────────────────────────────────────────────────────────────────

@app.post("/api/merge")
async def merge_pdfs(files: List[UploadFile] = File(...)):
    from services.merge import merge_pdf_files
    tmp_dir = TEMP_DIR / f"merge_{os.getpid()}"
    tmp_dir.mkdir(exist_ok=True)
    input_paths = []
    try:
        for f in files:
            p = tmp_dir / f.filename
            save_upload(f, p)
            input_paths.append(str(p))
        output = str(tmp_dir / "merged.pdf")
        merge_pdf_files(input_paths, output)
        return send_file_response(output, "merged.pdf", "application/pdf")
    finally:
        cleanup_files(tmp_dir)


# ─── Split ────────────────────────────────────────────────────────────────────

@app.post("/api/split")
async def split_pdf(
    file: UploadFile = File(...),
    mode: str = Form("all"),
    ranges: str = Form(""),
    download_mode: str = Form("zip")
):
    from services.split import split_pdf_file
    ts = int(time.time() * 1000)
    tmp_dir = TEMP_DIR / f"split_{ts}"
    tmp_dir.mkdir(exist_ok=True)
    tmp_input = tmp_dir / file.filename
    try:
        save_upload(file, tmp_input)
        output_dir = tmp_dir / "output"
        output_dir.mkdir(exist_ok=True)
        split_pdf_file(str(tmp_input), str(output_dir), mode, ranges)
        pdf_files = sorted(output_dir.glob("*.pdf"))

        if download_mode == "zip":
            if len(pdf_files) == 1:
                return send_file_response(str(pdf_files[0]), pdf_files[0].name, "application/pdf")
            zip_buffer = io.BytesIO()
            with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
                for f in pdf_files:
                    zf.write(f, f.name)
            zip_buffer.seek(0)
            return StreamingResponse(
                zip_buffer,
                media_type="application/zip",
                headers={"Content-Disposition": "attachment; filename=split_pages.zip"}
            )
        else:
            # Return JSON with file list for individual downloads
            file_list = []
            for f in pdf_files:
                file_list.append({"name": f.name, "id": f"{ts}/{f.name}", "size": f.stat().st_size})
            return JSONResponse({"files": file_list, "batch_id": str(ts)})
    except Exception as e:
        cleanup_files(tmp_dir)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/split/download/{batch_id}/{filename}")
async def download_split_file(batch_id: str, filename: str):
    """Download an individual split PDF file."""
    file_path = TEMP_DIR / f"split_{batch_id}" / "output" / filename
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    return send_file_response(file_path, filename, "application/pdf")

@app.delete("/api/split/cleanup/{batch_id}")
async def cleanup_split(batch_id: str):
    """Clean up split temp files."""
    tmp_dir = TEMP_DIR / f"split_{batch_id}"
    cleanup_files(tmp_dir)
    return JSONResponse({"ok": True})


# ─── Delete Pages ─────────────────────────────────────────────────────────────

@app.post("/api/delete-pages")
async def delete_pages(
    file: UploadFile = File(...),
    pages: str = Form(...)
):
    from services.pages import delete_pdf_pages
    tmp = TEMP_DIR / f"del_{file.filename}"
    out = TEMP_DIR / f"del_out_{file.filename}"
    try:
        save_upload(file, tmp)
        page_list = [int(p.strip()) for p in pages.split(",") if p.strip()]
        delete_pdf_pages(str(tmp), str(out), page_list)
        return send_file_response(out, f"modified_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Extract Pages ────────────────────────────────────────────────────────────

@app.post("/api/extract-pages")
async def extract_pages(
    file: UploadFile = File(...),
    pages: str = Form(...)
):
    from services.pages import extract_pdf_pages
    tmp = TEMP_DIR / f"ext_{file.filename}"
    out = TEMP_DIR / f"ext_out_{file.filename}"
    try:
        save_upload(file, tmp)
        page_list = [int(p.strip()) for p in pages.split(",") if p.strip()]
        extract_pdf_pages(str(tmp), str(out), page_list)
        return send_file_response(out, f"extracted_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Reorder Pages ────────────────────────────────────────────────────────────

@app.post("/api/reorder")
async def reorder_pages(
    file: UploadFile = File(...),
    order: str = Form(...)
):
    from services.pages import reorder_pdf_pages
    tmp = TEMP_DIR / f"reord_{file.filename}"
    out = TEMP_DIR / f"reord_out_{file.filename}"
    try:
        save_upload(file, tmp)
        page_order = [int(p.strip()) for p in order.split(",") if p.strip()]
        reorder_pdf_pages(str(tmp), str(out), page_order)
        return send_file_response(out, f"reordered_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Rotate Pages ─────────────────────────────────────────────────────────────

@app.post("/api/rotate")
async def rotate_pages(
    file: UploadFile = File(...),
    angle: int = Form(90),
    pages: str = Form("all")
):
    from services.pages import rotate_pdf_pages
    tmp = TEMP_DIR / f"rot_{file.filename}"
    out = TEMP_DIR / f"rot_out_{file.filename}"
    try:
        save_upload(file, tmp)
        if pages.strip().lower() == "all":
            page_list = None
        else:
            page_list = [int(p.strip()) for p in pages.split(",") if p.strip()]
        rotate_pdf_pages(str(tmp), str(out), angle, page_list)
        return send_file_response(out, f"rotated_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Compress ─────────────────────────────────────────────────────────────────

@app.post("/api/compress")
async def compress_pdf(
    file: UploadFile = File(...),
    level: str = Form("medium")
):
    from services.compress import compress_pdf_file
    tmp = TEMP_DIR / f"comp_{file.filename}"
    out = TEMP_DIR / f"comp_out_{file.filename}"
    try:
        save_upload(file, tmp)
        compress_pdf_file(str(tmp), str(out), level)
        return send_file_response(out, f"compressed_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── OCR ──────────────────────────────────────────────────────────────────────

@app.post("/api/ocr")
async def ocr_pdf(
    file: UploadFile = File(...),
    language: str = Form("eng")
):
    from services.ocr_service import ocr_pdf_file
    tmp = TEMP_DIR / f"ocr_{file.filename}"
    out = TEMP_DIR / f"ocr_out_{file.filename}"
    try:
        save_upload(file, tmp)
        ocr_pdf_file(str(tmp), str(out), language)
        return send_file_response(out, f"searchable_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Images to PDF ────────────────────────────────────────────────────────────

@app.post("/api/img-to-pdf")
async def images_to_pdf(files: List[UploadFile] = File(...)):
    from services.convert import images_to_pdf_file
    tmp_dir = TEMP_DIR / f"i2p_{os.getpid()}"
    tmp_dir.mkdir(exist_ok=True)
    try:
        img_paths = []
        for f in files:
            p = tmp_dir / f.filename
            save_upload(f, p)
            img_paths.append(str(p))
        output = str(tmp_dir / "images_combined.pdf")
        images_to_pdf_file(img_paths, output)
        return send_file_response(output, "images_combined.pdf", "application/pdf")
    finally:
        cleanup_files(tmp_dir)


# ─── PDF to Images ────────────────────────────────────────────────────────────

@app.post("/api/pdf-to-img")
async def pdf_to_images(
    file: UploadFile = File(...),
    fmt: str = Form("png"),
    dpi: int = Form(200)
):
    from services.convert import pdf_to_images_file
    tmp_dir = TEMP_DIR / f"p2i_{os.getpid()}"
    tmp_dir.mkdir(exist_ok=True)
    tmp_input = tmp_dir / file.filename
    try:
        save_upload(file, tmp_input)
        output_dir = tmp_dir / "output"
        output_dir.mkdir(exist_ok=True)
        pdf_to_images_file(str(tmp_input), str(output_dir), fmt, dpi)
        img_files = sorted(output_dir.glob(f"*.{fmt}"))
        if len(img_files) == 1:
            return send_file_response(str(img_files[0]), img_files[0].name, f"image/{fmt}")
            
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
            for f in img_files:
                zf.write(f, f.name)
        zip_buffer.seek(0)
        return StreamingResponse(
            zip_buffer,
            media_type="application/zip",
            headers={"Content-Disposition": f"attachment; filename=pdf_images.zip"}
        )
    finally:
        cleanup_files(tmp_dir)


# ─── PDF to Text ──────────────────────────────────────────────────────────────

@app.post("/api/pdf-to-text")
async def pdf_to_text(file: UploadFile = File(...)):
    from services.convert import pdf_to_text_file
    tmp = TEMP_DIR / f"txt_{file.filename}"
    try:
        save_upload(file, tmp)
        text = pdf_to_text_file(str(tmp))
        return JSONResponse({"text": text, "filename": file.filename})
    finally:
        cleanup_files(tmp)


# ─── Protect PDF ──────────────────────────────────────────────────────────────

@app.post("/api/protect")
async def protect_pdf(
    file: UploadFile = File(...),
    password: str = Form(...)
):
    from services.security import protect_pdf_file
    tmp = TEMP_DIR / f"prot_{file.filename}"
    out = TEMP_DIR / f"prot_out_{file.filename}"
    try:
        save_upload(file, tmp)
        protect_pdf_file(str(tmp), str(out), password)
        return send_file_response(out, f"protected_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Unlock PDF ───────────────────────────────────────────────────────────────

@app.post("/api/unlock")
async def unlock_pdf(
    file: UploadFile = File(...),
    password: str = Form(...)
):
    from services.security import unlock_pdf_file
    tmp = TEMP_DIR / f"unlock_{file.filename}"
    out = TEMP_DIR / f"unlock_out_{file.filename}"
    try:
        save_upload(file, tmp)
        unlock_pdf_file(str(tmp), str(out), password)
        return send_file_response(out, f"unlocked_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Watermark ────────────────────────────────────────────────────────────────

@app.post("/api/watermark")
async def add_watermark(
    file: UploadFile = File(...),
    text: str = Form(""),
    opacity: float = Form(0.3),
    position: str = Form("center"),
    font_size: int = Form(48)
):
    from services.watermark import add_watermark_to_pdf
    tmp = TEMP_DIR / f"wm_{file.filename}"
    out = TEMP_DIR / f"wm_out_{file.filename}"
    try:
        save_upload(file, tmp)
        add_watermark_to_pdf(str(tmp), str(out), text, opacity, position, font_size)
        return send_file_response(out, f"watermarked_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Page Numbers ─────────────────────────────────────────────────────────────

@app.post("/api/page-numbers")
async def add_page_numbers(
    file: UploadFile = File(...),
    position: str = Form("bottom-center"),
    start_number: int = Form(1),
    font_size: int = Form(12)
):
    from services.page_numbers import add_page_numbers_to_pdf
    tmp = TEMP_DIR / f"pn_{file.filename}"
    out = TEMP_DIR / f"pn_out_{file.filename}"
    try:
        save_upload(file, tmp)
        add_page_numbers_to_pdf(str(tmp), str(out), position, start_number, font_size)
        return send_file_response(out, f"numbered_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Metadata ─────────────────────────────────────────────────────────────────

@app.post("/api/metadata")
async def edit_metadata(
    file: UploadFile = File(...),
    title: str = Form(""),
    author: str = Form(""),
    subject: str = Form(""),
    keywords: str = Form("")
):
    from services.metadata import edit_pdf_metadata
    tmp = TEMP_DIR / f"meta_{file.filename}"
    out = TEMP_DIR / f"meta_out_{file.filename}"
    try:
        save_upload(file, tmp)
        edit_pdf_metadata(str(tmp), str(out), title, author, subject, keywords)
        return send_file_response(out, f"updated_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)

@app.post("/api/metadata/read")
async def read_metadata(file: UploadFile = File(...)):
    from services.metadata import read_pdf_metadata
    tmp = TEMP_DIR / f"rmeta_{file.filename}"
    try:
        save_upload(file, tmp)
        meta = read_pdf_metadata(str(tmp))
        return JSONResponse(meta)
    finally:
        cleanup_files(tmp)


# ─── Crop ─────────────────────────────────────────────────────────────────────

@app.post("/api/crop")
async def crop_pdf(
    file: UploadFile = File(...),
    top: float = Form(0),
    bottom: float = Form(0),
    left: float = Form(0),
    right: float = Form(0)
):
    from services.crop import crop_pdf_pages
    tmp = TEMP_DIR / f"crop_{file.filename}"
    out = TEMP_DIR / f"crop_out_{file.filename}"
    try:
        save_upload(file, tmp)
        crop_pdf_pages(str(tmp), str(out), top, bottom, left, right)
        return send_file_response(out, f"cropped_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Repair ───────────────────────────────────────────────────────────────────

@app.post("/api/repair")
async def repair_pdf(file: UploadFile = File(...)):
    from services.repair import repair_pdf_file
    tmp = TEMP_DIR / f"rep_{file.filename}"
    out = TEMP_DIR / f"rep_out_{file.filename}"
    try:
        save_upload(file, tmp)
        repair_pdf_file(str(tmp), str(out))
        return send_file_response(out, f"repaired_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── E-Sign ───────────────────────────────────────────────────────────────────

@app.post("/api/esign")
async def esign_pdf(
    file: UploadFile = File(...),
    signature_data: str = Form(""),
    signature_text: str = Form(""),
    page: int = Form(1),
    x: float = Form(100),
    y: float = Form(100),
    width: float = Form(200),
    height: float = Form(80),
    font_size: int = Form(24)
):
    tmp = TEMP_DIR / f"esign_{file.filename}"
    out = TEMP_DIR / f"esign_out_{file.filename}"
    try:
        save_upload(file, tmp)
        if signature_data:
            # Decode base64 image from canvas
            from services.esign import add_signature_to_pdf
            sig_img_path = TEMP_DIR / f"sig_{os.getpid()}.png"
            img_data = signature_data.split(',')[1] if ',' in signature_data else signature_data
            with open(sig_img_path, 'wb') as f:
                f.write(base64.b64decode(img_data))
            add_signature_to_pdf(str(tmp), str(out), str(sig_img_path), page, x, y, width, height)
            cleanup_files(sig_img_path)
        elif signature_text:
            from services.esign import add_text_signature_to_pdf
            add_text_signature_to_pdf(str(tmp), str(out), signature_text, page, x, y, font_size)
        else:
            raise HTTPException(400, "No signature provided")
        return send_file_response(out, f"signed_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Redaction ────────────────────────────────────────────────────────────────

@app.post("/api/redact")
async def redact_pdf(
    file: UploadFile = File(...),
    terms: str = Form(""),
    patterns: str = Form(""),
    use_regex: bool = Form(False),
    allow_printing: str = Form("true"),
    allow_copying: str = Form("false"),
    allow_editing: str = Form("false")
):
    from services.redact import redact_text_in_pdf, PATTERNS
    import re as re_mod
    tmp = TEMP_DIR / f"red_{file.filename}"
    out = TEMP_DIR / f"red_out_{file.filename}"
    try:
        save_upload(file, tmp)
        search_terms = [t.strip() for t in terms.split(',') if t.strip()]
        
        # If auto-detect patterns are selected, we need regex mode
        has_patterns = False
        if patterns:
            for p in patterns.split(','):
                p = p.strip()
                if p in PATTERNS:
                    search_terms.append(PATTERNS[p])
                    has_patterns = True
        
        # If patterns are involved, escape plain text terms so they work as regex
        if has_patterns and not use_regex:
            plain_terms = [t.strip() for t in terms.split(',') if t.strip()]
            search_terms = [re_mod.escape(t) for t in plain_terms]
            # Re-add the regex patterns
            for p in patterns.split(','):
                p = p.strip()
                if p in PATTERNS:
                    search_terms.append(PATTERNS[p])
            use_regex = True
        
        # Parse restriction booleans
        restrictions = {
            'allow_printing': allow_printing.lower() == "true",
            'allow_copying': allow_copying.lower() == "true",
            'allow_editing': allow_editing.lower() == "true",
        }
        
        redact_text_in_pdf(str(tmp), str(out), search_terms, use_regex, restrictions)
        return send_file_response(out, f"redacted_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Compare PDFs ─────────────────────────────────────────────────────────────

@app.post("/api/compare")
async def compare_pdfs(files: List[UploadFile] = File(...)):
    from services.compare import compare_pdfs as do_compare
    if len(files) < 2:
        raise HTTPException(400, "Need exactly 2 PDFs")
    tmp1 = TEMP_DIR / f"cmp1_{files[0].filename}"
    tmp2 = TEMP_DIR / f"cmp2_{files[1].filename}"
    try:
        save_upload(files[0], tmp1)
        save_upload(files[1], tmp2)
        result = do_compare(str(tmp1), str(tmp2))
        return JSONResponse(result)
    finally:
        cleanup_files(tmp1, tmp2)


# ─── HTML to PDF ──────────────────────────────────────────────────────────────

@app.post("/api/html-to-pdf")
async def html_to_pdf(
    html_content: str = Form(None),
    file: UploadFile = File(None)
):
    from services.html_to_pdf import html_to_pdf_file
    out = TEMP_DIR / f"html2pdf_{os.getpid()}.pdf"
    try:
        if file:
            content = (await file.read()).decode('utf-8', errors='replace')
        elif html_content:
            content = html_content
        else:
            raise HTTPException(400, "No HTML content provided")
        html_to_pdf_file(content, str(out))
        return send_file_response(out, "converted.pdf", "application/pdf")
    finally:
        cleanup_files(out)


# ─── Permissions ──────────────────────────────────────────────────────────────

@app.post("/api/permissions")
async def set_permissions(
    file: UploadFile = File(...),
    owner_password: str = Form(...),
    user_password: str = Form(""),
    allow_printing: str = Form("true"),
    allow_copying: str = Form("true"),
    allow_editing: str = Form("true")
):
    import pikepdf
    tmp = TEMP_DIR / f"perm_{file.filename}"
    out = TEMP_DIR / f"perm_out_{file.filename}"
    try:
        # Parse string booleans from JavaScript FormData
        can_print = allow_printing.lower() == "true"
        can_copy = allow_copying.lower() == "true"
        can_edit = allow_editing.lower() == "true"
        
        save_upload(file, tmp)
        perms = pikepdf.Permissions(
            extract=can_copy,
            modify_annotation=can_edit,
            modify_other=can_edit,
            print_lowres=can_print,
            print_highres=can_print
        )
        with pikepdf.open(str(tmp)) as pdf:
            pdf.save(str(out), encryption=pikepdf.Encryption(
                owner=owner_password,
                user=user_password if user_password else "",
                R=6,
                allow=perms
            ))
        return send_file_response(out, f"restricted_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)



# ─── PDF Search ───────────────────────────────────────────────────────────────

@app.post("/api/search")
async def search_pdf(
    file: UploadFile = File(...),
    query: str = Form(...),
    case_sensitive: bool = Form(False)
):
    import pdfplumber
    tmp = TEMP_DIR / f"search_{file.filename}"
    try:
        save_upload(file, tmp)
        results = []
        with pdfplumber.open(str(tmp)) as pdf:
            for i, page in enumerate(pdf.pages):
                text = page.extract_text() or ''
                lines = text.split('\n')
                for line_num, line in enumerate(lines):
                    if case_sensitive:
                        if query in line:
                            results.append({'page': i+1, 'line': line_num+1, 'text': line.strip(), 'count': line.count(query)})
                    else:
                        if query.lower() in line.lower():
                            results.append({'page': i+1, 'line': line_num+1, 'text': line.strip(), 'count': line.lower().count(query.lower())})
        total = sum(r['count'] for r in results)
        return JSONResponse({'results': results, 'total_matches': total, 'pages_with_matches': len(set(r['page'] for r in results))})
    finally:
        cleanup_files(tmp)


# ─── Add Text ─────────────────────────────────────────────────────────────────

@app.post("/api/add-text")
async def add_text(
    file: UploadFile = File(...),
    elements: str = Form(...),
    page: int = Form(1)
):
    import json
    from services.editor import add_elements_to_pdf
    tmp = TEMP_DIR / f"txt_{file.filename}"
    out = TEMP_DIR / f"txt_out_{file.filename}"
    try:
        save_upload(file, tmp)
        elements_list = json.loads(elements)
        add_elements_to_pdf(str(tmp), str(out), elements_list, page)
        return send_file_response(out, f"edited_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Add Image ────────────────────────────────────────────────────────────────

@app.post("/api/add-image")
async def add_image(
    file: UploadFile = File(...),
    elements: str = Form(...)
):
    from services.editor import add_image_to_pdf
    import base64
    import json
    tmp = TEMP_DIR / f"aimg_{file.filename}"
    out = TEMP_DIR / f"aimg_out_{file.filename}"
    processed_elements = []
    temp_images = []
    
    try:
        save_upload(file, tmp)
        elements_list = json.loads(elements)
        
        for el in elements_list:
            if 'data' in el and el['data'].startswith('data:image'):
                # Handle base64
                header, data = el['data'].split(',', 1)
                img_data = base64.b64decode(data)
                img_tmp = TEMP_DIR / f"img_b64_{os.getpid()}_{len(temp_images)}.png"
                with open(img_tmp, "wb") as f:
                    f.write(img_data)
                temp_images.append(img_tmp)
                el['data'] = str(img_tmp)
            processed_elements.append(el)
            
        add_image_to_pdf(str(tmp), str(out), processed_elements)
        return send_file_response(out, f"edited_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out, *temp_images)


# ─── Add Shapes ───────────────────────────────────────────────────────────────

@app.post("/api/add-shapes")
async def add_shapes(
    file: UploadFile = File(...),
    shapes: str = Form("[]"),
    page: int = Form(1)
):
    from services.editor import add_shapes_to_pdf
    tmp = TEMP_DIR / f"shp_{file.filename}"
    out = TEMP_DIR / f"shp_out_{file.filename}"
    try:
        save_upload(file, tmp)
        shapes_data = json.loads(shapes)
        add_shapes_to_pdf(str(tmp), str(out), shapes_data, page)
        return send_file_response(out, f"edited_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Highlight ────────────────────────────────────────────────────────────────

@app.post("/api/highlight")
async def highlight_pdf(
    file: UploadFile = File(...),
    highlights: str = Form("[]"),
    page: int = Form(1)
):
    from services.annotations import add_highlight
    tmp = TEMP_DIR / f"hl_{file.filename}"
    out = TEMP_DIR / f"hl_out_{file.filename}"
    try:
        save_upload(file, tmp)
        hl_data = json.loads(highlights)
        # add_highlight now supports multi-page if elements have 'page' key
        add_highlight(str(tmp), str(out), hl_data, page)
        return send_file_response(out, f"highlighted_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Sticky Notes ─────────────────────────────────────────────────────────────

@app.post("/api/sticky-notes")
async def sticky_notes(
    file: UploadFile = File(...),
    notes: str = Form("[]"),
    page: int = Form(1)
):
    from services.annotations import add_sticky_note
    tmp = TEMP_DIR / f"sn_{file.filename}"
    out = TEMP_DIR / f"sn_out_{file.filename}"
    try:
        save_upload(file, tmp)
        notes_data = json.loads(notes)
        add_sticky_note(str(tmp), str(out), notes_data, page)
        return send_file_response(out, f"annotated_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Bookmarks ────────────────────────────────────────────────────────────────

@app.post("/api/bookmarks/read")
async def read_bookmarks(file: UploadFile = File(...)):
    from services.bookmarks import get_bookmarks
    tmp = TEMP_DIR / f"bm_{file.filename}"
    try:
        save_upload(file, tmp)
        bms = get_bookmarks(str(tmp))
        return JSONResponse({"bookmarks": bms})
    finally:
        cleanup_files(tmp)

@app.post("/api/bookmarks")
async def write_bookmarks(
    file: UploadFile = File(...),
    bookmarks: str = Form("[]")
):
    from services.bookmarks import add_bookmarks
    tmp = TEMP_DIR / f"bm_{file.filename}"
    out = TEMP_DIR / f"bm_out_{file.filename}"
    try:
        save_upload(file, tmp)
        bm_data = json.loads(bookmarks)
        add_bookmarks(str(tmp), str(out), bm_data)
        return send_file_response(out, f"bookmarked_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── PDF/A Conversion ─────────────────────────────────────────────────────────

@app.post("/api/pdfa")
async def convert_pdfa(file: UploadFile = File(...)):
    from services.bookmarks import convert_to_pdfa
    tmp = TEMP_DIR / f"pdfa_{file.filename}"
    out = TEMP_DIR / f"pdfa_out_{file.filename}"
    try:
        save_upload(file, tmp)
        convert_to_pdfa(str(tmp), str(out))
        return send_file_response(out, f"archival_{file.filename}", "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── Table Extraction ─────────────────────────────────────────────────────────

@app.post("/api/extract-tables")
async def extract_tables(file: UploadFile = File(...)):
    from services.bookmarks import extract_tables_to_csv
    tmp = TEMP_DIR / f"tbl_{file.filename}"
    try:
        save_upload(file, tmp)
        tables = extract_tables_to_csv(str(tmp))
        return JSONResponse({"tables": tables})
    finally:
        cleanup_files(tmp)


# ─── Word to PDF ──────────────────────────────────────────────────────────────

@app.post("/api/word-to-pdf")
async def word_to_pdf_endpoint(file: UploadFile = File(...)):
    from services.word_convert import word_to_pdf
    tmp = TEMP_DIR / f"w2p_{file.filename}"
    out = TEMP_DIR / f"w2p_out.pdf"
    try:
        save_upload(file, tmp)
        word_to_pdf(str(tmp), str(out))
        fname = file.filename.rsplit('.', 1)[0] + '.pdf'
        return send_file_response(out, fname, "application/pdf")
    finally:
        cleanup_files(tmp, out)


# ─── PDF to Word ──────────────────────────────────────────────────────────────

@app.post("/api/pdf-to-word")
async def pdf_to_word_endpoint(file: UploadFile = File(...)):
    from services.word_convert import pdf_to_word
    tmp = TEMP_DIR / f"p2w_{file.filename}"
    out = TEMP_DIR / f"p2w_out.docx"
    try:
        save_upload(file, tmp)
        pdf_to_word(str(tmp), str(out))
        fname = file.filename.rsplit('.', 1)[0] + '.docx'
        return send_file_response(out, fname, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    finally:
        cleanup_files(tmp, out)


# ─── PDF Text for Read-Aloud ─────────────────────────────────────────────────

@app.post("/api/read-aloud")
async def read_aloud(file: UploadFile = File(...)):
    """Extract text page-by-page for TTS reading."""
    import pdfplumber
    tmp = TEMP_DIR / f"tts_{file.filename}"
    try:
        save_upload(file, tmp)
        pages = []
        with pdfplumber.open(str(tmp)) as pdf:
            for i, page in enumerate(pdf.pages):
                text = page.extract_text() or ''
                pages.append({'page': i + 1, 'text': text})
        return JSONResponse({'pages': pages, 'total': len(pages)})
    finally:
        cleanup_files(tmp)


# ─── Batch Processing ─────────────────────────────────────────────────────────

@app.post("/api/batch")
async def batch_process(
    files: List[UploadFile] = File(...),
    action: str = Form(...),
    # Common parameters
    level: str = Form("medium"),
    password: str = Form(""),
    text: str = Form(""),
    angle: int = Form(90),
):
    """Apply the same action to multiple files."""
    ts = int(time.time() * 1000)
    batch_dir = TEMP_DIR / f"batch_{ts}"
    batch_dir.mkdir(exist_ok=True)
    results = []

    try:
        for upload_file in files:
            inp = batch_dir / f"in_{upload_file.filename}"
            outp = batch_dir / f"out_{upload_file.filename}"
            save_upload(upload_file, inp)

            try:
                if action == "compress":
                    from services.compress import compress_pdf_file
                    compress_pdf_file(str(inp), str(outp), level)
                elif action == "rotate":
                    from services.pages import rotate_pdf_pages
                    rotate_pdf_pages(str(inp), str(outp), angle, None)
                elif action == "repair":
                    from services.repair import repair_pdf_file
                    repair_pdf_file(str(inp), str(outp))
                elif action == "protect":
                    from services.security import protect_pdf_file
                    protect_pdf_file(str(inp), str(outp), password)
                elif action == "watermark":
                    from services.watermark import add_watermark_to_pdf
                    add_watermark_to_pdf(str(inp), str(outp), text)
                elif action == "ocr":
                    from services.ocr_service import ocr_pdf_file
                    ocr_pdf_file(str(inp), str(outp))
                else:
                    raise ValueError(f"Unknown batch action: {action}")

                results.append({"name": outp.name, "original": upload_file.filename,
                               "size": outp.stat().st_size, "status": "success"})
            except Exception as e:
                results.append({"name": upload_file.filename, "original": upload_file.filename,
                               "size": 0, "status": f"error: {str(e)}"})

        success_results = [r for r in results if r["status"] == "success"]
        
        if len(success_results) == 1:
            f = batch_dir / success_results[0]["name"]
            orig_name = success_results[0]["original"]
            return send_file_response(str(f), f"batch_{orig_name}", "application/pdf")

        # Create ZIP
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
            for r in success_results:
                    f = batch_dir / r["name"]
                    zf.write(f, r["original"])
        zip_buffer.seek(0)

        return StreamingResponse(
            zip_buffer, media_type="application/zip",
            headers={"Content-Disposition": f"attachment; filename=batch_{action}.zip"}
        )
    finally:
        cleanup_files(batch_dir)


# ═══════════════════════════════════════════════════════════════════════════════
# ─── IMAGE TOOLKIT API ────────────────────────────────────────────────────────
# ═══════════════════════════════════════════════════════════════════════════════

def send_image_response(data: bytes, filename: str, media_type: str = "image/png"):
    return StreamingResponse(
        io.BytesIO(data), media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

@app.post("/api/img/convert")
async def img_convert(file: UploadFile = File(...), target_format: str = Form("png")):
    from services.image_toolkit import convert_image
    tmp = TEMP_DIR / f"imgcvt_{file.filename}"
    try:
        save_upload(file, tmp)
        data = convert_image(str(tmp), target_format)
        ext = target_format.lower().replace('jpeg', 'jpg')
        mime = {'jpg':'image/jpeg','png':'image/png','webp':'image/webp','bmp':'image/bmp','tiff':'image/tiff','gif':'image/gif'}.get(ext, 'image/png')
        return send_image_response(data, f"converted.{ext}", mime)
    finally:
        cleanup_files(tmp)

@app.post("/api/img/convert-heic")
async def img_convert_heic(file: UploadFile = File(...)):
    from services.image_toolkit import convert_heic
    tmp = TEMP_DIR / f"heic_{file.filename}"
    try:
        save_upload(file, tmp)
        data = convert_heic(str(tmp))
        return send_image_response(data, "converted.jpg", "image/jpeg")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/convert-svg")
async def img_convert_svg(file: UploadFile = File(...), width: int = Form(0)):
    from services.image_toolkit import convert_svg
    tmp = TEMP_DIR / f"svg_{file.filename}"
    try:
        save_upload(file, tmp)
        data = convert_svg(str(tmp), width if width > 0 else None)
        return send_image_response(data, "converted.png", "image/png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/resize")
async def img_resize(file: UploadFile = File(...), width: int = Form(800), height: int = Form(600), maintain_aspect: str = Form("true")):
    from services.image_toolkit import resize_image
    tmp = TEMP_DIR / f"rsz_{file.filename}"
    try:
        save_upload(file, tmp)
        data = resize_image(str(tmp), width, height, maintain_aspect.lower() == "true")
        return send_image_response(data, f"resized_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/crop")
async def img_crop(file: UploadFile = File(...), x: int = Form(0), y: int = Form(0), w: int = Form(100), h: int = Form(100)):
    from services.image_toolkit import crop_image
    tmp = TEMP_DIR / f"crp_{file.filename}"
    try:
        save_upload(file, tmp)
        data = crop_image(str(tmp), x, y, w, h)
        return send_image_response(data, f"cropped_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/rotate")
async def img_rotate(file: UploadFile = File(...), degrees: float = Form(90)):
    from services.image_toolkit import rotate_image
    tmp = TEMP_DIR / f"rot_{file.filename}"
    try:
        save_upload(file, tmp)
        data = rotate_image(str(tmp), degrees)
        return send_image_response(data, f"rotated_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/flip")
async def img_flip(file: UploadFile = File(...), direction: str = Form("horizontal")):
    from services.image_toolkit import flip_image
    tmp = TEMP_DIR / f"flp_{file.filename}"
    try:
        save_upload(file, tmp)
        data = flip_image(str(tmp), direction)
        return send_image_response(data, f"flipped_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/compress")
async def img_compress(file: UploadFile = File(...), quality: int = Form(75), target_format: str = Form("jpeg")):
    from services.image_toolkit import compress_image
    tmp = TEMP_DIR / f"cmp_{file.filename}"
    try:
        save_upload(file, tmp)
        data = compress_image(str(tmp), quality, target_format)
        ext = target_format.lower().replace('jpeg', 'jpg')
        mime = {'jpg':'image/jpeg','png':'image/png','webp':'image/webp'}.get(ext, 'image/jpeg')
        return send_image_response(data, f"compressed.{ext}", mime)
    finally:
        cleanup_files(tmp)

@app.post("/api/img/watermark")
async def img_watermark(file: UploadFile = File(...), text: str = Form("WATERMARK"),
                        position: str = Form("center"), opacity: float = Form(0.3),
                        font_size: int = Form(40), color: str = Form("#ffffff")):
    from services.image_toolkit import watermark_image
    tmp = TEMP_DIR / f"wm_{file.filename}"
    try:
        save_upload(file, tmp)
        data = watermark_image(str(tmp), text, position, opacity, font_size, color)
        return send_image_response(data, f"watermarked_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/adjust")
async def img_adjust(file: UploadFile = File(...), brightness: float = Form(1.0),
                     contrast: float = Form(1.0), saturation: float = Form(1.0),
                     sharpness: float = Form(1.0)):
    from services.image_editing import adjust_image
    tmp = TEMP_DIR / f"adj_{file.filename}"
    try:
        save_upload(file, tmp)
        data = adjust_image(str(tmp), brightness, contrast, saturation, sharpness)
        return send_image_response(data, f"adjusted_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/blur")
async def img_blur(file: UploadFile = File(...), radius: float = Form(5.0)):
    from services.image_editing import apply_blur
    tmp = TEMP_DIR / f"blr_{file.filename}"
    try:
        save_upload(file, tmp)
        data = apply_blur(str(tmp), radius)
        return send_image_response(data, f"blurred_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/filter")
async def img_filter(file: UploadFile = File(...), filter_name: str = Form("grayscale")):
    from services.image_editing import apply_filter
    tmp = TEMP_DIR / f"flt_{file.filename}"
    try:
        save_upload(file, tmp)
        data = apply_filter(str(tmp), filter_name)
        return send_image_response(data, f"{filter_name}_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/temperature")
async def img_temperature(file: UploadFile = File(...), temperature: float = Form(0.0), tint: float = Form(0.0)):
    from services.image_editing import adjust_temperature
    tmp = TEMP_DIR / f"temp_{file.filename}"
    try:
        save_upload(file, tmp)
        data = adjust_temperature(str(tmp), temperature, tint)
        return send_image_response(data, f"temp_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/auto-enhance")
async def img_auto_enhance(file: UploadFile = File(...)):
    from services.image_editing import auto_enhance
    tmp = TEMP_DIR / f"enh_{file.filename}"
    try:
        save_upload(file, tmp)
        data = auto_enhance(str(tmp))
        return send_image_response(data, f"enhanced_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/strip-metadata")
async def img_strip_metadata(file: UploadFile = File(...)):
    from services.image_utils import strip_metadata
    tmp = TEMP_DIR / f"meta_{file.filename}"
    try:
        save_upload(file, tmp)
        data = strip_metadata(str(tmp))
        return send_image_response(data, f"clean_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/base64")
async def img_base64(file: UploadFile = File(...), fmt: str = Form("png")):
    from services.image_utils import image_to_base64
    tmp = TEMP_DIR / f"b64_{file.filename}"
    try:
        save_upload(file, tmp)
        result = image_to_base64(str(tmp), fmt)
        return JSONResponse({"base64": result})
    finally:
        cleanup_files(tmp)

@app.post("/api/img/qr-code")
async def img_qr_code(text: str = Form(...), size: int = Form(300),
                      fg_color: str = Form("#000000"), bg_color: str = Form("#ffffff")):
    from services.image_utils import generate_qr
    data = generate_qr(text, size, fg_color, bg_color)
    return send_image_response(data, "qrcode.png")

@app.post("/api/img/palette")
async def img_palette(file: UploadFile = File(...), num_colors: int = Form(6)):
    from services.image_utils import extract_palette
    tmp = TEMP_DIR / f"pal_{file.filename}"
    try:
        save_upload(file, tmp)
        result = extract_palette(str(tmp), num_colors)
        return JSONResponse(result)
    finally:
        cleanup_files(tmp)

@app.post("/api/img/text-overlay")
async def img_text_overlay(file: UploadFile = File(...), text: str = Form("Hello"),
                           x: int = Form(50), y: int = Form(50), font_size: int = Form(32),
                           color: str = Form("#ffffff"), stroke_color: str = Form("#000000"),
                           stroke_width: int = Form(2)):
    from services.image_utils import add_text_overlay
    tmp = TEMP_DIR / f"txt_{file.filename}"
    try:
        save_upload(file, tmp)
        data = add_text_overlay(str(tmp), text, x, y, font_size, color, '', stroke_color, stroke_width)
        return send_image_response(data, f"text_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/pixelate")
async def img_pixelate(file: UploadFile = File(...), x: int = Form(0), y: int = Form(0),
                       w: int = Form(100), h: int = Form(100), block_size: int = Form(10)):
    from services.image_utils import pixelate_area
    tmp = TEMP_DIR / f"pix_{file.filename}"
    try:
        save_upload(file, tmp)
        data = pixelate_area(str(tmp), x, y, w, h, block_size)
        return send_image_response(data, f"pixelated_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/thumbnail")
async def img_thumbnail(file: UploadFile = File(...), preset: str = Form("youtube")):
    from services.image_utils import create_thumbnail
    tmp = TEMP_DIR / f"thm_{file.filename}"
    try:
        save_upload(file, tmp)
        data = create_thumbnail(str(tmp), preset)
        return send_image_response(data, f"thumb_{preset}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/border")
async def img_border(file: UploadFile = File(...), size: int = Form(20), color: str = Form("#000000")):
    from services.image_utils import add_border
    tmp = TEMP_DIR / f"brd_{file.filename}"
    try:
        save_upload(file, tmp)
        data = add_border(str(tmp), size, color)
        return send_image_response(data, f"bordered_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/canvas-resize")
async def img_canvas_resize(file: UploadFile = File(...), width: int = Form(1920),
                            height: int = Form(1080), bg_color: str = Form("#ffffff"),
                            position: str = Form("center")):
    from services.image_utils import canvas_resize
    tmp = TEMP_DIR / f"cvs_{file.filename}"
    try:
        save_upload(file, tmp)
        data = canvas_resize(str(tmp), width, height, bg_color, position)
        return send_image_response(data, f"canvas_{file.filename.rsplit('.', 1)[0]}.png")
    finally:
        cleanup_files(tmp)

@app.post("/api/img/collage")
async def img_collage(files: List[UploadFile] = File(...), cols: int = Form(2),
                      gap: int = Form(10), bg_color: str = Form("#ffffff")):
    from services.image_utils import create_collage
    temps = []
    try:
        for f in files:
            tmp = TEMP_DIR / f"col_{f.filename}"
            save_upload(f, tmp)
            temps.append(tmp)
        data = create_collage([str(t) for t in temps], cols, gap, bg_color)
        return send_image_response(data, "collage.png")
    finally:
        cleanup_files(*temps)

@app.post("/api/img/responsive")
async def img_responsive(file: UploadFile = File(...)):
    from services.image_utils import generate_responsive
    tmp = TEMP_DIR / f"rsp_{file.filename}"
    try:
        save_upload(file, tmp)
        result = generate_responsive(str(tmp))
        return JSONResponse(result)
    finally:
        cleanup_files(tmp)


# ─── Startup ──────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    print("\n" + "=" * 50)
    print("  MyPDF - Local PDF Toolkit")
    print("  http://localhost:8000")
    print("=" * 50 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=8000)
