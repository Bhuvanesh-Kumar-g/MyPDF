/* ═══════════════════════════════════════════════════════
   MyPDF — Main Application JavaScript
   SPA router, tool registry, file handling, API calls
   ═══════════════════════════════════════════════════════ */

// ─── Tool Registry ───────────────────────────────────────
const TOOLS = {
    merge: {
        name: 'Merge PDF',
        desc: 'Combine multiple PDFs into one file',
        category: 'organize',
        multi: true,
        accept: '.pdf',
        endpoint: '/api/merge',
        render: renderMerge,
        process: processMerge
    },
    split: {
        name: 'Split PDF',
        desc: 'Break a PDF into multiple files',
        category: 'organize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/split',
        render: renderSplit,
        process: processSplit
    },
    'delete-pages': {
        name: 'Delete Pages',
        desc: 'Remove unwanted pages from a PDF',
        category: 'organize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/delete-pages',
        render: renderDeletePages,
        process: processDeletePages
    },
    'extract-pages': {
        name: 'Extract Pages',
        desc: 'Pull specific pages into a new PDF',
        category: 'organize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/extract-pages',
        render: renderExtractPages,
        process: processExtractPages
    },
    reorder: {
        name: 'Reorder Pages',
        desc: 'Drag and drop to change page order',
        category: 'organize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/reorder',
        render: renderReorder,
        process: processReorder
    },
    rotate: {
        name: 'Rotate Pages',
        desc: 'Rotate pages 90°, 180°, or 270°',
        category: 'organize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/rotate',
        render: renderRotate,
        process: processRotate
    },
    'img-to-pdf': {
        name: 'Images to PDF',
        desc: 'Convert images into a PDF document',
        category: 'convert',
        multi: true,
        accept: 'image/*,.png,.jpg,.jpeg,.bmp,.tiff,.webp',
        endpoint: '/api/img-to-pdf',
        render: renderImgToPdf,
        process: processImgToPdf
    },
    'pdf-to-img': {
        name: 'PDF to Images',
        desc: 'Convert PDF pages to PNG or JPG',
        category: 'convert',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/pdf-to-img',
        render: renderPdfToImg,
        process: processPdfToImg
    },
    'pdf-to-text': {
        name: 'PDF to Text',
        desc: 'Extract all text from a PDF file',
        category: 'convert',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/pdf-to-text',
        render: renderPdfToText,
        process: processPdfToText
    },
    compress: {
        name: 'Compress PDF',
        desc: 'Reduce file size with adjustable quality',
        category: 'optimize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/compress',
        render: renderCompress,
        process: processCompress
    },
    ocr: {
        name: 'OCR',
        desc: 'Make scanned PDFs searchable',
        category: 'optimize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/ocr',
        render: renderOcr,
        process: processOcr
    },
    repair: {
        name: 'Repair PDF',
        desc: 'Fix corrupted or broken PDF files',
        category: 'optimize',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/repair',
        render: renderRepair,
        process: processRepair
    },
    protect: {
        name: 'Protect PDF',
        desc: 'Add password protection to a PDF',
        category: 'security',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/protect',
        render: renderProtect,
        process: processProtect
    },
    unlock: {
        name: 'Unlock PDF',
        desc: 'Remove password from a PDF',
        category: 'security',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/unlock',
        render: renderUnlock,
        process: processUnlock
    },
    watermark: {
        name: 'Watermark',
        desc: 'Add text watermark to all pages',
        category: 'security',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/watermark',
        render: renderWatermark,
        process: processWatermark
    },
    'page-numbers': {
        name: 'Page Numbers',
        desc: 'Add custom page numbers to a PDF',
        category: 'advanced',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/page-numbers',
        render: renderPageNumbers,
        process: processPageNumbers
    },
    metadata: {
        name: 'Metadata',
        desc: 'Edit PDF title, author, keywords',
        category: 'advanced',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/metadata',
        render: renderMetadata,
        process: processMetadata
    },
    crop: {
        name: 'Crop Pages',
        desc: 'Trim margins from PDF pages',
        category: 'advanced',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/crop',
        render: renderCrop,
        process: processCrop
    },
    'html-to-pdf': {
        name: 'HTML to PDF',
        desc: 'Convert HTML content to PDF',
        category: 'convert',
        multi: false,
        accept: '.html,.htm,.txt',
        endpoint: '/api/html-to-pdf',
        render: renderHtmlToPdf,
        process: processHtmlToPdf
    },
    permissions: {
        name: 'Permissions',
        desc: 'Restrict editing, copying, printing',
        category: 'security',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/permissions',
        render: renderPermissions,
        process: processPermissions
    },
    redact: {
        name: 'Redaction',
        desc: 'Permanently remove sensitive info',
        category: 'security',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/redact',
        render: renderRedact,
        process: processRedact
    },
    esign: {
        name: 'E-Sign PDF',
        desc: 'Draw, type, or upload a signature',
        category: 'advanced',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/esign',
        render: renderEsign,
        process: processEsign
    },
    compare: {
        name: 'Compare PDFs',
        desc: 'Detect text differences between PDFs',
        category: 'advanced',
        multi: true,
        accept: '.pdf',
        endpoint: '/api/compare',
        render: renderCompare,
        process: processCompare
    },
    search: {
        name: 'Search PDF',
        desc: 'Find text across all pages',
        category: 'advanced',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/search',
        render: renderSearch,
        process: processSearch
    },
    'add-text': {
        name: 'Add Text',
        desc: 'Overlay text on any PDF page',
        category: 'editing',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/add-text',
        render: renderAddText,
        process: processAddText
    },
    'add-image': {
        name: 'Add Image',
        desc: 'Insert images into PDF pages',
        category: 'editing',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/add-image',
        render: renderAddImage,
        process: processAddImage
    },
    'add-shapes': {
        name: 'Shapes & Draw',
        desc: 'Add rectangles, circles, arrows',
        category: 'editing',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/add-shapes',
        render: renderAddShapes,
        process: processAddShapes
    },
    'word-to-pdf': {
        name: 'Word → PDF',
        desc: 'Convert .docx files to PDF',
        category: 'convert',
        multi: false,
        accept: '.docx,.doc',
        endpoint: '/api/word-to-pdf',
        render: renderWordToPdf,
        process: processWordToPdf
    },
    'pdf-to-word': {
        name: 'PDF → Word',
        desc: 'Convert PDF to .docx format',
        category: 'convert',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/pdf-to-word',
        render: renderPdfToWord,
        process: processPdfToWord
    },
    pdfa: {
        name: 'PDF/A Archive',
        desc: 'Convert to archival format',
        category: 'convert',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/pdfa',
        render: renderPdfa,
        process: processPdfa
    },
    'extract-tables': {
        name: 'Extract Tables',
        desc: 'Pull tables from PDF to CSV',
        category: 'convert',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/extract-tables',
        render: renderExtractTables,
        process: processExtractTables
    },
    highlight: {
        name: 'Highlight',
        desc: 'Add color highlights to pages',
        category: 'annotations',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/highlight',
        render: renderHighlight,
        process: processHighlight
    },
    'sticky-notes': {
        name: 'Sticky Notes',
        desc: 'Add comment annotations',
        category: 'annotations',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/sticky-notes',
        render: renderStickyNotes,
        process: processStickyNotes
    },
    'read-aloud': {
        name: 'Read Aloud',
        desc: 'Text-to-speech reading',
        category: 'reading',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/read-aloud',
        render: renderReadAloud,
        process: processReadAloud
    },
    bookmarks: {
        name: 'Bookmarks',
        desc: 'Create table of contents',
        category: 'reading',
        multi: false,
        accept: '.pdf',
        endpoint: '/api/bookmarks',
        render: renderBookmarks,
        process: processBookmarks
    },
    batch: {
        name: 'Batch Process',
        desc: 'Apply actions to multiple files',
        category: 'reading',
        multi: true,
        accept: '.pdf',
        endpoint: '/api/batch',
        render: renderBatch,
        process: processBatch
    },

    // ── Image Toolkit ─────────────────────────────────────
    'img-convert': {
        name: 'Convert Image',
        desc: 'JPG ⇄ PNG ⇄ WEBP ⇄ BMP ⇄ TIFF',
        category: 'img-toolkit',
        multi: false,
        accept: 'image/*,.heic,.svg',
        endpoint: '/api/img/convert',
        render: renderImgConvert,
        process: processImgConvert
    },
    'img-resize': {
        name: 'Resize Image',
        desc: 'Custom dimensions with aspect lock',
        category: 'img-toolkit',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/resize',
        render: renderImgResize,
        process: processImgResize
    },
    'img-crop-rotate': {
        name: 'Crop / Rotate / Flip',
        desc: 'Crop, rotate, or flip any image',
        category: 'img-toolkit',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/crop',
        render: renderImgCropRotate,
        process: processImgCropRotate
    },
    'img-compress': {
        name: 'Compress Image',
        desc: 'Reduce file size with quality control',
        category: 'img-toolkit',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/compress',
        render: renderImgCompress,
        process: processImgCompress
    },
    'img-watermark': {
        name: 'Watermark Image',
        desc: 'Add text watermark to images',
        category: 'img-toolkit',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/watermark',
        render: renderImgWatermark,
        process: processImgWatermark
    },

    // ── Advanced Editing ──────────────────────────────────
    'img-adjust': {
        name: 'Brightness / Contrast',
        desc: 'Brightness, contrast, saturation controls',
        category: 'img-editing',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/adjust',
        render: renderImgAdjust,
        process: processImgAdjust
    },
    'img-filter': {
        name: 'Color Filters',
        desc: 'Grayscale, sepia, vintage & more',
        category: 'img-editing',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/filter',
        render: renderImgFilter,
        process: processImgFilter
    },
    'img-blur': {
        name: 'Blur / Sharpen',
        desc: 'Gaussian blur and sharpness control',
        category: 'img-editing',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/blur',
        render: renderImgBlur,
        process: processImgBlur
    },
    'img-temperature': {
        name: 'Temperature & Tint',
        desc: 'Warm/cool color temperature correction',
        category: 'img-editing',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/temperature',
        render: renderImgTemperature,
        process: processImgTemperature
    },
    'img-auto-enhance': {
        name: 'Auto-Enhance',
        desc: 'One-click image improvement',
        category: 'img-editing',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/auto-enhance',
        render: renderImgAutoEnhance,
        process: processImgAutoEnhance
    },

    // ── Layout & Composition ─────────────────────────────
    'img-collage': {
        name: 'Collage Maker',
        desc: 'Create grid collages from images',
        category: 'img-layout',
        multi: true,
        accept: 'image/*',
        endpoint: '/api/img/collage',
        render: renderImgCollage,
        process: processImgCollage
    },
    'img-border': {
        name: 'Add Borders',
        desc: 'Add borders and frames to images',
        category: 'img-layout',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/border',
        render: renderImgBorder,
        process: processImgBorder
    },
    'img-thumbnail': {
        name: 'Thumbnail Creator',
        desc: 'YouTube, Instagram, Twitter presets',
        category: 'img-layout',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/thumbnail',
        render: renderImgThumbnail,
        process: processImgThumbnail
    },
    'img-canvas': {
        name: 'Canvas Resize',
        desc: 'Resize canvas with padding',
        category: 'img-layout',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/canvas-resize',
        render: renderImgCanvas,
        process: processImgCanvas
    },

    // ── Optimization & Web ────────────────────────────────
    'img-strip-metadata': {
        name: 'Strip Metadata',
        desc: 'Remove EXIF data from images',
        category: 'img-optimize',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/strip-metadata',
        render: renderImgStripMeta,
        process: processImgStripMeta
    },
    'img-responsive': {
        name: 'Responsive Sizes',
        desc: 'Generate 1x, 2x, 3x image variants',
        category: 'img-optimize',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/responsive',
        render: renderImgResponsive,
        process: processImgResponsive
    },

    // ── Utility & Misc ───────────────────────────────────
    'img-pixelate': {
        name: 'Pixelate Area',
        desc: 'Blur or pixelate for privacy',
        category: 'img-utility',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/pixelate',
        render: renderImgPixelate,
        process: processImgPixelate
    },
    'img-text-overlay': {
        name: 'Text Overlay',
        desc: 'Add captions and meme text',
        category: 'img-utility',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/text-overlay',
        render: renderImgTextOverlay,
        process: processImgTextOverlay
    },
    'img-base64': {
        name: 'Image → Base64',
        desc: 'Convert image to Base64 string',
        category: 'img-utility',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/base64',
        render: renderImgBase64,
        process: processImgBase64
    },
    'img-qrcode': {
        name: 'QR Code Generator',
        desc: 'Generate QR codes from text',
        category: 'img-utility',
        multi: false,
        accept: '',
        endpoint: '/api/img/qr-code',
        render: renderImgQR,
        process: processImgQR
    },
    'img-palette': {
        name: 'Color Palette',
        desc: 'Extract dominant colors from image',
        category: 'img-utility',
        multi: false,
        accept: 'image/*',
        endpoint: '/api/img/palette',
        render: renderImgPalette,
        process: processImgPalette
    }
};

const CATEGORY_COLORS = {
    organize: '#4361ee',
    convert: '#2ec4b6',
    optimize: '#9b5de5',
    security: '#e94560',
    advanced: '#f77f00',
    editing: '#e74c3c',
    annotations: '#f39c12',
    reading: '#1abc9c',
    'img-toolkit': '#e056a0',
    'img-editing': '#7c3aed',
    'img-layout': '#0ea5e9',
    'img-optimize': '#14b8a6',
    'img-utility': '#f59e0b'
};

// ─── State ───────────────────────────────────────────────
let currentTool = null;
let uploadedFiles = [];
let pdfInfo = null;

// ─── Theme ───────────────────────────────────────────────
function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('mypdf-theme', next);
}

(function initTheme() {
    const saved = localStorage.getItem('mypdf-theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches)
        document.documentElement.setAttribute('data-theme', 'dark');
})();

// ─── Navigation ──────────────────────────────────────────
function navigateTo(toolId) {
    if (!TOOLS[toolId]) return;
    currentTool = toolId;
    uploadedFiles = [];
    pdfInfo = null;
    window.location.hash = toolId;

    document.getElementById('homePage').classList.remove('active');
    document.getElementById('toolPage').classList.add('active');

    const tool = TOOLS[toolId];
    const color = CATEGORY_COLORS[tool.category];
    document.getElementById('toolPageName').textContent = tool.name;
    document.getElementById('toolPageDesc').textContent = tool.desc;
    
    const iconEl = document.getElementById('toolPageIcon');
    iconEl.style.background = `linear-gradient(135deg, ${color}, ${color}dd)`;
    
    // Get icon from card
    const card = document.querySelector(`[data-tool="${toolId}"]`);
    if (card) {
        iconEl.innerHTML = card.querySelector('.tool-icon').innerHTML;
    }

    const content = document.getElementById('toolContent');
    content.innerHTML = '';
    tool.render(content, tool);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateHome(e) {
    if (e) e.preventDefault();
    currentTool = null;
    uploadedFiles = [];
    window.location.hash = '';
    document.getElementById('toolPage').classList.remove('active');
    document.getElementById('homePage').classList.add('active');
}

// Hash routing
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (hash && TOOLS[hash]) navigateTo(hash);
    else if (!hash) navigateHome();
});
window.addEventListener('load', () => {
    const hash = window.location.hash.slice(1);
    if (hash && TOOLS[hash]) navigateTo(hash);
});

// ─── Shared Components ──────────────────────────────────

function createUploadZone(container, tool, onFilesAdded) {
    const zone = document.createElement('div');
    zone.className = 'upload-zone';
    zone.id = 'uploadZone';
    zone.innerHTML = `
        <div class="upload-zone-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
        </div>
        <p class="upload-zone-title">Drop your ${tool.accept === '.pdf' ? 'PDF' : 'files'} here</p>
        <p class="upload-zone-sub">or click to browse • ${tool.multi ? 'Multiple files allowed' : 'Single file'}</p>
        <input type="file" id="fileInput" accept="${tool.accept}" ${tool.multi ? 'multiple' : ''}>
    `;
    container.appendChild(zone);

    const input = zone.querySelector('#fileInput');
    input.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        if (files.length) onFilesAdded(files);
    });

    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files);
        if (files.length) onFilesAdded(files);
    });

    return zone;
}

function createFileList(container, files, options = {}) {
    let listEl = container.querySelector('.file-list');
    if (listEl) listEl.remove();
    if (files.length === 0) return;

    listEl = document.createElement('div');
    listEl.className = 'file-list';
    listEl.id = 'fileList';

    files.forEach((file, idx) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.draggable = !!options.draggable;
        item.dataset.index = idx;
        item.innerHTML = `
            ${options.draggable ? '<span class="file-item-drag">⋮⋮</span>' : ''}
            <div class="file-item-icon">PDF</div>
            <div class="file-item-info">
                <div class="file-item-name">${file.name}</div>
                <div class="file-item-size">${formatSize(file.size)}</div>
            </div>
            <button class="file-item-remove" onclick="removeFile(${idx})" title="Remove">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
        `;
        listEl.appendChild(item);
    });

    container.appendChild(listEl);

    if (options.draggable) setupDragReorder(listEl);
}

function removeFile(idx) {
    uploadedFiles.splice(idx, 1);
    const content = document.getElementById('toolContent');
    const zone = content.querySelector('.upload-zone');
    if (zone) {
        createFileList(content, uploadedFiles, { draggable: TOOLS[currentTool]?.multi });
    }
    updateActionBtn();
}

function updateActionBtn() {
    const btn = document.querySelector('.action-btn');
    if (btn) btn.disabled = uploadedFiles.length === 0;
}

function setupDragReorder(listEl) {
    let dragIdx = null;
    listEl.querySelectorAll('.file-item').forEach(item => {
        item.addEventListener('dragstart', (e) => {
            dragIdx = parseInt(item.dataset.index);
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            listEl.querySelectorAll('.file-item').forEach(i => {
                i.classList.remove('drag-over-top', 'drag-over-bottom');
            });
        });
        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            const rect = item.getBoundingClientRect();
            const mid = rect.top + rect.height / 2;
            item.classList.remove('drag-over-top', 'drag-over-bottom');
            if (e.clientY < mid) item.classList.add('drag-over-top');
            else item.classList.add('drag-over-bottom');
        });
        item.addEventListener('dragleave', () => {
            item.classList.remove('drag-over-top', 'drag-over-bottom');
        });
        item.addEventListener('drop', (e) => {
            e.preventDefault();
            const dropIdx = parseInt(item.dataset.index);
            if (dragIdx !== null && dragIdx !== dropIdx) {
                const moved = uploadedFiles.splice(dragIdx, 1)[0];
                uploadedFiles.splice(dropIdx, 0, moved);
                const content = document.getElementById('toolContent');
                createFileList(content, uploadedFiles, { draggable: true });
            }
        });
    });
}

function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
}

// ─── API Helper ──────────────────────────────────────────

async function callApi(endpoint, formData, responseType = 'blob') {
    showLoading();
    try {
        const resp = await fetch(endpoint, { method: 'POST', body: formData });
        if (!resp.ok) {
            const errText = await resp.text();
            throw new Error(errText || `Server error: ${resp.status}`);
        }
        let resultName = null;
        const disp = resp.headers.get('content-disposition') || resp.headers.get('Content-Disposition');
        if (disp && disp.includes('filename=')) {
            resultName = disp.split('filename=')[1].replace(/['"]/g, '');
        }
        
        if (responseType === 'json') {
            const data = await resp.json();
            if (resultName) data.__filename = resultName;
            return data;
        }
        const blob = await resp.blob();
        if (resultName) blob.filename = resultName;
        return blob;
    } catch (e) {
        showToast(e.message || 'Processing failed', 'error');
        throw e;
    } finally {
        hideLoading();
    }
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function setupDraggable(el, container) {
    let isDragging = false;
    let startX, startY, startLeft, startTop;
    
    el.addEventListener('mousedown', (e) => {
        // Allow resize handles to work (bottom right 15px)
        if (e.offsetX > el.clientWidth - 15 && e.offsetY > el.clientHeight - 15) return;
        if (e.target.classList.contains('del-btn')) return;
        
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startLeft = parseFloat(el.style.left) || 0;
        startTop = parseFloat(el.style.top) || 0;
        e.preventDefault();
        e.stopPropagation();
    });
    
    const moveHandler = (e) => {
        if (!isDragging) return;
        const rect = container.getBoundingClientRect();
        const dx = ((e.clientX - startX) / rect.width) * 100;
        const dy = ((e.clientY - startY) / rect.height) * 100;
        el.style.left = (startLeft + dx) + '%';
        el.style.top = (startTop + dy) + '%';
    };
    
    const upHandler = () => isDragging = false;
    
    window.addEventListener('mousemove', moveHandler);
    window.addEventListener('mouseup', upHandler);
    
    // Return cleanup if needed
    return () => {
        window.removeEventListener('mousemove', moveHandler);
        window.removeEventListener('mouseup', upHandler);
    };
}

function showResult(container, filename, blob, info = '') {
    if (blob && blob.filename) {
        filename = blob.filename;
    }

    let area = container.querySelector('.result-area');
    if (area) area.remove();

    area = document.createElement('div');
    area.className = 'result-area';
    area.innerHTML = `
        <div class="result-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
        </div>
        <p class="result-title">Done!</p>
        <p class="result-info">${info || formatSize(blob.size)}</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap">
            <button class="download-btn" id="downloadBtn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download PDF
            </button>
            <button class="download-btn" style="background:#6c757d" id="previewResultBtn">
                👁️ Preview Result
            </button>
        </div>
        <div id="resultPreviewContainer" style="margin-top:20px; display:none"></div>
    `;
    container.appendChild(area);

    document.getElementById('downloadBtn').onclick = () => downloadBlob(blob, filename);
    document.getElementById('previewResultBtn').onclick = async () => {
        const wrap = document.getElementById('resultPreviewContainer');
        wrap.style.display = 'block';
        wrap.innerHTML = '<div id="resultInnerPreview"></div>';
        await renderScrollablePdfPreview(blob, 'resultInnerPreview', 'result-v');
        wrap.scrollIntoView({ behavior: 'smooth' });
    };
}

function showTextResult(container, text, filename) {
    let area = container.querySelector('.result-area');
    if (area) area.remove();

    area = document.createElement('div');
    area.className = 'result-area';
    area.innerHTML = `
        <div class="result-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
        </div>
        <p class="result-title">Text Extracted!</p>
        <p class="result-info">${text.length} characters</p>
        <button class="download-btn" id="copyBtn" style="margin-right:8px">
            📋 Copy to Clipboard
        </button>
        <button class="download-btn" id="downloadTxtBtn" style="background:#0f3460">
            ⬇ Download .txt
        </button>
        <pre class="text-result">${escapeHtml(text)}</pre>
    `;
    container.appendChild(area);
    area.querySelector('#copyBtn').onclick = () => {
        navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!', 'success');
    };
    area.querySelector('#downloadTxtBtn').onclick = () => {
        const blob = new Blob([text], { type: 'text/plain' });
        downloadBlob(blob, filename.replace('.pdf', '.txt'));
    };
}

function escapeHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ─── Loading & Toast ─────────────────────────────────────

function showLoading(msg) {
    document.getElementById('loadingText').textContent = msg || 'Processing your file...';
    document.getElementById('loadingOverlay').classList.add('active');
}
function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}

function showToast(msg, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 4000);
}

// ─── Get PDF Info ────────────────────────────────────────

async function getPdfInfo(file) {
    const fd = new FormData();
    fd.append('file', file);
    try {
        const resp = await fetch('/api/pdf-info', { method: 'POST', body: fd });
        if (resp.ok) return await resp.json();
    } catch(e) {}
    return null;
}


/* ═════════════════════════════════════════════════════════
   TOOL RENDERERS & PROCESSORS
   ═════════════════════════════════════════════════════════ */

// ─── MERGE ───────────────────────────────────────────────

function renderMerge(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles.push(...files);
        createFileList(container, uploadedFiles, { draggable: true });
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg> Merge PDFs`;
    btn.onclick = () => TOOLS.merge.process(container);
    container.appendChild(btn);
}

async function processMerge(container) {
    if (uploadedFiles.length < 2) return showToast('Please add at least 2 PDFs', 'error');
    const fd = new FormData();
    uploadedFiles.forEach(f => fd.append('files', f));
    const blob = await callApi('/api/merge', fd);
    showResult(container, 'merged.pdf', blob, `${uploadedFiles.length} files merged`);
}

// ─── SPLIT ───────────────────────────────────────────────

function renderSplit(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        pdfInfo = await getPdfInfo(files[0]);
        if (pdfInfo) {
            const helper = container.querySelector('.pages-helper');
            if (helper) helper.textContent = `This PDF has ${pdfInfo.page_count} pages`;
        }
        updateActionBtn();
    });

    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Split Options</p>
        <div class="option-group">
            <label class="option-label">Mode</label>
            <div class="option-radio-group">
                <input type="radio" name="splitMode" value="all" id="splitAll" class="option-radio" checked>
                <label for="splitAll" class="option-radio-label">Every page</label>
                <input type="radio" name="splitMode" value="ranges" id="splitRanges" class="option-radio">
                <label for="splitRanges" class="option-radio-label">Custom ranges</label>
            </div>
        </div>
        <div class="option-group" id="rangesGroup" style="display:none">
            <label class="option-label">Page Ranges</label>
            <input type="text" class="option-input" id="splitRangesInput" placeholder="e.g. 1-3, 5, 7-9">
            <p class="pages-helper">Separate ranges with commas</p>
        </div>
    `;
    container.appendChild(opts);

    opts.querySelectorAll('input[name="splitMode"]').forEach(r => {
        r.addEventListener('change', () => {
            document.getElementById('rangesGroup').style.display = r.value === 'ranges' ? 'block' : 'none';
        });
    });

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `✂️ Split PDF`;
    btn.onclick = () => TOOLS.split.process(container);
    container.appendChild(btn);
}

async function processSplit(container) {
    if (!uploadedFiles.length) return showToast('Please upload a PDF', 'error');
    const mode = document.querySelector('input[name="splitMode"]:checked').value;
    const ranges = document.getElementById('splitRangesInput')?.value || '';
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('mode', mode);
    fd.append('ranges', ranges);
    fd.append('download_mode', 'individual');
    const data = await callApi('/api/split', fd, 'json');

    // Show split results with individual download links
    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';

    let fileListHtml = data.files.map(f => `
        <div class="file-item" style="cursor:pointer" onclick="window.open('/api/split/download/${data.batch_id}/${f.name}')">
            <div class="file-item-icon">PDF</div>
            <div class="file-item-info">
                <div class="file-item-name">${f.name}</div>
                <div class="file-item-size">${formatSize(f.size)}</div>
            </div>
            <button class="download-btn" style="padding:6px 14px;font-size:0.82rem" onclick="event.stopPropagation();window.open('/api/split/download/${data.batch_id}/${f.name}')">⬇ Download</button>
        </div>
    `).join('');

    area.innerHTML = `
        <div class="result-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
        </div>
        <p class="result-title">Split into ${data.files.length} files!</p>
        <div style="display:flex;gap:10px;margin:16px 0;flex-wrap:wrap;justify-content:center">
            <button class="download-btn" id="downloadAllZip">📦 Download All as ZIP</button>
            <button class="download-btn" id="downloadAllIndiv" style="background:#0f3460">⬇ Download All Individually</button>
        </div>
        <div style="max-height:300px;overflow-y:auto;width:100%">${fileListHtml}</div>
    `;
    container.appendChild(area);

    area.querySelector('#downloadAllZip').onclick = async () => {
        const fd2 = new FormData();
        fd2.append('file', uploadedFiles[0]);
        fd2.append('mode', mode);
        fd2.append('ranges', ranges);
        fd2.append('download_mode', 'zip');
        const blob = await callApi('/api/split', fd2);
        downloadBlob(blob, 'split_pages.zip');
    };

    area.querySelector('#downloadAllIndiv').onclick = () => {
        data.files.forEach(f => {
            window.open(`/api/split/download/${data.batch_id}/${f.name}`);
        });
    };
}

// ─── DELETE PAGES ────────────────────────────────────────

function renderDeletePages(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        pdfInfo = await getPdfInfo(files[0]);
        if (pdfInfo) {
            const helper = container.querySelector('.pages-helper');
            if (helper) helper.textContent = `This PDF has ${pdfInfo.page_count} pages`;
        }
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Pages to Delete</p>
        <div class="option-group">
            <label class="option-label">Page Numbers</label>
            <input type="text" class="option-input" id="deletePagesInput" placeholder="e.g. 1, 3, 5">
            <p class="pages-helper">Enter page numbers separated by commas</p>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🗑️ Delete Pages`;
    btn.onclick = () => TOOLS['delete-pages'].process(container);
    container.appendChild(btn);
}

async function processDeletePages(container) {
    const pages = document.getElementById('deletePagesInput').value;
    if (!pages.trim()) return showToast('Enter page numbers to delete', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('pages', pages);
    const blob = await callApi('/api/delete-pages', fd);
    showResult(container, 'modified_' + uploadedFiles[0].name, blob);
}

// ─── EXTRACT PAGES ───────────────────────────────────────

function renderExtractPages(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        pdfInfo = await getPdfInfo(files[0]);
        if (pdfInfo) {
            const helper = container.querySelector('.pages-helper');
            if (helper) helper.textContent = `This PDF has ${pdfInfo.page_count} pages`;
        }
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Pages to Extract</p>
        <div class="option-group">
            <label class="option-label">Page Numbers</label>
            <input type="text" class="option-input" id="extractPagesInput" placeholder="e.g. 1, 3, 5-8">
            <p class="pages-helper">Enter page numbers separated by commas</p>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `📤 Extract Pages`;
    btn.onclick = () => TOOLS['extract-pages'].process(container);
    container.appendChild(btn);
}

async function processExtractPages(container) {
    const pages = document.getElementById('extractPagesInput').value;
    if (!pages.trim()) return showToast('Enter page numbers to extract', 'error');
    // Parse ranges like "1-3, 5" into individual page numbers
    let pageNums = [];
    pages.split(',').forEach(part => {
        part = part.trim();
        if (part.includes('-')) {
            const [s, e] = part.split('-').map(Number);
            for (let i = s; i <= e; i++) pageNums.push(i);
        } else {
            pageNums.push(parseInt(part));
        }
    });
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('pages', pageNums.join(','));
    const blob = await callApi('/api/extract-pages', fd);
    showResult(container, 'extracted_' + uploadedFiles[0].name, blob);
}

// ─── REORDER ─────────────────────────────────────────────

function renderReorder(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        pdfInfo = await getPdfInfo(files[0]);
        if (pdfInfo) {
            renderPageTiles(container);
        }
        updateActionBtn();
    });

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔄 Reorder Pages`;
    btn.onclick = () => TOOLS.reorder.process(container);
    container.appendChild(btn);
}

async function renderPageTiles(container) {
    let tiles = container.querySelector('.page-tiles');
    if (tiles) tiles.remove();

    tiles = document.createElement('div');
    tiles.className = 'page-tiles';
    tiles.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;';

    container.insertBefore(tiles, container.querySelector('.action-btn'));

    const file = uploadedFiles[0];
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    for (let i = 1; i <= pdfInfo.page_count; i++) {
        const tile = document.createElement('div');
        tile.className = 'file-item';
        tile.draggable = true;
        tile.dataset.page = i;
        tile.style.cssText = 'width:150px;height:210px;display:flex;align-items:center;justify-content:center;flex-direction:column;padding:4px;cursor:grab;position:relative;overflow:hidden;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,0.1);';
        
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;';
        tile.appendChild(canvas);

        const label = document.createElement('div');
        label.style.cssText = 'position:absolute;bottom:4px;right:4px;background:rgba(0,0,0,0.6);color:#fff;border-radius:4px;padding:2px 6px;font-size:0.75rem;';
        label.textContent = i;
        tile.appendChild(label);

        tiles.appendChild(tile);

        // Render page
        pdfDoc.getPage(i).then(page => {
            const viewport = page.getViewport({ scale: 1.0 });
            const scale = 210 / viewport.height;
            const scaledViewport = page.getViewport({ scale: Math.max(scale, 0.5) }); // ensure minimum quality
            canvas.height = scaledViewport.height;
            canvas.width = scaledViewport.width;
            page.render({ canvasContext: canvas.getContext('2d'), viewport: scaledViewport });
        });
    }

    // Make tiles drag-and-drop sortable
    let dragEl = null;
    tiles.addEventListener('dragstart', (e) => {
        const tile = e.target.closest('.file-item');
        if (!tile) return;
        dragEl = tile;
        tile.style.opacity = '0.4';
    });
    tiles.addEventListener('dragend', (e) => {
        if (dragEl) dragEl.style.opacity = '1';
    });
    tiles.addEventListener('dragover', (e) => {
        e.preventDefault();
        const tile = e.target.closest('.file-item');
        if (tile && tile !== dragEl) tile.style.border = '2px dashed var(--color-primary)';
    });
    tiles.addEventListener('dragleave', (e) => {
        const tile = e.target.closest('.file-item');
        if (tile) tile.style.border = '';
    });
    tiles.addEventListener('drop', (e) => {
        e.preventDefault();
        const tile = e.target.closest('.file-item');
        if (tile) tile.style.border = '';
        if (dragEl && tile && dragEl !== tile) {
            const allTiles = [...tiles.children];
            const dragIdx = allTiles.indexOf(dragEl);
            const dropIdx = allTiles.indexOf(tile);
            if (dragIdx < dropIdx) tiles.insertBefore(dragEl, tile.nextSibling);
            else tiles.insertBefore(dragEl, tile);
        }
    });
}

async function processReorder(container) {
    const tiles = container.querySelector('.page-tiles');
    if (!tiles) return;
    const order = [...tiles.children].map(t => t.dataset.page).join(',');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('order', order);
    const blob = await callApi('/api/reorder', fd);
    showResult(container, 'reordered_' + uploadedFiles[0].name, blob);
}

// ─── ROTATE ──────────────────────────────────────────────

function renderRotate(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        pdfInfo = await getPdfInfo(files[0]);
        if (pdfInfo) {
            const helper = container.querySelector('.pages-helper');
            if (helper) helper.textContent = `This PDF has ${pdfInfo.page_count} pages`;
            renderRotateTiles(container);
        }
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Rotation Options</p>
        <div class="option-group">
            <label class="option-label">Angle</label>
            <div class="option-radio-group" style="flex-wrap: wrap;">
                <input type="radio" name="rotAngle" value="0" id="rot0" class="option-radio">
                <label for="rot0" class="option-radio-label">0°</label>
                <input type="radio" name="rotAngle" value="90" id="rot90" class="option-radio" checked>
                <label for="rot90" class="option-radio-label">90° CW</label>
                <input type="radio" name="rotAngle" value="180" id="rot180" class="option-radio">
                <label for="rot180" class="option-radio-label">180°</label>
                <input type="radio" name="rotAngle" value="270" id="rot270" class="option-radio">
                <label for="rot270" class="option-radio-label">270° CW</label>
            </div>
            <div style="margin-top:12px; padding: 0 10px; text-align:center;">
                <input type="range" id="rotAngleSlider" min="0" max="360" step="1" value="90" style="width:100%; cursor:pointer;">
                <div id="rotAngleDisplay" style="font-weight:bold; margin-top:5px; color:var(--color-primary)">90°</div>
            </div>
        </div>
        <div class="option-group">
            <label class="option-label">Apply to</label>
            <div class="option-radio-group">
                <input type="radio" name="rotPages" value="all" id="rotAll" class="option-radio" checked>
                <label for="rotAll" class="option-radio-label">All pages</label>
                <input type="radio" name="rotPages" value="custom" id="rotCustom" class="option-radio">
                <label for="rotCustom" class="option-radio-label">Specific pages</label>
            </div>
        </div>
        <div class="option-group" id="rotPagesGroup" style="display:none; transition: all 0.3s;">
            <label class="option-label">Page Numbers</label>
            <input type="text" class="option-input" id="rotPagesInput" placeholder="e.g. 1, 3, 5">
            <p class="pages-helper"></p>
        </div>
    `;
    container.appendChild(opts);

    opts.querySelectorAll('input[name="rotPages"]').forEach(r => {
        r.addEventListener('change', () => {
            document.getElementById('rotPagesGroup').style.display = r.value === 'custom' ? 'block' : 'none';
        });
    });

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔁 Rotate Pages`;
    btn.onclick = () => TOOLS.rotate.process(container);
    container.appendChild(btn);
}

async function renderRotateTiles(container) {
    let tiles = container.querySelector('.page-tiles');
    if (tiles) tiles.remove();

    tiles = document.createElement('div');
    tiles.className = 'page-tiles';
    tiles.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin-top:16px; margin-bottom: 24px; justify-content: flex-start;';

    const actionBtn = container.querySelector('.action-btn');
    if (actionBtn) container.insertBefore(tiles, actionBtn);

    const file = uploadedFiles[0];
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    for (let i = 1; i <= pdfInfo.page_count; i++) {
        const tile = document.createElement('div');
        tile.className = 'file-item rot-tile';
        tile.dataset.page = i;
        tile.style.cssText = 'width:240px;height:340px;display:flex;align-items:center;justify-content:center;flex-direction:column;padding:6px;position:relative;overflow:hidden;background:#fff;box-shadow:0 4px 6px rgba(0,0,0,0.1);border-radius:8px;';
        
        const canvas = document.createElement('canvas');
        canvas.className = 'rot-canvas';
        canvas.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;transition:transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);';
        tile.appendChild(canvas);

        const label = document.createElement('div');
        label.className = 'rot-label';
        label.style.cssText = 'position:absolute;bottom:4px;right:4px;background:rgba(0,0,0,0.6);color:#fff;border-radius:4px;padding:2px 6px;font-size:0.75rem;z-index:2;';
        label.textContent = i;
        tile.appendChild(label);

        tiles.appendChild(tile);

        pdfDoc.getPage(i).then(page => {
            const viewport = page.getViewport({ scale: 1.0 });
            const scale = 340 / viewport.height;
            const scaledViewport = page.getViewport({ scale: Math.max(scale, 0.5) });
            canvas.height = scaledViewport.height;
            canvas.width = scaledViewport.width;
            page.render({ canvasContext: canvas.getContext('2d'), viewport: scaledViewport });
        });
    }

    const updatePreviews = () => {
        const angle = document.getElementById('rotAngleSlider').value;
        const pagesMode = document.querySelector('input[name="rotPages"]:checked').value;
        let customPages = [];
        if (document.getElementById('rotPagesInput').value) {
            const parts = document.getElementById('rotPagesInput').value.split(',');
            parts.forEach(part => {
                part = part.trim();
                if (part.includes('-')) {
                    const [s, e] = part.split('-').map(Number);
                    for (let i = s; i <= e; i++) customPages.push(i);
                } else {
                    const num = parseInt(part);
                    if (!isNaN(num)) customPages.push(num);
                }
            });
        }
        
        tiles.querySelectorAll('.rot-tile').forEach(tile => {
            const pageNum = parseInt(tile.dataset.page);
            const canvas = tile.querySelector('canvas');
            if (pagesMode === 'all' || customPages.includes(pageNum)) {
                canvas.style.transform = `rotate(${angle}deg)`;
            } else {
                canvas.style.transform = `rotate(0deg)`;
            }
        });
    };

    container.querySelectorAll('input[name="rotAngle"], input[name="rotPages"]').forEach(el => {
        el.addEventListener('change', (e) => {
            if (e.target.name === 'rotAngle') {
                const val = e.target.value;
                document.getElementById('rotAngleSlider').value = val;
                document.getElementById('rotAngleDisplay').textContent = val + '°';
            }
            updatePreviews();
        });
    });
    
    document.getElementById('rotAngleSlider').addEventListener('input', (e) => {
        const val = e.target.value;
        document.getElementById('rotAngleDisplay').textContent = val + '°';
        
        // Synchronize with radio if there is an exact match (0, 90, 180, 270)
        const radio = document.querySelector(`input[name="rotAngle"][value="${val}"]`);
        if (radio) {
            radio.checked = true;
        } else {
            // Uncheck all radios if using an arbitrary angle
            container.querySelectorAll('input[name="rotAngle"]').forEach(r => r.checked = false);
            // We need a hidden way to store arbitrary angles when submitting
            // Actually, processRotate reads the checked radio. Let's fix processRotate and our logic:
            // We overrides the process logic to just use the slider value.
        }
        updatePreviews();
    });

    document.getElementById('rotPagesInput').addEventListener('input', updatePreviews);
    
    // Override calculate rotation logic to prioritize slider
    tiles.dataset.getAngle = () => document.getElementById('rotAngleSlider').value;
    
    setTimeout(updatePreviews, 100);
}

async function processRotate(container) {
    const rotSlider = document.getElementById('rotAngleSlider');
    const angle = rotSlider ? rotSlider.value : document.querySelector('input[name="rotAngle"]:checked').value;
    const pagesMode = document.querySelector('input[name="rotPages"]:checked').value;
    const pages = pagesMode === 'all' ? 'all' : document.getElementById('rotPagesInput').value;
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('angle', angle);
    fd.append('pages', pages);
    const blob = await callApi('/api/rotate', fd);
    showResult(container, 'rotated_' + uploadedFiles[0].name, blob);
}

// ─── IMAGES TO PDF ───────────────────────────────────────

function renderImgToPdf(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles.push(...files);
        createFileList(container, uploadedFiles, { draggable: true });
        // Update icon for images
        container.querySelectorAll('.file-item-icon').forEach(el => { el.textContent = 'IMG'; el.style.background = '#2ec4b6'; });
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🖼️ Convert to PDF`;
    btn.onclick = () => TOOLS['img-to-pdf'].process(container);
    container.appendChild(btn);
}

async function processImgToPdf(container) {
    const fd = new FormData();
    uploadedFiles.forEach(f => fd.append('files', f));
    const blob = await callApi('/api/img-to-pdf', fd);
    showResult(container, 'images_combined.pdf', blob, `${uploadedFiles.length} images converted`);
}

// ─── PDF TO IMAGES ───────────────────────────────────────

function renderPdfToImg(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Output Options</p>
        <div class="option-row">
            <div class="option-group">
                <label class="option-label">Format</label>
                <div class="option-radio-group">
                    <input type="radio" name="imgFmt" value="png" id="fmtPng" class="option-radio" checked>
                    <label for="fmtPng" class="option-radio-label">PNG</label>
                    <input type="radio" name="imgFmt" value="jpg" id="fmtJpg" class="option-radio">
                    <label for="fmtJpg" class="option-radio-label">JPG</label>
                </div>
            </div>
            <div class="option-group">
                <label class="option-label">Resolution / Quality</label>
                <select class="option-select" id="imgDpi">
                    <option value="200">200 DPI (Standard)</option>
                    <option value="300" selected>300 DPI (High Quality)</option>
                    <option value="450">450 DPI (Ultra Sharp)</option>
                    <option value="600">600 DPI (Print Quality)</option>
                </select>
            </div>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `📸 Convert to Images`;
    btn.onclick = () => TOOLS['pdf-to-img'].process(container);
    container.appendChild(btn);
}

async function processPdfToImg(container) {
    const fmt = document.querySelector('input[name="imgFmt"]:checked').value;
    const dpi = document.getElementById('imgDpi').value;
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('fmt', fmt);
    fd.append('dpi', dpi);
    const blob = await callApi('/api/pdf-to-img', fd);
    showResult(container, 'pdf_images.zip', blob, 'Download ZIP with images');
}

// ─── PDF TO TEXT ─────────────────────────────────────────

function renderPdfToText(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `📝 Extract Text`;
    btn.onclick = () => TOOLS['pdf-to-text'].process(container);
    container.appendChild(btn);
}

async function processPdfToText(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const result = await callApi('/api/pdf-to-text', fd, 'json');
    showTextResult(container, result.text, result.filename);
}

// ─── COMPRESS ────────────────────────────────────────────

function renderCompress(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Compression Level</p>
        <div class="option-group">
            <div class="option-radio-group">
                <input type="radio" name="compLevel" value="low" id="compLow" class="option-radio">
                <label for="compLow" class="option-radio-label">🟢 Low (Better Quality)</label>
                <input type="radio" name="compLevel" value="medium" id="compMed" class="option-radio" checked>
                <label for="compMed" class="option-radio-label">🟡 Medium (Balanced)</label>
                <input type="radio" name="compLevel" value="high" id="compHigh" class="option-radio">
                <label for="compHigh" class="option-radio-label">🔴 High (Smaller Size)</label>
            </div>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🗜️ Compress PDF`;
    btn.onclick = () => TOOLS.compress.process(container);
    container.appendChild(btn);
}

async function processCompress(container) {
    const level = document.querySelector('input[name="compLevel"]:checked').value;
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('level', level);
    const origSize = uploadedFiles[0].size;
    const blob = await callApi('/api/compress', fd);
    const saved = origSize - blob.size;
    const pct = ((saved / origSize) * 100).toFixed(1);
    showResult(container, 'compressed_' + uploadedFiles[0].name, blob,
        `${formatSize(origSize)} → ${formatSize(blob.size)} (${pct > 0 ? pct + '% smaller' : 'optimized'})`);
}

// ─── OCR ─────────────────────────────────────────────────

function renderOcr(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">OCR Settings</p>
        <div class="option-group">
            <label class="option-label">Language</label>
            <select class="option-select" id="ocrLang">
                <option value="eng" selected>English</option>
                <option value="hin">Hindi</option>
                <option value="fra">French</option>
                <option value="deu">German</option>
                <option value="spa">Spanish</option>
                <option value="ita">Italian</option>
                <option value="por">Portuguese</option>
                <option value="jpn">Japanese</option>
                <option value="kor">Korean</option>
                <option value="chi_sim">Chinese (Simplified)</option>
                <option value="ara">Arabic</option>
                <option value="rus">Russian</option>
            </select>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔍 Run OCR`;
    btn.onclick = () => TOOLS.ocr.process(container);
    container.appendChild(btn);
}

async function processOcr(container) {
    const lang = document.getElementById('ocrLang').value;
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('language', lang);
    showLoading('Running OCR... This may take a while');
    const blob = await callApi('/api/ocr', fd);
    showResult(container, 'searchable_' + uploadedFiles[0].name, blob, 'PDF is now searchable!');
}

// ─── REPAIR ──────────────────────────────────────────────

function renderRepair(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔧 Repair PDF`;
    btn.onclick = () => TOOLS.repair.process(container);
    container.appendChild(btn);
}

async function processRepair(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const blob = await callApi('/api/repair', fd);
    showResult(container, 'repaired_' + uploadedFiles[0].name, blob);
}

// ─── PROTECT ─────────────────────────────────────────────

function renderProtect(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Password</p>
        <div class="option-group">
            <label class="option-label">Enter Password</label>
            <input type="password" class="option-input" id="protectPw" placeholder="Enter a strong password">
        </div>
        <div class="option-group">
            <label class="option-label">Confirm Password</label>
            <input type="password" class="option-input" id="protectPwConfirm" placeholder="Confirm password">
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔒 Protect PDF`;
    btn.onclick = () => TOOLS.protect.process(container);
    container.appendChild(btn);
}

async function processProtect(container) {
    const pw = document.getElementById('protectPw').value;
    const pw2 = document.getElementById('protectPwConfirm').value;
    if (!pw) return showToast('Please enter a password', 'error');
    if (pw !== pw2) return showToast('Passwords do not match', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('password', pw);
    const blob = await callApi('/api/protect', fd);
    showResult(container, 'protected_' + uploadedFiles[0].name, blob, 'PDF is now password-protected');
}

// ─── UNLOCK ──────────────────────────────────────────────

function renderUnlock(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Password</p>
        <div class="option-group">
            <label class="option-label">Enter Current Password</label>
            <input type="password" class="option-input" id="unlockPw" placeholder="Enter the PDF password">
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔓 Unlock PDF`;
    btn.onclick = () => TOOLS.unlock.process(container);
    container.appendChild(btn);
}

async function processUnlock(container) {
    const pw = document.getElementById('unlockPw').value;
    if (!pw) return showToast('Please enter the password', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('password', pw);
    const blob = await callApi('/api/unlock', fd);
    showResult(container, 'unlocked_' + uploadedFiles[0].name, blob);
}

// ─── WATERMARK ───────────────────────────────────────────

function renderWatermark(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Watermark Settings</p>
        <div class="option-group">
            <label class="option-label">Text</label>
            <input type="text" class="option-input" id="wmText" placeholder="e.g. CONFIDENTIAL, DRAFT">
        </div>
        <div class="option-row">
            <div class="option-group">
                <label class="option-label">Position</label>
                <select class="option-select" id="wmPosition">
                    <option value="center">Center (Angled)</option>
                    <option value="diagonal">Diagonal Repeat</option>
                    <option value="top-left">Top Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="bottom-right">Bottom Right</option>
                </select>
            </div>
            <div class="option-group">
                <label class="option-label">Font Size</label>
                <select class="option-select" id="wmFontSize">
                    <option value="24">Small (24pt)</option>
                    <option value="48" selected>Medium (48pt)</option>
                    <option value="72">Large (72pt)</option>
                </select>
            </div>
        </div>
        <div class="option-group">
            <label class="option-label">Opacity: <span id="wmOpacityVal">30%</span></label>
            <input type="range" class="option-input" id="wmOpacity" min="5" max="80" value="30" 
                   style="padding:4px 0" oninput="document.getElementById('wmOpacityVal').textContent=this.value+'%'">
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `💧 Add Watermark`;
    btn.onclick = () => TOOLS.watermark.process(container);
    container.appendChild(btn);
}

async function processWatermark(container) {
    const text = document.getElementById('wmText').value;
    if (!text.trim()) return showToast('Please enter watermark text', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('text', text);
    fd.append('opacity', parseInt(document.getElementById('wmOpacity').value) / 100);
    fd.append('position', document.getElementById('wmPosition').value);
    fd.append('font_size', document.getElementById('wmFontSize').value);
    const blob = await callApi('/api/watermark', fd);
    showResult(container, 'watermarked_' + uploadedFiles[0].name, blob);
}

// ─── PAGE NUMBERS ────────────────────────────────────────

function renderPageNumbers(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Page Number Settings</p>
        <div class="option-row">
            <div class="option-group">
                <label class="option-label">Position</label>
                <select class="option-select" id="pnPosition">
                    <option value="bottom-center" selected>Bottom Center</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="bottom-right">Bottom Right</option>
                    <option value="top-center">Top Center</option>
                    <option value="top-left">Top Left</option>
                    <option value="top-right">Top Right</option>
                </select>
            </div>
            <div class="option-group">
                <label class="option-label">Start Number</label>
                <input type="number" class="option-input" id="pnStart" value="1" min="1">
            </div>
        </div>
        <div class="option-group">
            <label class="option-label">Font Size</label>
            <select class="option-select" id="pnFontSize">
                <option value="10">Small (10pt)</option>
                <option value="12" selected>Medium (12pt)</option>
                <option value="14">Large (14pt)</option>
            </select>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `📄 Add Page Numbers`;
    btn.onclick = () => TOOLS['page-numbers'].process(container);
    container.appendChild(btn);
}

async function processPageNumbers(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('position', document.getElementById('pnPosition').value);
    fd.append('start_number', document.getElementById('pnStart').value);
    fd.append('font_size', document.getElementById('pnFontSize').value);
    const blob = await callApi('/api/page-numbers', fd);
    showResult(container, 'numbered_' + uploadedFiles[0].name, blob);
}

// ─── METADATA ────────────────────────────────────────────

function renderMetadata(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        // Load existing metadata
        const fd = new FormData();
        fd.append('file', files[0]);
        try {
            const resp = await fetch('/api/metadata/read', { method: 'POST', body: fd });
            if (resp.ok) {
                const meta = await resp.json();
                document.getElementById('metaTitle').value = meta.title || '';
                document.getElementById('metaAuthor').value = meta.author || '';
                document.getElementById('metaSubject').value = meta.subject || '';
                document.getElementById('metaKeywords').value = meta.keywords || '';
            }
        } catch(e) {}
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Document Metadata</p>
        <div class="option-row">
            <div class="option-group">
                <label class="option-label">Title</label>
                <input type="text" class="option-input" id="metaTitle" placeholder="Document title">
            </div>
            <div class="option-group">
                <label class="option-label">Author</label>
                <input type="text" class="option-input" id="metaAuthor" placeholder="Author name">
            </div>
        </div>
        <div class="option-group">
            <label class="option-label">Subject</label>
            <input type="text" class="option-input" id="metaSubject" placeholder="Document subject">
        </div>
        <div class="option-group">
            <label class="option-label">Keywords</label>
            <input type="text" class="option-input" id="metaKeywords" placeholder="keyword1, keyword2, keyword3">
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `💾 Save Metadata`;
    btn.onclick = () => TOOLS.metadata.process(container);
    container.appendChild(btn);
}

async function processMetadata(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('title', document.getElementById('metaTitle').value);
    fd.append('author', document.getElementById('metaAuthor').value);
    fd.append('subject', document.getElementById('metaSubject').value);
    fd.append('keywords', document.getElementById('metaKeywords').value);
    const blob = await callApi('/api/metadata', fd);
    showResult(container, 'updated_' + uploadedFiles[0].name, blob, 'Metadata updated');
}

let cropPdfViewport = null;

function renderCrop(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
        await loadCropPreview(files[0]);
    });
    
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title" style="margin-bottom:5px">Crop Margins (points)</p>
        <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:15px">💡 You can also click and drag directly on the preview to crop!</p>
        
        <div style="display:flex; flex-direction:column; gap:20px;">
            <!-- Inputs -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div class="option-group">
                    <label class="option-label">Top</label>
                    <input type="number" class="option-input" id="cropTop" value="0" min="0" oninput="updateCropPreviewVisuals()">
                </div>
                <div class="option-group">
                    <label class="option-label">Bottom</label>
                    <input type="number" class="option-input" id="cropBottom" value="0" min="0" oninput="updateCropPreviewVisuals()">
                </div>
                <div class="option-group">
                    <label class="option-label">Left</label>
                    <input type="number" class="option-input" id="cropLeft" value="0" min="0" oninput="updateCropPreviewVisuals()">
                </div>
                <div class="option-group">
                    <label class="option-label">Right</label>
                    <input type="number" class="option-input" id="cropRight" value="0" min="0" oninput="updateCropPreviewVisuals()">
                </div>
            </div>
            
            <!-- Live Preview Area -->
            <div id="cropPreviewWrapper" style="display:none; text-align:center; padding:15px; background:var(--bg-page); border:1px solid var(--border); border-radius:8px;">
                <p style="font-size:0.85rem; font-weight:600; margin-bottom:10px;">Live Preview</p>
                <!-- This container must establish a positioning context exactly matching the canvas visually -->
                <div id="cropCanvasContainer" style="position:relative; display:inline-block; border:1px solid #ccc; box-shadow: 0 4px 12px rgba(0,0,0,0.1); cursor:crosshair; user-select:none;">
                    <canvas id="cropCanvas" style="display:block; max-width:100%; height:auto;"></canvas>
                    
                    <!-- Dark Overlays -->
                    <div id="cropMaskTop" style="position:absolute; top:0; left:0; width:100%; background:rgba(0,0,0,0.5); pointer-events:none;"></div>
                    <div id="cropMaskBottom" style="position:absolute; bottom:0; left:0; width:100%; background:rgba(0,0,0,0.5); pointer-events:none;"></div>
                    <div id="cropMaskLeft" style="position:absolute; top:0; left:0; height:100%; background:rgba(0,0,0,0.5); pointer-events:none;"></div>
                    <div id="cropMaskRight" style="position:absolute; top:0; right:0; height:100%; background:rgba(0,0,0,0.5); pointer-events:none;"></div>
                    
                    <!-- Crop Border Box -->
                    <div id="cropBoxBorder" style="position:absolute; border:2px dashed var(--color-primary); pointer-events:none;"></div>
                </div>
            </div>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `✂️ Crop Pages`;
    btn.onclick = () => TOOLS.crop.process(container);
    container.appendChild(btn);
    
    setupCropDragging();
}

async function loadCropPreview(file) {
    try {
        const fileUrl = URL.createObjectURL(file);
        const pdf = await pdfjsLib.getDocument(fileUrl).promise;
        const page = await pdf.getPage(1);
        
        cropPdfViewport = page.getViewport({ scale: 1.0 }); // 1 CSS pixel = 1 PDF point at scale 1.0
        
        const canvas = document.getElementById('cropCanvas');
        const ctx = canvas.getContext('2d');
        canvas.width = cropPdfViewport.width;
        canvas.height = cropPdfViewport.height;
        
        await page.render({ canvasContext: ctx, viewport: cropPdfViewport }).promise;
        
        document.getElementById('cropPreviewWrapper').style.display = 'block';
        updateCropPreviewVisuals();
    } catch (err) {
        console.error("Failed to load PDF preview:", err);
    }
}

function updateCropPreviewVisuals() {
    if (!cropPdfViewport) return;
    
    // Read raw inputs
    let top = parseFloat(document.getElementById('cropTop').value) || 0;
    let bottom = parseFloat(document.getElementById('cropBottom').value) || 0;
    let left = parseFloat(document.getElementById('cropLeft').value) || 0;
    let right = parseFloat(document.getElementById('cropRight').value) || 0;
    
    const ptW = cropPdfViewport.width;
    const ptH = cropPdfViewport.height;
    
    // Constrain logic to avoid overlapping boxes
    top = Math.max(0, Math.min(top, ptH - bottom - 10));
    bottom = Math.max(0, Math.min(bottom, ptH - top - 10));
    left = Math.max(0, Math.min(left, ptW - right - 10));
    right = Math.max(0, Math.min(right, ptW - left - 10));
    
    // Update inputs to match constraints
    document.getElementById('cropTop').value = top;
    document.getElementById('cropBottom').value = bottom;
    document.getElementById('cropLeft').value = left;
    document.getElementById('cropRight').value = right;
    
    // Percentages for CSS positioning
    const tPct = (top / ptH) * 100;
    const bPct = (bottom / ptH) * 100;
    const lPct = (left / ptW) * 100;
    const rPct = (right / ptW) * 100;
    
    document.getElementById('cropMaskTop').style.height = tPct + '%';
    document.getElementById('cropMaskBottom').style.height = bPct + '%';
    document.getElementById('cropMaskLeft').style.top = tPct + '%';
    document.getElementById('cropMaskLeft').style.bottom = bPct + '%';
    document.getElementById('cropMaskLeft').style.width = lPct + '%';
    document.getElementById('cropMaskRight').style.top = tPct + '%';
    document.getElementById('cropMaskRight').style.bottom = bPct + '%';
    document.getElementById('cropMaskRight').style.width = rPct + '%';
    
    const border = document.getElementById('cropBoxBorder');
    border.style.top = tPct + '%';
    border.style.bottom = bPct + '%';
    border.style.left = lPct + '%';
    border.style.right = rPct + '%';
}

function setupCropDragging() {
    let isDragging = false;
    let startX, startY;
    
    // We bind it globally but get it when renderCrop runs
    setTimeout(() => {
        const container = document.getElementById('cropCanvasContainer');
        if (!container) return;
        
        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            const rect = container.getBoundingClientRect();
            startX = e.clientX - rect.left;
            startY = e.clientY - rect.top;
        });
        
        window.addEventListener('mousemove', (e) => {
            if (!isDragging || !cropPdfViewport) return;
            const rect = container.getBoundingClientRect();
            const curX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
            const curY = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
            
            const x1 = Math.min(startX, curX);
            const x2 = Math.max(startX, curX);
            const y1 = Math.min(startY, curY);
            const y2 = Math.max(startY, curY);
            
            // Map the drawn physical pixels onto the PDF points
            const ptW = cropPdfViewport.width;
            const ptH = cropPdfViewport.height;
            
            const leftPt = (x1 / rect.width) * ptW;
            const rightPt = ptW - ((x2 / rect.width) * ptW);
            const topPt = (y1 / rect.height) * ptH;
            const bottomPt = ptH - ((y2 / rect.height) * ptH);
            
            document.getElementById('cropLeft').value = Math.round(leftPt);
            document.getElementById('cropRight').value = Math.round(rightPt);
            document.getElementById('cropTop').value = Math.round(topPt);
            document.getElementById('cropBottom').value = Math.round(bottomPt);
            
            updateCropPreviewVisuals();
        });
        
        window.addEventListener('mouseup', () => { isDragging = false; });
    }, 100);
}

async function processCrop(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('top', document.getElementById('cropTop').value);
    fd.append('bottom', document.getElementById('cropBottom').value);
    fd.append('left', document.getElementById('cropLeft').value);
    fd.append('right', document.getElementById('cropRight').value);
    const blob = await callApi('/api/crop', fd);
    showResult(container, 'cropped_' + uploadedFiles[0].name, blob);
}

// ─── HTML TO PDF ─────────────────────────────────────────

function renderHtmlToPdf(container, tool) {
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">HTML to PDF Conversion</p>
        <div class="option-group">
            <label class="option-label">Paste HTML or type content</label>
            <textarea class="option-input" id="htmlInput" rows="12" style="font-family:monospace;min-height:200px;resize:vertical" placeholder="<h1>Hello World</h1>\n<p>This is my PDF content...</p>"></textarea>
        </div>
        <p style="text-align:center;color:var(--text-muted);margin:8px 0">— or upload an HTML file —</p>
    `;
    container.appendChild(opts);

    createUploadZone(container, { ...tool, accept: '.html,.htm,.txt', multi: false }, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        // Read file content into textarea
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('htmlInput').value = e.target.result;
        };
        reader.readAsText(files[0]);
    });

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.innerHTML = `📄 Convert to PDF`;
    btn.onclick = () => TOOLS['html-to-pdf'].process(container);
    container.appendChild(btn);
}

async function processHtmlToPdf(container) {
    const html = document.getElementById('htmlInput').value;
    if (!html.trim()) return showToast('Enter some HTML content', 'error');
    const fd = new FormData();
    fd.append('html_content', html);
    const blob = await callApi('/api/html-to-pdf', fd);
    showResult(container, 'converted.pdf', blob, 'HTML converted to PDF');
}

// ─── PERMISSIONS ─────────────────────────────────────────

function renderPermissions(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Permission Settings</p>
        <div class="option-group">
            <label class="option-label">Owner Password (required)</label>
            <input type="password" class="option-input" id="permOwnerPassword" placeholder="Owner password">
        </div>
        <div class="option-group">
            <label class="option-label">User Password (optional — needed to open)</label>
            <input type="password" class="option-input" id="permUserPassword" placeholder="User password (leave blank for none)">
        </div>
        <p class="options-title" style="margin-top:16px">🚫 Restrict Users From:</p>
        <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:10px">Check a box to <strong>block</strong> that action. Unchecked = allowed.</p>
        <div class="option-group" style="display:flex;flex-direction:column;gap:10px">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="permBlockPrint"> 🖨️ Block Printing
            </label>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="permBlockCopy"> 📋 Block Copying text & images
            </label>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="permBlockEdit"> ✏️ Block Editing / modifying
            </label>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔒 Set Permissions`;
    btn.onclick = () => TOOLS.permissions.process(container);
    container.appendChild(btn);
}

async function processPermissions(container) {
    const ownerPw = document.getElementById('permOwnerPassword').value;
    if (!ownerPw) return showToast('Owner password is required', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('owner_password', ownerPw);
    fd.append('user_password', document.getElementById('permUserPassword').value);
    // Checked = blocked, so allow = NOT checked
    fd.append('allow_printing', !document.getElementById('permBlockPrint').checked);
    fd.append('allow_copying', !document.getElementById('permBlockCopy').checked);
    fd.append('allow_editing', !document.getElementById('permBlockEdit').checked);
    const blob = await callApi('/api/permissions', fd);
    showResult(container, 'restricted_' + uploadedFiles[0].name, blob, 'Permissions set successfully');
}

// ─── REDACTION ───────────────────────────────────────────

function renderRedact(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Redaction Settings</p>
        <div class="option-group">
            <label class="option-label">Search Terms (comma-separated)</label>
            <input type="text" class="option-input" id="redactTerms" placeholder="e.g. confidential, secret, John Doe">
        </div>
        <div class="option-group">
            <label class="option-label">Auto-Detect Patterns</label>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">
                <label style="display:flex;align-items:center;gap:4px;cursor:pointer;padding:6px 12px;border-radius:8px;background:var(--bg-card);border:1px solid var(--border)">
                    <input type="checkbox" class="redactPattern" value="email"> 📧 Emails
                </label>
                <label style="display:flex;align-items:center;gap:4px;cursor:pointer;padding:6px 12px;border-radius:8px;background:var(--bg-card);border:1px solid var(--border)">
                    <input type="checkbox" class="redactPattern" value="phone"> 📱 Phone Numbers
                </label>
                <label style="display:flex;align-items:center;gap:4px;cursor:pointer;padding:6px 12px;border-radius:8px;background:var(--bg-card);border:1px solid var(--border)">
                    <input type="checkbox" class="redactPattern" value="ssn"> 🔢 SSN
                </label>
                <label style="display:flex;align-items:center;gap:4px;cursor:pointer;padding:6px 12px;border-radius:8px;background:var(--bg-card);border:1px solid var(--border)">
                    <input type="checkbox" class="redactPattern" value="credit_card"> 💳 Credit Cards
                </label>
            </div>
        </div>
        <p class="options-title" style="margin-top:16px">🔒 After Redaction — Restrict:</p>
        <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:10px">Check a box to <strong>block</strong> that action on the output PDF.</p>
        <div class="option-group" style="display:flex;flex-direction:column;gap:10px">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="redactBlockPrint"> 🖨️ Block Printing
            </label>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="redactBlockCopy" checked> 📋 Block Copying text & images
            </label>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="redactBlockEdit" checked> ✏️ Block Editing / modifying
            </label>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `█ Redact Document`;
    btn.onclick = () => TOOLS.redact.process(container);
    container.appendChild(btn);
}

async function processRedact(container) {
    const terms = document.getElementById('redactTerms').value;
    const patterns = [...document.querySelectorAll('.redactPattern:checked')].map(cb => cb.value).join(',');
    if (!terms.trim() && !patterns) return showToast('Enter terms or select patterns to redact', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('terms', terms);
    fd.append('patterns', patterns);
    // Restriction options (checked = blocked, so allow = NOT checked)
    fd.append('allow_printing', !document.getElementById('redactBlockPrint').checked);
    fd.append('allow_copying', !document.getElementById('redactBlockCopy').checked);
    fd.append('allow_editing', !document.getElementById('redactBlockEdit').checked);
    const blob = await callApi('/api/redact', fd);
    showResult(container, 'redacted_' + uploadedFiles[0].name, blob, 'Sensitive data redacted');
}

// ─── E-SIGN ─────────────────────────────────────────────

let signCanvas, signCtx, isDrawing = false;
let signPdfViewport = null;
let uploadedSigImage = null; // store uploaded signature file

function renderEsign(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
        await loadEsignPreview(files[0]);
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Create Your Signature</p>
        
        <div style="display:flex; flex-direction:column; gap:20px;">
            <div style="display:grid; grid-template-columns:1fr; gap:15px; padding:15px; border:1px solid var(--border); border-radius:8px;">
                <div class="option-group">
                    <label class="option-label">Option 1: Draw Your Signature</label>
                    <canvas id="signatureCanvas" width="500" height="150" style="border:2px solid var(--border);border-radius:12px;background:#fff;cursor:crosshair;width:100%;touch-action:none"></canvas>
                    <div style="display:flex;gap:8px;margin-top:8px">
                        <button type="button" class="download-btn" id="clearSignBtn" style="padding:6px 14px;font-size:0.82rem;background:#6c757d">🗑 Clear</button>
                    </div>
                </div>
                <div style="text-align:center; color:var(--text-muted);">— OR —</div>
                <div class="option-group">
                    <label class="option-label">Option 2: Type Signature</label>
                    <input type="text" class="option-input" id="signatureText" placeholder="John Doe" style="font-family:cursive,serif;font-size:1.4rem" oninput="document.getElementById('sigImageInput').value=''">
                </div>
                <div style="text-align:center; color:var(--text-muted);">— OR —</div>
                <div class="option-group">
                    <label class="option-label">Option 3: Upload Image</label>
                    <input type="file" id="sigImageInput" accept="image/*" class="option-input" style="padding:8px" onchange="document.getElementById('signatureText').value='';">
                </div>
            </div>

            <!-- Visual Preview Area -->
            <div id="esignPreviewWrapper" style="display:none; text-align:center; padding:15px; background:var(--bg-page); border:1px solid var(--border); border-radius:8px;">
                <p style="font-size:0.85rem; font-weight:600; margin-bottom:10px;">Visual Placement</p>
                <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:15px">💡 Drag and resize the blue box to position your signature.</p>
                
                <div id="esignCanvasContainer" style="position:relative; display:inline-block; border:1px solid #ccc; box-shadow: 0 4px 12px rgba(0,0,0,0.1); user-select:none;">
                    <canvas id="esignCanvas" style="display:block; max-width:100%; height:auto;"></canvas>
                    
                    <!-- Draggable/Resizable Signature Box -->
                    <div id="esignSigBox" style="position:absolute; top:80%; left:10%; width:30%; height:8%; border:2px solid #007bff; background:rgba(0,123,255,0.2); cursor:move; resize:both; overflow:hidden; display:flex; align-items:center; justify-content:center; color:#0056b3; font-weight:bold; font-size:1vw;">
                        Signature Here
                    </div>
                </div>
                
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:15px; text-align:left;">
                    <div class="option-group">
                        <label class="option-label">Target Page</label>
                        <input type="number" class="option-input" id="signPage" value="1" min="1">
                    </div>
                </div>
            </div>
            
            <!-- Hidden inputs to track physical points for backend -->
            <input type="hidden" id="signX" value="100">
            <input type="hidden" id="signY" value="100">
            <input type="hidden" id="signWidth" value="200">
            <input type="hidden" id="signHeight" value="80">
        </div>
    `;
    container.appendChild(opts);

    // Setup drawing canvas
    setTimeout(() => {
        signCanvas = document.getElementById('signatureCanvas');
        signCtx = signCanvas.getContext('2d');
        signCtx.strokeStyle = '#1a1a2e';
        signCtx.lineWidth = 2.5;
        signCtx.lineCap = 'round';
        signCtx.lineJoin = 'round';

        const getPos = (e) => {
            const rect = signCanvas.getBoundingClientRect();
            const scaleX = signCanvas.width / rect.width;
            const scaleY = signCanvas.height / rect.height;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
        };

        const drawStart = (e) => { isDrawing = true; const p = getPos(e); signCtx.beginPath(); signCtx.moveTo(p.x, p.y); document.getElementById('signatureText').value=''; document.getElementById('sigImageInput').value=''; };
        const drawMove = (e) => { if (!isDrawing) return; const p = getPos(e); signCtx.lineTo(p.x, p.y); signCtx.stroke(); };
        const drawEnd = () => { isDrawing = false; };

        signCanvas.addEventListener('mousedown', drawStart);
        signCanvas.addEventListener('mousemove', drawMove);
        signCanvas.addEventListener('mouseup', drawEnd);
        signCanvas.addEventListener('mouseleave', drawEnd);
        signCanvas.addEventListener('touchstart', (e) => { e.preventDefault(); drawStart(e); });
        signCanvas.addEventListener('touchmove', (e) => { e.preventDefault(); drawMove(e); });
        signCanvas.addEventListener('touchend', drawEnd);

        document.getElementById('clearSignBtn').onclick = () => {
            signCtx.clearRect(0, 0, signCanvas.width, signCanvas.height);
        };
        
        setupEsignInteraction();
    }, 100);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `✍️ Sign PDF`;
    btn.onclick = () => TOOLS.esign.process(container);
    container.appendChild(btn);
}

async function loadEsignPreview(file) {
    try {
        const fileUrl = URL.createObjectURL(file);
        const pdf = await pdfjsLib.getDocument(fileUrl).promise;
        const page = await pdf.getPage(1);
        
        signPdfViewport = page.getViewport({ scale: 1.0 });
        
        const canvas = document.getElementById('esignCanvas');
        const ctx = canvas.getContext('2d');
        canvas.width = signPdfViewport.width;
        canvas.height = signPdfViewport.height;
        
        await page.render({ canvasContext: ctx, viewport: signPdfViewport }).promise;
        
        document.getElementById('esignPreviewWrapper').style.display = 'block';
        updateEsignHiddenFields();
    } catch (err) {
        console.error("Failed to load PDF preview:", err);
    }
}

function setupEsignInteraction() {
    let isDragging = false;
    let startX, startY, startLeft, startTop;
    const box = document.getElementById('esignSigBox');
    const container = document.getElementById('esignCanvasContainer');
    
    // Create a MutationObserver to listen for CSS resize changes on the box!
    const observer = new MutationObserver(() => updateEsignHiddenFields());
    observer.observe(box, { attributes: true, attributeFilter: ['style'] });
    
    box.addEventListener('mousedown', (e) => {
        // Don't drag if clicking bottom-right corner (CSS resize handle)
        if (e.offsetX > box.clientWidth - 15 && e.offsetY > box.clientHeight - 15) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startLeft = parseFloat(box.style.left || 10);
        startTop = parseFloat(box.style.top || 80);
        e.preventDefault(); // Stop text selection
    });
    
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const rect = container.getBoundingClientRect();
        const dx = ((e.clientX - startX) / rect.width) * 100;
        const dy = ((e.clientY - startY) / rect.height) * 100;
        
        let newLeft = startLeft + dx;
        let newTop = startTop + dy;
        
        box.style.left = newLeft + '%';
        box.style.top = newTop + '%';
        updateEsignHiddenFields();
    });
    
    window.addEventListener('mouseup', () => { isDragging = false; });
}

function updateEsignHiddenFields() {
    if (!signPdfViewport) return;
    const box = document.getElementById('esignSigBox');
    const container = document.getElementById('esignCanvasContainer');
    
    // Box dimensions in percentages or pixels
    const bounds = container.getBoundingClientRect();
    const boxBounds = box.getBoundingClientRect();
    
    // CSS layout gives us left and top. We need to convert back to PDF Points
    // Left (x) = (boxLeftOffset / containerWidth) * pdfWidthPts
    const leftPct = (boxBounds.left - bounds.left) / bounds.width;
    const rightPct = (boxBounds.right - bounds.left) / bounds.width;
    const topPct = (boxBounds.top - bounds.top) / bounds.height;
    const bottomPct = (boxBounds.bottom - bounds.top) / bounds.height;
    
    const ptW = signPdfViewport.width;
    const ptH = signPdfViewport.height;
    
    const xPts = leftPct * ptW;
    const widthPts = (rightPct - leftPct) * ptW;
    const heightPts = (bottomPct - topPct) * ptH;
    
    // IMPORTANT: Backend PyPDF/ReportLab uses BOTTOM-LEFT coordinate system for drawing.
    // CSS Top is from the top. So Y from the bottom is: ptH - bottomPt
    const yPts = ptH - (bottomPct * ptH);
    
    document.getElementById('signX').value = xPts;
    document.getElementById('signY').value = yPts;
    document.getElementById('signWidth').value = widthPts;
    document.getElementById('signHeight').value = heightPts;
}

async function processEsign(container) {
    const signText = document.getElementById('signatureText').value;
    const sigFileInput = document.getElementById('sigImageInput');
    const page = document.getElementById('signPage').value;
    
    // Read the sync'd PDF points
    const x = document.getElementById('signX').value;
    const y = document.getElementById('signY').value;
    const w = document.getElementById('signWidth').value;
    const h = document.getElementById('signHeight').value;

    // Check if canvas has drawing
    const canvasData = signCanvas.toDataURL('image/png');
    const blankCanvas = document.createElement('canvas');
    blankCanvas.width = signCanvas.width;
    blankCanvas.height = signCanvas.height;
    const isCanvasBlank = canvasData === blankCanvas.toDataURL('image/png');

    const hasUpload = sigFileInput.files.length > 0;

    if (isCanvasBlank && !signText.trim() && !hasUpload) {
        return showToast('Draw, type, or upload a signature first', 'error');
    }

    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    
    if (hasUpload) {
        const reader = new FileReader();
        await new Promise(r => { reader.onload = r; reader.readAsDataURL(sigFileInput.files[0]); });
        fd.append('signature_data', reader.result); // Base64 picture
    } else if (!isCanvasBlank) {
        fd.append('signature_data', canvasData);
    } else {
        fd.append('signature_text', signText);
        fd.append('font_size', Math.max(12, Math.round(h))); // Map height of box to font size, min 12pt
    }
    
    fd.append('page', page);
    fd.append('x', x);
    fd.append('y', y);
    fd.append('width', w);
    fd.append('height', h);
    
    const blob = await callApi('/api/esign', fd);
    showResult(container, 'signed_' + uploadedFiles[0].name, blob, 'Signature added');
}

// ─── COMPARE PDFs ────────────────────────────────────────

function renderCompare(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles.push(...files);
        if (uploadedFiles.length > 2) uploadedFiles = uploadedFiles.slice(0, 2);
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `📊 Compare PDFs`;
    btn.onclick = () => TOOLS.compare.process(container);
    container.appendChild(btn);
}

async function processCompare(container) {
    if (uploadedFiles.length < 2) return showToast('Upload exactly 2 PDFs to compare', 'error');
    const fd = new FormData();
    fd.append('files', uploadedFiles[0]);
    fd.append('files', uploadedFiles[1]);
    const data = await callApi('/api/compare', fd, 'json');

    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';

    if (data.identical) {
        area.innerHTML = `
            <div class="result-icon" style="color:#2ecc71">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
            </div>
            <p class="result-title">Documents are identical!</p>
            <p class="result-info">No text differences found</p>
        `;
    } else {
        area.innerHTML = `
            <p class="result-title">Differences Found</p>
            <div style="display:flex;gap:20px;margin:12px 0;justify-content:center">
                <div style="padding:10px 20px;background:rgba(46,204,113,0.1);border-radius:8px;text-align:center">
                    <div style="font-size:1.5rem;font-weight:700;color:#2ecc71">+${data.added_lines}</div>
                    <div style="font-size:0.8rem;color:var(--text-muted)">Added</div>
                </div>
                <div style="padding:10px 20px;background:rgba(231,76,60,0.1);border-radius:8px;text-align:center">
                    <div style="font-size:1.5rem;font-weight:700;color:#e74c3c">-${data.removed_lines}</div>
                    <div style="font-size:0.8rem;color:var(--text-muted)">Removed</div>
                </div>
            </div>
            <div style="max-height:400px;overflow:auto;background:var(--bg-card);border-radius:12px;padding:16px;text-align:left;width:100%;margin-top:12px">
                <pre style="white-space:pre-wrap;font-family:monospace;font-size:0.85rem;color:var(--text-primary)">${escapeHtml(data.diff)}</pre>
            </div>
        `;
    }
    container.appendChild(area);
}

// ─── SEARCH PDF ──────────────────────────────────────────

function renderSearch(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Search Options</p>
        <div class="option-group">
            <label class="option-label">Search Query</label>
            <input type="text" class="option-input" id="searchQuery" placeholder="Enter text to search for...">
        </div>
        <div class="option-group">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="searchCaseSensitive"> Case Sensitive
            </label>
        </div>
    `;
    container.appendChild(opts);

    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.disabled = true;
    btn.innerHTML = `🔍 Search`;
    btn.onclick = () => TOOLS.search.process(container);
    container.appendChild(btn);
}

async function processSearch(container) {
    const query = document.getElementById('searchQuery').value;
    if (!query.trim()) return showToast('Enter search text', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('query', query);
    fd.append('case_sensitive', document.getElementById('searchCaseSensitive').checked);
    const data = await callApi('/api/search', fd, 'json');

    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';

    if (data.total_matches === 0) {
        area.innerHTML = `
            <p class="result-title">No Results</p>
            <p class="result-info">"${escapeHtml(query)}" not found in this PDF</p>
        `;
    } else {
        let resultsHtml = data.results.map(r => `
            <div style="padding:10px 14px;background:var(--bg-card);border-radius:8px;border-left:3px solid var(--primary);margin-bottom:6px;text-align:left">
                <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px">Page ${r.page}, Line ${r.line} (${r.count} match${r.count > 1 ? 'es' : ''})</div>
                <div style="font-size:0.9rem">${escapeHtml(r.text)}</div>
            </div>
        `).join('');

        area.innerHTML = `
            <p class="result-title">Found ${data.total_matches} match${data.total_matches > 1 ? 'es' : ''}</p>
            <p class="result-info">Across ${data.pages_with_matches} page${data.pages_with_matches > 1 ? 's' : ''}</p>
            <div style="max-height:400px;overflow-y:auto;width:100%;margin-top:12px">${resultsHtml}</div>
        `;
    }
    container.appendChild(area);
}

// ─── ADD TEXT ─────────────────────────────────────────────

let addTextPdfViewport = null;
let addTextElements = [];

function renderAddText(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        await loadAddTextPreview(files[0]);
        updateActionBtn();
    });
    
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Visual PDF Editor</p>
        <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:15px">
            💡 Add text boxes or use the Eraser to visually white-out existing PDF text!
        </p>
        
        <div style="display:flex; gap:10px; margin-bottom:15px; justify-content:center;">
            <button type="button" class="download-btn" style="padding:8px 16px; font-size:0.9rem;" onclick="spawnPdfElement('text')">➕ Add Text Box</button>
            <button type="button" class="download-btn" style="padding:8px 16px; font-size:0.9rem; background:var(--color-danger);" onclick="spawnPdfElement('eraser')">🧽 Add Eraser</button>
        </div>
        
        <div style="display:flex; gap:15px; margin-bottom:15px; justify-content:center; align-items:center;">
            <label style="font-size:0.9rem;font-weight:600;">Text Tool Options:</label>
            <input type="number" id="pdfEditorFontSize" value="14" min="6" max="100" style="width:60px; padding:4px;" title="Font Size">
            <input type="color" id="pdfEditorColor" value="#000000" style="width:40px; height:30px; border:none; padding:0; cursor:pointer;" title="Text Color">
        </div>

        <!-- Live Preview Area -->
        <div id="addTextPreviewWrapper" style="display:none; text-align:center; padding:15px; background:var(--bg-page); border:1px solid var(--border); border-radius:8px;">
            <div id="addTextCanvasContainer" style="position:relative; display:inline-block; border:1px solid #ccc; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                <canvas id="addTextCanvas" style="display:block; max-width:100%; height:auto;"></canvas>
                <!-- Dynamically spawned elements go here -->
            </div>
            
            <div style="display:grid; grid-template-columns:1fr; margin-top:15px; text-align:left;">
                <div class="option-group">
                    <label class="option-label">Target Page</label>
                    <input type="number" class="option-input" id="addTextPage" value="1" min="1" onchange="reloadAddTextPreview()">
                </div>
            </div>
        </div>
    `;
    container.appendChild(opts);
    
    const btn = document.createElement('button');
    btn.className = 'action-btn'; 
    btn.disabled = true;
    btn.innerHTML = `💾 Save Edits`; 
    btn.onclick = () => TOOLS['add-text'].process(container);
    container.appendChild(btn);
}

// PDF Preview Lazy Renderer global maps mapping toolPrefix -> PageNum -> Viewport
const pdfViewports = new Map();

async function renderScrollablePdfPreview(file, wrapperId, containerClassCssName) {
    const fileUrl = URL.createObjectURL(file);
    const pdf = await pdfjsLib.getDocument(fileUrl).promise;
    window[`${containerClassCssName}_pdf`] = pdf;
    
    if (!pdfViewports.has(containerClassCssName)) {
        pdfViewports.set(containerClassCssName, new Map());
    }
    
    const wrapper = document.getElementById(wrapperId);
    wrapper.innerHTML = '';
    wrapper.style.maxHeight = '70vh';
    wrapper.style.overflowY = 'auto';
    wrapper.style.padding = '20px 0';
    wrapper.style.background = 'var(--bg-card)';
    wrapper.style.border = '1px solid var(--border)';
    wrapper.style.borderRadius = '8px';
    wrapper.style.boxShadow = 'inset 0 4px 10px rgba(0,0,0,0.05)';
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(async entry => {
            if (entry.isIntersecting && !entry.target.dataset.rendered) {
                entry.target.dataset.rendered = "true";
                const pageNum = parseInt(entry.target.dataset.page);
                const page = await pdf.getPage(pageNum);
                const viewport = page.getViewport({ scale: 1.0 });
                
                pdfViewports.get(containerClassCssName).set(pageNum, viewport);
                
                entry.target.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
                
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                canvas.style.display = 'block';
                canvas.style.width = '100%';
                canvas.style.height = '100%';
                
                const ctx = canvas.getContext('2d');
                await page.render({ canvasContext: ctx, viewport }).promise;
                entry.target.appendChild(canvas);
            }
        });
    }, { root: wrapper, rootMargin: '400px' });

    for (let i = 1; i <= pdf.numPages; i++) {
        const pageDiv = document.createElement('div');
        pageDiv.className = `${containerClassCssName}-page-container pdf-page-container`;
        pageDiv.dataset.page = i;
        pageDiv.style.position = 'relative'; 
        pageDiv.style.width = '80%';
        pageDiv.style.margin = '0 auto 20px auto';
        pageDiv.style.aspectRatio = '1 / 1.414'; 
        pageDiv.style.background = 'white';
        pageDiv.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        pageDiv.style.overflow = 'hidden'; // clip bounds exactly to the page
        
        // We will set pt-width/height once the first page is rendered or just pre-fetch them
        // For simplicity, we can fetch all page viewports once if doc is not huge
        const p = await pdf.getPage(i);
        const vp = p.getViewport({ scale: 1.0 });
        pageDiv.dataset.ptWidth = vp.width;
        pageDiv.dataset.ptHeight = vp.height;

        wrapper.appendChild(pageDiv);
        observer.observe(pageDiv);
    }
    wrapper.style.display = 'block';
}

async function loadAddTextPreview(file) {
    try {
        await renderScrollablePdfPreview(file, 'addTextPreviewWrapper', 'addText');
    } catch (err) {
        console.error("Failed to load PDF preview:", err);
    }
}

async function reloadAddTextPreview() {
    if (!uploadedFiles || uploadedFiles.length === 0) return;
    document.querySelectorAll('.pdf-editor-element').forEach(el => el.remove());
    await loadAddTextPreview(uploadedFiles[0]);
}

function spawnPdfElement(type) {
    const targetPageStr = document.getElementById('addTextPage').value || 1;
    const container = document.querySelector(`.addText-page-container[data-page="${targetPageStr}"]`);
    if (!container || !pdfViewports.has('addText')) return showToast('Wait for PDF preview load', 'error');
    
    // Auto scroll into view
    container.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    const el = document.createElement('div');
    el.className = 'pdf-editor-element';
    el.style.position = 'absolute';
    el.style.top = '10%';
    el.style.left = '10%';
    el.style.boxSizing = 'border-box';
    el.style.border = '2px dashed #007bff';
    el.style.cursor = 'move';
    el.style.overflow = 'hidden';
    
    const delBtn = document.createElement('div');
    delBtn.innerHTML = '×';
    delBtn.style.position = 'absolute';
    delBtn.style.top = '0';
    delBtn.style.right = '0';
    delBtn.style.background = 'red';
    delBtn.style.color = 'white';
    delBtn.style.cursor = 'pointer';
    delBtn.style.padding = '0 5px';
    delBtn.style.fontSize = '12px';
    delBtn.style.zIndex = '10';
    delBtn.onclick = () => el.remove();
    el.appendChild(delBtn);

    if (type === 'text') {
        el.dataset.type = 'text';
        el.style.width = '30%';
        el.style.minHeight = '5%';
        el.style.color = document.getElementById('pdfEditorColor').value;
        const fontSize = document.getElementById('pdfEditorFontSize').value || 14;
        el.dataset.fontSize = fontSize;
        el.style.backgroundColor = 'rgba(255, 255, 255, 0.4)';
        
        const textInput = document.createElement('div');
        textInput.contentEditable = true;
        textInput.style.width = '100%';
        textInput.style.height = '100%';
        textInput.style.padding = '5px';
        textInput.style.outline = 'none';
        textInput.style.fontFamily = 'Helvetica, Arial, sans-serif';
        textInput.style.fontSize = '16px';
        textInput.className = 'editor-text-content';
        textInput.innerText = 'New Text';
        el.appendChild(textInput);
        
        textInput.addEventListener('mousedown', (e) => e.stopPropagation());
    } else if (type === 'eraser') {
        el.dataset.type = 'eraser';
        el.style.width = '15%';
        el.style.height = '5%';
        el.style.backgroundColor = 'white';
        el.style.border = '2px solid red';
        el.style.resize = 'both';
        
        const lbl = document.createElement('div');
        lbl.style.position = 'absolute';
        lbl.style.inset = '0';
        lbl.style.display = 'flex';
        lbl.style.alignItems = 'center';
        lbl.style.justifyContent = 'center';
        lbl.style.color = 'red';
        lbl.style.opacity = '0.5';
        lbl.style.pointerEvents = 'none';
        lbl.innerText = 'ERASER';
        el.appendChild(lbl);
    }
    
    let isDragging = false;
    let startX, startY, startLeft, startTop;
    
    el.addEventListener('mousedown', (e) => {
        if (e.target === delBtn) return;
        if (e.offsetX > el.clientWidth - 15 && e.offsetY > el.clientHeight - 15 && type === 'eraser') return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startLeft = parseFloat(el.style.left) || 0;
        startTop = parseFloat(el.style.top) || 0;
        e.preventDefault();
    });
    
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const rect = container.getBoundingClientRect();
        const dx = ((e.clientX - startX) / rect.width) * 100;
        const dy = ((e.clientY - startY) / rect.height) * 100;
        el.style.left = (startLeft + dx) + '%';
        el.style.top = (startTop + dy) + '%';
    });
    
    window.addEventListener('mouseup', () => isDragging = false);
    
    container.appendChild(el);
}

async function processAddText(baseContainer) {
    const payloadElements = [];
    const pages = document.querySelectorAll('.pdf-page-container');
    
    pages.forEach(container => {
        const pageNum = parseInt(container.dataset.page);
        const ptW = parseFloat(container.dataset.ptWidth);
        const ptH = parseFloat(container.dataset.ptHeight);
        const cRect = container.getBoundingClientRect();
        
        container.querySelectorAll('.pdf-editor-element').forEach(el => {
            const rect = el.getBoundingClientRect();
            const leftPct = (rect.left - cRect.left) / cRect.width;
            const topPct = (rect.top - cRect.top) / cRect.height;
            const widthPct = rect.width / cRect.width;
            const heightPct = rect.height / cRect.height;
            
            if (el.dataset.type === 'text') {
                payloadElements.push({
                    type: 'text',
                    page: pageNum,
                    text: el.querySelector('.editor-text-content').innerText,
                    x: leftPct * ptW,
                    y: ptH - (topPct * ptH) - (heightPct * ptH),
                    width: widthPct * ptW,
                    height: heightPct * ptH,
                    fontSize: parseInt(el.dataset.fontSize) || 14,
                    color: el.style.color || '#000000'
                });
            } else if (el.dataset.type === 'eraser') {
                payloadElements.push({
                    type: 'eraser',
                    page: pageNum,
                    x: leftPct * ptW,
                    y: ptH - (topPct * ptH) - (heightPct * ptH),
                    width: widthPct * ptW,
                    height: heightPct * ptH
                });
            }
        });
    });

    if (payloadElements.length === 0) return showToast('Add at least one element', 'error');

    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('elements', JSON.stringify(payloadElements));
    
    const blob = await callApi('/api/add-text', fd);
    showResult(baseContainer, 'edited_' + uploadedFiles[0].name, blob, 'Elements applied');
}

function renderAddImage(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        await renderScrollablePdfPreview(files[0], 'addImageScrollArea', 'addImage');
        updateActionBtn();
    });
    
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Visual Image Placement</p>
        <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:15px">
            💡 Upload an image below, then it will appear on the PDF. drag and resize it directly!
        </p>
        
        <div class="option-group" style="text-align:center;">
            <input type="file" id="addImageFile" accept="image/*" class="option-input" style="padding:10px" onchange="spawnImageElement(this)">
        </div>

        <!-- Scroll Area -->
        <div id="addImageScrollArea" class="pdf-v" style="max-height:600px; overflow-y:auto; background:var(--bg-lighter); padding:20px; border-radius:8px; border:1px solid var(--border); margin-top:15px">
             <div style="text-align:center; color:var(--text-secondary); padding:40px">
                Upload a PDF to see preview
             </div>
        </div>
    `;
    container.appendChild(opts);
    
    const btn = document.createElement('button');
    btn.className = 'action-btn'; 
    btn.disabled = true;
    btn.innerHTML = `🖼️ Add Image`; 
    btn.onclick = () => processAddImage(container);
    container.appendChild(btn);
}

function spawnImageElement(inputEl) {
    if (!inputEl.files || inputEl.files.length === 0) return;
    
    const container = document.querySelector('.pdf-page-container'); 
    if (!container) return showToast('Please select a PDF first', 'error');
    
    const file = inputEl.files[0];
    const reader = new FileReader();
    
    reader.onload = (e) => {
        const el = document.createElement('div');
        el.className = 'pdf-drag-element';
        el.dataset.type = 'image';
        el.style.position = 'absolute';
        el.style.top = '10%';
        el.style.left = '10%';
        el.style.width = '30%';
        el.style.height = 'auto';
        el.style.cursor = 'move';
        el.style.border = '2px dashed var(--accent)';
        el.style.boxSizing = 'border-box';
        el.style.resize = 'both';
        el.style.overflow = 'hidden';
        
        const img = document.createElement('img');
        img.src = e.target.result;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.display = 'block';
        img.style.pointerEvents = 'none';
        el.appendChild(img);
        
        setupDraggable(el, container);
        container.appendChild(el);
    };
    reader.readAsDataURL(file);
}

async function processAddImage(baseContainer) {
    const imgInput = document.getElementById('addImageFile');
    if (!imgInput.files.length) return showToast('Select an image to add', 'error');
    
    const payload = [];
    const pages = document.querySelectorAll('.pdf-page-container');
    
    pages.forEach(container => {
        const pageNum = parseInt(container.dataset.page);
        const ptW = parseFloat(container.dataset.ptWidth);
        const ptH = parseFloat(container.dataset.ptHeight);
        const cRect = container.getBoundingClientRect();
        
        container.querySelectorAll('.pdf-drag-element').forEach(el => {
            const rect = el.getBoundingClientRect();
            const leftPct = (rect.left - cRect.left) / cRect.width;
            const topPct = (rect.top - cRect.top) / cRect.height;
            const widthPct = rect.width / cRect.width;
            const heightPct = rect.height / cRect.height;
            
            payload.push({
                page: pageNum,
                x: leftPct * ptW,
                y: ptH - (topPct * ptH) - (heightPct * ptH),
                width: widthPct * ptW,
                height: heightPct * ptH
            });
        });
    });

    if (payload.length === 0) return showToast('Place image on a page', 'error');
    
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('image', imgInput.files[0]);
    fd.append('elements', JSON.stringify(payload));
    
    const blob = await callApi('/api/add-image', fd);
    showResult(baseContainer, 'edited_' + uploadedFiles[0].name, blob, 'Image added');
}

// ─── ADD SHAPES ──────────────────────────────────────────

function renderAddShapes(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        await renderScrollablePdfPreview(files[0], 'addShapesScrollArea', 'shapes');
        updateActionBtn();
    });
    
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Universal Shapes</p>
        <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:15px">
            💡 Select a shape and page, then click "Spawn" to place it. Drag and resize over the PDF!
        </p>
        
        <div class="option-row" style="margin-bottom:15px">
             <div class="option-group">
                <label class="option-label">Shape Type</label>
                <select class="option-input" id="shapeType">
                    <option value="rect">Rectangle</option>
                    <option value="circle">Circle</option>
                    <option value="arrow">Arrow</option>
                    <option value="line">Line</option>
                </select>
            </div>
             <div class="option-group">
                <label class="option-label">Page</label>
                <input type="number" class="option-input" id="shapePage" value="1" min="1" style="width:70px">
            </div>
            <div class="option-group">
                <label class="option-label">Stroke</label>
                <input type="color" class="option-input" id="shapeStroke" value="#e74c3c" style="width:50px;padding:2px">
            </div>
             <div class="option-group">
                <label class="option-label">Fill</label>
                <input type="color" class="option-input" id="shapeFill" value="#ffffff" style="width:50px;padding:2px">
            </div>
             <div class="option-group">
                <label class="option-label">Width</label>
                <input type="number" class="option-input" id="shapeLW" value="2" min="1" max="20" style="width:60px">
            </div>
        </div>
        <button type="button" class="download-btn" style="width:100%;margin-bottom:20px" onclick="spawnShapeElement()">✨ Spawn New Shape</button>

        <div id="addShapesScrollArea" class="pdf-v" style="max-height:600px; overflow-y:auto; background:var(--bg-lighter); padding:20px; border-radius:8px; border:1px solid var(--border)">
             <div style="text-align:center; color:var(--text-secondary); padding:40px">
                Upload a PDF to see preview
             </div>
        </div>
    `;
    container.appendChild(opts);
    
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `🎨 Apply Shapes to PDF`; btn.onclick = () => processAddShapes(container);
    container.appendChild(btn);
}

function spawnShapeElement() {
    const type = document.getElementById('shapeType').value;
    const pageNum = document.getElementById('shapePage').value || 1;
    const container = document.querySelector(`.shapes-page-container[data-page="${pageNum}"]`);
    if (!container) return showToast('Please select a valid page', 'error');
    
    const stroke = document.getElementById('shapeStroke').value || '#e74c3c';
    const fill = document.getElementById('shapeFill').value || 'transparent';
    const lw = document.getElementById('shapeLW').value || 2;
    
    const el = document.createElement('div');
    el.className = 'pdf-shape-element';
    el.dataset.type = type;
    el.dataset.stroke = stroke;
    el.dataset.fill = fill;
    el.dataset.lw = lw;
    
    el.style.position = 'absolute';
    el.style.top = '20%';
    el.style.left = '20%';
    el.style.width = '20%';
    el.style.height = '15%';
    el.style.cursor = 'move';
    el.style.resize = 'both';
    el.style.overflow = 'hidden';
    el.style.boxSizing = 'border-box';
    
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.pointerEvents = 'none';
    
    if (type === 'rect') {
        const shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        shape.setAttribute('x', '0');
        shape.setAttribute('y', '0');
        shape.setAttribute('width', '100%');
        shape.setAttribute('height', '100%');
        shape.setAttribute('stroke', stroke);
        shape.setAttribute('stroke-width', lw * 2);
        shape.setAttribute('fill', fill);
        shape.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(shape);
        el.style.outline = '1px dashed rgba(0,0,0,0.2)';
    } else if (type === 'circle') {
        const shape = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
        shape.setAttribute('cx', '50%');
        shape.setAttribute('cy', '50%');
        shape.setAttribute('rx', '48%');
        shape.setAttribute('ry', '48%');
        shape.setAttribute('stroke', stroke);
        shape.setAttribute('stroke-width', lw * 2);
        shape.setAttribute('fill', fill);
        shape.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(shape);
        el.style.outline = '1px dashed rgba(0,0,0,0.2)';
    } else if (type === 'line' || type === 'arrow') {
        const shape = document.createElementNS("http://www.w3.org/2000/svg", "line");
        shape.setAttribute('x1', '0');
        shape.setAttribute('y1', '0');
        shape.setAttribute('x2', '100%');
        shape.setAttribute('y2', '100%');
        shape.setAttribute('stroke', stroke);
        shape.setAttribute('stroke-width', lw * 2);
        shape.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(shape);
        if (type === 'arrow') {
            const marker = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
            marker.setAttribute('points', '80%,85% 100%,100% 85%,80%');
            marker.setAttribute('fill', stroke);
            svg.appendChild(marker);
        }
        el.style.outline = '1px dashed rgba(0,0,0,0.4)';
    }
    
    el.appendChild(svg);
    
    const delBtn = document.createElement('div');
    delBtn.innerHTML = '×';
    delBtn.style.position = 'absolute';
    delBtn.style.top = '0';
    delBtn.style.right = '0';
    delBtn.style.background = 'red';
    delBtn.style.color = 'white';
    delBtn.style.cursor = 'pointer';
    delBtn.style.padding = '0 5px';
    delBtn.style.fontSize = '12px';
    delBtn.style.zIndex = '10';
    delBtn.onclick = () => el.remove();
    el.appendChild(delBtn);

    // Make Draggable
    let isDragging = false;
    let startX, startY, startLeft, startTop;
    
    el.addEventListener('mousedown', (evt) => {
        if (evt.offsetX > el.clientWidth - 15 && evt.offsetY > el.clientHeight - 15) return;
        isDragging = true;
        startX = evt.clientX;
        startY = evt.clientY;
        startLeft = parseFloat(el.style.left) || 0;
        startTop = parseFloat(el.style.top) || 0;
        evt.preventDefault();
    });
    
    window.addEventListener('mousemove', (evt) => {
        if (!isDragging) return;
        const rect = container.getBoundingClientRect();
        const dx = ((evt.clientX - startX) / rect.width) * 100;
        const dy = ((evt.clientY - startY) / rect.height) * 100;
        el.style.left = (startLeft + dx) + '%';
        el.style.top = (startTop + dy) + '%';
    });
    
    window.addEventListener('mouseup', () => isDragging = false);
    
    container.appendChild(el);
}

async function processAddShapes(container) {
    if (!addShapesPdfViewport) return showToast('Please setup shapes first', 'error');
    
    const elements = document.querySelectorAll('.pdf-shape-element');
    if (elements.length === 0) return showToast('No shapes added!', 'error');
    
    const payloadElements = [];
    const containerEl = document.getElementById('addShapesCanvasContainer');
    const containerBounds = containerEl.getBoundingClientRect();
    const ptW = addShapesPdfViewport.width;
    const ptH = addShapesPdfViewport.height;
    
    elements.forEach(el => {
        const bounds = el.getBoundingClientRect();
        const leftPct = (bounds.left - containerBounds.left) / containerBounds.width;
        const topPct = (bounds.top - containerBounds.top) / containerBounds.height;
        const widthPct = bounds.width / containerBounds.width;
        const heightPct = bounds.height / containerBounds.height;
        
        let x = leftPct * ptW;
        let y = ptH - (topPct * ptH) - (heightPct * ptH); // physical BOTTOM edge in PyPDF coordinates
        let ty = ptH - (topPct * ptH); // true TOP edge (for lines drawing downwards)
        
        const type = el.dataset.type;
        const strokeColor = el.dataset.stroke;
        const fillColor = el.dataset.fill === 'transparent' ? '' : el.dataset.fill;
        const lineWidth = el.dataset.lw;
        
        if (type === 'rect' || type === 'circle') {
            payloadElements.push({
                type: type,
                x: x,
                y: y, // PyPDF draws from bottom-left corner upwards
                width: widthPct * ptW,
                height: heightPct * ptH,
                strokeColor: strokeColor,
                fillColor: fillColor,
                lineWidth: parseFloat(lineWidth)
            });
        } else if (type === 'line' || type === 'arrow') {
            payloadElements.push({
                type: type,
                x: x, // PyPDF line start X
                y: ty, // PyPDF line start Y (top-left)
                x2: x + (widthPct * ptW), // line end X (bottom-right)
                y2: y, // line end Y (bottom edge)
                strokeColor: strokeColor,
                lineWidth: parseFloat(lineWidth)
            });
        }
    });
    
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('shapes', JSON.stringify(payloadElements));
    fd.append('page', document.getElementById('shapePage').value || 1);
    const blob = await callApi('/api/add-shapes', fd);
    showResult(container, 'edited_' + uploadedFiles[0].name, blob, 'Shapes applied');
}

// ─── WORD TO PDF ─────────────────────────────────────────

function renderWordToPdf(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `📄 Convert to PDF`; btn.onclick = () => TOOLS['word-to-pdf'].process(container);
    container.appendChild(btn);
}

async function processWordToPdf(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const blob = await callApi('/api/word-to-pdf', fd);
    const fname = uploadedFiles[0].name.replace(/\.\w+$/, '.pdf');
    showResult(container, fname, blob, 'Word converted to PDF');
    // Auto-click the preview button
    setTimeout(() => {
        const btn = document.getElementById('previewResultBtn');
        if (btn) btn.click();
    }, 100);
}

// ─── PDF TO WORD ─────────────────────────────────────────

function renderPdfToWord(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `📝 Convert to Word`; btn.onclick = () => TOOLS['pdf-to-word'].process(container);
    container.appendChild(btn);
}

async function processPdfToWord(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const blob = await callApi('/api/pdf-to-word', fd);
    const fname = uploadedFiles[0].name.replace('.pdf', '.docx');
    showResult(container, fname, blob, 'PDF converted to Word');
}

// ─── PDF/A ───────────────────────────────────────────────

function renderPdfa(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const info = document.createElement('div');
    info.className = 'options-panel';
    info.innerHTML = `<p class="options-title">PDF/A Conversion</p><p style="color:var(--text-muted)">Converts your PDF to PDF/A-2B archival format for long-term storage and compliance.</p>`;
    container.appendChild(info);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `🗃️ Convert to PDF/A`; btn.onclick = () => TOOLS.pdfa.process(container);
    container.appendChild(btn);
}

async function processPdfa(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const blob = await callApi('/api/pdfa', fd);
    showResult(container, 'archival_' + uploadedFiles[0].name, blob, 'Converted to PDF/A');
}

// ─── EXTRACT TABLES ──────────────────────────────────────

function renderExtractTables(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `📊 Extract Tables`; btn.onclick = () => TOOLS['extract-tables'].process(container);
    container.appendChild(btn);
}

async function processExtractTables(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const data = await callApi('/api/extract-tables', fd, 'json');

    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';

    if (!data.tables || data.tables.length === 0) {
        area.innerHTML = `<p class="result-title">No Tables Found</p><p class="result-info">No tables were detected in this PDF</p>`;
    } else {
        let tablesHtml = data.tables.map((t, idx) => {
            let csv = t.rows.map(r => r.map(c => `"${(c||'').replace(/"/g,'""')}"`).join(',')).join('\n');
            let tableHtml = '<table style="width:100%;border-collapse:collapse;font-size:0.85rem;margin:8px 0">';
            t.rows.forEach((row, ri) => {
                tableHtml += '<tr>';
                row.forEach(cell => {
                    const tag = ri === 0 ? 'th' : 'td';
                    tableHtml += `<${tag} style="border:1px solid var(--border);padding:6px 10px;text-align:left">${escapeHtml(cell || '')}</${tag}>`;
                });
                tableHtml += '</tr>';
            });
            tableHtml += '</table>';
            return `<div style="margin-bottom:16px">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                    <strong>Page ${t.page}, Table ${t.table_index}</strong>
                    <button class="download-btn" style="padding:4px 12px;font-size:0.8rem" onclick="downloadBlob(new Blob([decodeURIComponent('${encodeURIComponent(csv)}')],{type:'text/csv'}),'table_p${t.page}_t${t.table_index}.csv')">⬇ CSV</button>
                </div>
                <div style="max-height:200px;overflow:auto;border-radius:8px">${tableHtml}</div>
            </div>`;
        }).join('');

        area.innerHTML = `
            <p class="result-title">Found ${data.tables.length} Table${data.tables.length > 1 ? 's' : ''}</p>
            <div style="max-height:500px;overflow-y:auto;width:100%;text-align:left">${tablesHtml}</div>
        `;
    }
    container.appendChild(area);
}

// ─── HIGHLIGHT ───────────────────────────────────────────

function renderHighlight(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        await renderScrollablePdfPreview(files[0], 'hlPreviewWrapper', 'hl');
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Universal Highlighter</p>
        <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:15px">
            💡 Drag & Drop the yellow block over text. You can spawn multiple highlights!
        </p>
        <div class="option-row" style="margin-bottom:15px">
             <div class="option-group" style="flex:1">
                <label class="option-label">Highlighter Color</label>
                <div style="display:flex;gap:10px">
                    <input type="color" id="hlColor" value="#FFFF00" style="width:50px;height:32px">
                    <button type="button" class="download-btn" onclick="spawnHighlightBox()">🖍️ Spawn New Highlight</button>
                </div>
            </div>
             <div class="option-group">
                <label class="option-label">Opacity</label>
                <input type="number" class="option-input" id="hlOpacity" value="0.35" min="0.1" max="1" step="0.05" style="width:80px">
            </div>
            <div class="option-group">
                <label class="option-label">Target Page</label>
                <input type="number" class="option-input" id="hlPage" value="1" min="1" style="width:80px">
            </div>
        </div>

        <div id="hlPreviewWrapper" style="display:none; text-align:center;"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `🖋️ Apply Highlights`; btn.onclick = () => processHighlight(container);
    container.appendChild(btn);
}

function spawnHighlightBox() {
    const pageNum = document.getElementById('hlPage').value || 1;
    const container = document.querySelector(`.hl-page-container[data-page="${pageNum}"]`);
    if (!container) return showToast('Please scroll to or select a valid page', 'error');
    
    container.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const el = document.createElement('div');
    el.className = 'pdf-hl-element';
    el.style.position = 'absolute';
    el.style.top = '20%';
    el.style.left = '10%';
    el.style.width = '30%';
    el.style.height = '18px';
    el.style.backgroundColor = document.getElementById('hlColor').value;
    el.style.opacity = document.getElementById('hlOpacity').value;
    el.style.cursor = 'move';
    el.style.border = '1px solid rgba(0,0,0,0.1)';
    el.style.boxSizing = 'border-box';
    el.style.resize = 'horizontal';
    el.style.overflow = 'hidden';

    // Close btn
    const del = document.createElement('div');
    del.innerHTML = '×';
    del.style.position = 'absolute';
    del.style.top = '-2px';
    del.style.right = '2px';
    del.style.cursor = 'pointer';
    del.style.fontSize = '12px';
    del.onclick = () => el.remove();
    el.appendChild(del);

    setupDraggable(el, container);
    container.appendChild(el);
}

async function processHighlight(containerArea) {
    const highlights = [];
    const pages = document.querySelectorAll('.pdf-page-container');
    
    pages.forEach(container => {
        const pageNum = parseInt(container.dataset.page);
        const ptW = parseFloat(container.dataset.ptWidth);
        const ptH = parseFloat(container.dataset.ptHeight);
        const cRect = container.getBoundingClientRect();
        
        container.querySelectorAll('.pdf-hl-element').forEach(el => {
            const rect = el.getBoundingClientRect();
            highlights.push({
                page: pageNum,
                x: ((rect.left - cRect.left) / cRect.width) * ptW,
                y: ptH - (((rect.top - cRect.top) / cRect.height) * ptH + ((rect.height / cRect.height) * ptH)),
                width: (rect.width / cRect.width) * ptW,
                height: (rect.height / cRect.height) * ptH,
                color: el.style.backgroundColor,
                opacity: el.style.opacity
            });
        });
    });

    if (highlights.length === 0) return showToast('Place at least one highlight', 'error');

    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('highlights', JSON.stringify(highlights));
    
    const blob = await callApi('/api/highlight', fd);
    showResult(containerArea, 'highlighted_' + uploadedFiles[0].name, blob, 'Highlights applied');
}

// ─── STICKY NOTES ────────────────────────────────────────

function renderStickyNotes(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        await renderScrollablePdfPreview(files[0], 'notePreviewWrapper', 'note');
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Sticky Notes</p>
        <div class="option-row" style="margin-bottom:15px">
            <div class="option-group" style="flex:2">
                <label class="option-label">Note Content</label>
                <textarea class="option-input" id="noteText" placeholder="Type your note here..."></textarea>
            </div>
            <div class="option-group">
                <label class="option-label">Color</label>
                <input type="color" id="noteColor" value="#FFF3CD" style="width:50px;height:40px">
            </div>
            <div class="option-group" style="margin-top:auto">
                <button type="button" class="download-btn" onclick="spawnStickyNote()">📌 Place Note</button>
            </div>
        </div>
        <div id="notePreviewWrapper" style="display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `💾 Save Annotations`; btn.onclick = () => processStickyNotes(container);
    container.appendChild(btn);
}

function spawnStickyNote() {
    const text = document.getElementById('noteText').value;
    if (!text.trim()) return showToast('Please enter note text first', 'error');

    // Default to page 1 container if none visible
    const container = document.querySelector(`.note-page-container`) || document.querySelector(`.pdf-page-container`);
    if (!container) return showToast('Preview not ready', 'error');

    const el = document.createElement('div');
    el.className = 'pdf-note-element';
    el.dataset.text = text; // store original text for collection
    el.style.position = 'absolute';
    el.style.top = '10%'; el.style.left = '10%';
    el.style.padding = '10px';
    el.style.background = document.getElementById('noteColor').value;
    el.style.boxShadow = '0 4px 10px rgba(0,0,0,0.2)';
    el.style.borderRadius = '4px 4px 0 4px';
    el.style.minWidth = '100px';
    el.style.maxWidth = '200px';
    el.style.cursor = 'move';
    el.style.fontSize = '12px';
    el.style.color = '#333';
    el.style.whiteSpace = 'pre-wrap';
    el.innerText = text;

    // Close btn
    const del = document.createElement('div');
    del.innerHTML = '×';
    del.style.position = 'absolute';
    del.style.top = '0';
    del.style.right = '2px';
    del.style.cursor = 'pointer';
    del.onclick = () => el.remove();
    el.appendChild(del);

    setupDraggable(el, container);
    container.appendChild(el);
}

async function processStickyNotes(containerArea) {
    const notes = [];
    const pages = document.querySelectorAll('.pdf-page-container');
    
    pages.forEach(container => {
        const pageNum = parseInt(container.dataset.page);
        const ptW = parseFloat(container.dataset.ptWidth);
        const ptH = parseFloat(container.dataset.ptHeight);
        const cRect = container.getBoundingClientRect();
        
        container.querySelectorAll('.pdf-note-element').forEach(el => {
            const rect = el.getBoundingClientRect();
            notes.push({
                page: pageNum,
                x: ((rect.left - cRect.left) / cRect.width) * ptW,
                y: ptH - ((rect.top - cRect.top) / cRect.height) * ptH,
                text: el.dataset.text,
                color: el.style.background
            });
        });
    });

    if (notes.length === 0) return showToast('Add at least one note', 'error');

    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('notes', JSON.stringify(notes));
    
    const blob = await callApi('/api/sticky-notes', fd);
    showResult(containerArea, 'annotated_' + uploadedFiles[0].name, blob, 'Notes added');
}

// ─── READ ALOUD ──────────────────────────────────────────

let ttsUtterance = null;

function renderReadAloud(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `🔊 Extract & Read`; btn.onclick = () => TOOLS['read-aloud'].process(container);
    container.appendChild(btn);
}

async function processReadAloud(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const data = await callApi('/api/read-aloud', fd, 'json');

    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';

    const allText = data.pages.map(p => p.text).join('\n\n');
    area.innerHTML = `
        <p class="result-title">📖 Ready to Read (${data.total} pages)</p>
        <div style="display:flex;gap:10px;margin:16px 0;justify-content:center;flex-wrap:wrap">
            <button class="download-btn" id="ttsPlay">▶ Play</button>
            <button class="download-btn" id="ttsPause" style="background:#6c757d">⏸ Pause</button>
            <button class="download-btn" id="ttsStop" style="background:#dc3545">⏹ Stop</button>
            <select id="ttsVoice" style="padding:8px 12px;border-radius:8px;border:1px solid var(--border);background:var(--bg-card);color:var(--text-primary)">
                <option value="">Default Voice</option>
            </select>
            <input type="range" id="ttsRate" min="0.5" max="2" step="0.1" value="1" style="width:100px" title="Speed">
        </div>
        <div style="max-height:300px;overflow-y:auto;text-align:left;background:var(--bg-card);border-radius:12px;padding:16px;width:100%">
            <pre style="white-space:pre-wrap;font-size:0.9rem">${escapeHtml(allText)}</pre>
        </div>
    `;
    container.appendChild(area);

    // Populate voices
    const voiceSelect = document.getElementById('ttsVoice');
    const populateVoices = () => {
        const voices = speechSynthesis.getVoices();
        voices.forEach(v => {
            const opt = document.createElement('option');
            opt.value = v.name; opt.textContent = `${v.name} (${v.lang})`;
            voiceSelect.appendChild(opt);
        });
    };
    populateVoices();
    speechSynthesis.onvoiceschanged = populateVoices;

    document.getElementById('ttsPlay').onclick = () => {
        speechSynthesis.cancel();
        ttsUtterance = new SpeechSynthesisUtterance(allText);
        ttsUtterance.rate = parseFloat(document.getElementById('ttsRate').value);
        const voiceName = voiceSelect.value;
        if (voiceName) {
            const voice = speechSynthesis.getVoices().find(v => v.name === voiceName);
            if (voice) ttsUtterance.voice = voice;
        }
        speechSynthesis.speak(ttsUtterance);
    };
    document.getElementById('ttsPause').onclick = () => {
        if (speechSynthesis.speaking) speechSynthesis.paused ? speechSynthesis.resume() : speechSynthesis.pause();
    };
    document.getElementById('ttsStop').onclick = () => speechSynthesis.cancel();
}

// ─── BOOKMARKS ───────────────────────────────────────────

function renderBookmarks(container, tool) {
    createUploadZone(container, tool, async (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        pdfInfo = await getPdfInfo(files[0]);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Bookmarks / Table of Contents</p>
        <div id="bookmarkEntries">
            <div class="option-row bookmark-entry">
                <div class="option-group" style="flex:3"><label class="option-label">Title</label><input type="text" class="option-input bm-title" placeholder="Chapter 1"></div>
                <div class="option-group" style="flex:1"><label class="option-label">Page</label><input type="number" class="option-input bm-page" value="1" min="1"></div>
            </div>
        </div>
        <button type="button" class="download-btn" onclick="addBookmarkEntry()" style="padding:6px 14px;font-size:0.82rem;margin-top:8px">+ Add Bookmark</button>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `📑 Save Bookmarks`; btn.onclick = () => TOOLS.bookmarks.process(container);
    container.appendChild(btn);
}

function addBookmarkEntry() {
    const entries = document.getElementById('bookmarkEntries');
    const div = document.createElement('div');
    div.className = 'option-row bookmark-entry';
    div.innerHTML = `
        <div class="option-group" style="flex:3"><input type="text" class="option-input bm-title" placeholder="Section title"></div>
        <div class="option-group" style="flex:1"><input type="number" class="option-input bm-page" value="1" min="1"></div>
    `;
    entries.appendChild(div);
}

async function processBookmarks(container) {
    const titles = document.querySelectorAll('.bm-title');
    const pages = document.querySelectorAll('.bm-page');
    const bookmarks = [];
    titles.forEach((t, i) => {
        if (t.value.trim()) bookmarks.push({ title: t.value.trim(), page: parseInt(pages[i].value) || 1 });
    });
    if (!bookmarks.length) return showToast('Add at least one bookmark', 'error');
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('bookmarks', JSON.stringify(bookmarks));
    const blob = await callApi('/api/bookmarks', fd);
    showResult(container, 'bookmarked_' + uploadedFiles[0].name, blob, `${bookmarks.length} bookmarks added`);
}

// ─── BATCH PROCESSING ────────────────────────────────────

function renderBatch(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles.push(...files);
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Batch Action</p>
        <div class="option-group">
            <label class="option-label">Action to Apply</label>
            <select class="option-input" id="batchAction">
                <option value="compress">Compress</option>
                <option value="rotate">Rotate 90°</option>
                <option value="repair">Repair</option>
                <option value="watermark">Watermark</option>
                <option value="ocr">OCR</option>
            </select>
        </div>
        <div class="option-group" id="batchExtra" style="display:none">
            <label class="option-label" id="batchExtraLabel">Extra</label>
            <input type="text" class="option-input" id="batchExtraInput" placeholder="">
        </div>
    `;
    container.appendChild(opts);

    document.getElementById('batchAction').addEventListener('change', (e) => {
        const extra = document.getElementById('batchExtra');
        const label = document.getElementById('batchExtraLabel');
        const input = document.getElementById('batchExtraInput');
        if (e.target.value === 'watermark') {
            extra.style.display = 'block'; label.textContent = 'Watermark Text'; input.placeholder = 'CONFIDENTIAL';
        } else {
            extra.style.display = 'none';
        }
    });

    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = `⚡ Process All`; btn.onclick = () => TOOLS.batch.process(container);
    container.appendChild(btn);
}

async function processBatch(container) {
    if (uploadedFiles.length < 1) return showToast('Upload PDF files for batch processing', 'error');
    const action = document.getElementById('batchAction').value;
    const fd = new FormData();
    uploadedFiles.forEach(f => fd.append('files', f));
    fd.append('action', action);
    if (action === 'watermark') fd.append('text', document.getElementById('batchExtraInput').value || 'DRAFT');
    const blob = await callApi('/api/batch', fd);
    showResult(container, `batch_${action}.zip`, blob, `${uploadedFiles.length} files processed`);
}

// ═══════════════════════════════════════════════════════════
// ─── IMAGE TOOLS — Helpers ───────────────────────────────
// ═══════════════════════════════════════════════════════════

function renderImagePreview(file, containerId) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    wrap.innerHTML = '';
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    img.style.maxWidth = '100%';
    img.style.maxHeight = '400px';
    img.style.borderRadius = '12px';
    img.style.display = 'block';
    img.style.margin = '0 auto';
    img.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
    wrap.appendChild(img);
    wrap.style.display = 'block';
}

function showImageResult(container, blob, filename) {
    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';
    area.innerHTML = `
        <div class="result-icon"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
        <p class="result-title">Done!</p>
        <p class="result-info">${formatSize(blob.size)}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="download-btn" id="imgDlBtn">⬇ Download</button>
            <button class="download-btn" style="background:#6c757d" id="imgPrvBtn">👁️ Preview</button>
        </div>
        <div id="imgResultPreview" style="margin-top:16px;display:none;text-align:center"></div>
    `;
    container.appendChild(area);
    document.getElementById('imgDlBtn').onclick = () => downloadBlob(blob, filename);
    document.getElementById('imgPrvBtn').onclick = () => {
        const wrap = document.getElementById('imgResultPreview');
        wrap.style.display = 'block';
        const img = document.createElement('img');
        img.src = URL.createObjectURL(blob);
        img.style.maxWidth = '100%';
        img.style.maxHeight = '500px';
        img.style.borderRadius = '12px';
        img.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
        wrap.innerHTML = '';
        wrap.appendChild(img);
    };
}

function imgUploadZone(container, tool, cb) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles = [files[0]];
        createFileList(container, uploadedFiles);
        updateActionBtn();
        if (cb) cb(files[0]);
    });
}

// ═══════════════════════════════════════════════════════════
// ─── IMAGE TOOLS — Convert ───────────────────────────────
// ═══════════════════════════════════════════════════════════

function renderImgConvert(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgConvPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Conversion Settings</p>
        <div class="option-group">
            <label class="option-label">Target Format</label>
            <select class="option-input" id="imgConvFmt">
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
                <option value="webp">WEBP</option>
                <option value="bmp">BMP</option>
                <option value="tiff">TIFF</option>
            </select>
        </div>
        <div id="imgConvPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🔄 Convert'; btn.onclick = () => processImgConvert(container);
    container.appendChild(btn);
}

async function processImgConvert(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('target_format', document.getElementById('imgConvFmt').value);
    const blob = await callApi('/api/img/convert', fd);
    const ext = document.getElementById('imgConvFmt').value;
    showImageResult(container, blob, `converted.${ext}`);
}

// ─── Resize ──────────────────────────────────────────────

function renderImgResize(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgResizePreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Resize Settings</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="option-group"><label class="option-label">Width (px)</label><input type="number" class="option-input" id="imgResW" value="800"></div>
            <div class="option-group"><label class="option-label">Height (px)</label><input type="number" class="option-input" id="imgResH" value="600"></div>
        </div>
        <div class="option-group"><label class="option-label"><input type="checkbox" id="imgResAspect" checked> Maintain aspect ratio</label></div>
        <div id="imgResizePreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '📐 Resize'; btn.onclick = () => processImgResize(container);
    container.appendChild(btn);
}

async function processImgResize(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('width', document.getElementById('imgResW').value);
    fd.append('height', document.getElementById('imgResH').value);
    fd.append('maintain_aspect', document.getElementById('imgResAspect').checked ? 'true' : 'false');
    const blob = await callApi('/api/img/resize', fd);
    showImageResult(container, blob, 'resized.png');
}

// ─── Crop / Rotate / Flip ────────────────────────────────

function renderImgCropRotate(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgCropPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Transform</p>
        <div class="option-group"><label class="option-label">Action</label>
            <select class="option-input" id="imgCropAction">
                <option value="rotate">Rotate</option>
                <option value="flip-h">Flip Horizontal</option>
                <option value="flip-v">Flip Vertical</option>
                <option value="crop">Crop</option>
            </select>
        </div>
        <div id="imgRotateOpts">
            <div class="option-group"><label class="option-label">Degrees</label><input type="number" class="option-input" id="imgRotDeg" value="90" step="90"></div>
        </div>
        <div id="imgCropOpts" style="display:none">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div class="option-group"><label class="option-label">X</label><input type="number" class="option-input" id="imgCropX" value="0"></div>
                <div class="option-group"><label class="option-label">Y</label><input type="number" class="option-input" id="imgCropY" value="0"></div>
                <div class="option-group"><label class="option-label">Width</label><input type="number" class="option-input" id="imgCropW" value="400"></div>
                <div class="option-group"><label class="option-label">Height</label><input type="number" class="option-input" id="imgCropH" value="300"></div>
            </div>
        </div>
        <div id="imgCropPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    document.getElementById('imgCropAction').addEventListener('change', (e) => {
        document.getElementById('imgRotateOpts').style.display = e.target.value === 'rotate' ? '' : 'none';
        document.getElementById('imgCropOpts').style.display = e.target.value === 'crop' ? '' : 'none';
    });
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '✂️ Apply'; btn.onclick = () => processImgCropRotate(container);
    container.appendChild(btn);
}

async function processImgCropRotate(container) {
    const action = document.getElementById('imgCropAction').value;
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    let endpoint, fname;
    if (action === 'rotate') {
        fd.append('degrees', document.getElementById('imgRotDeg').value);
        endpoint = '/api/img/rotate'; fname = 'rotated.png';
    } else if (action === 'flip-h') {
        fd.append('direction', 'horizontal');
        endpoint = '/api/img/flip'; fname = 'flipped.png';
    } else if (action === 'flip-v') {
        fd.append('direction', 'vertical');
        endpoint = '/api/img/flip'; fname = 'flipped.png';
    } else {
        fd.append('x', document.getElementById('imgCropX').value);
        fd.append('y', document.getElementById('imgCropY').value);
        fd.append('w', document.getElementById('imgCropW').value);
        fd.append('h', document.getElementById('imgCropH').value);
        endpoint = '/api/img/crop'; fname = 'cropped.png';
    }
    const blob = await callApi(endpoint, fd);
    showImageResult(container, blob, fname);
}

// ─── Compress ────────────────────────────────────────────

function renderImgCompress(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgCompPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Compression Settings</p>
        <div class="option-group">
            <label class="option-label">Quality: <span id="imgCompQVal">75</span>%</label>
            <input type="range" class="option-input" id="imgCompQ" min="1" max="100" value="75" oninput="document.getElementById('imgCompQVal').textContent=this.value">
        </div>
        <div class="option-group"><label class="option-label">Output Format</label>
            <select class="option-input" id="imgCompFmt">
                <option value="jpeg">JPEG</option>
                <option value="webp">WEBP</option>
                <option value="png">PNG</option>
            </select>
        </div>
        <div id="imgCompPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🗜️ Compress'; btn.onclick = () => processImgCompress(container);
    container.appendChild(btn);
}

async function processImgCompress(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('quality', document.getElementById('imgCompQ').value);
    fd.append('target_format', document.getElementById('imgCompFmt').value);
    const blob = await callApi('/api/img/compress', fd);
    const ext = document.getElementById('imgCompFmt').value.replace('jpeg','jpg');
    showImageResult(container, blob, `compressed.${ext}`);
}

// ─── Watermark ───────────────────────────────────────────

function renderImgWatermark(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgWmPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Watermark Settings</p>
        <div class="option-group"><label class="option-label">Text</label><input type="text" class="option-input" id="imgWmText" value="WATERMARK"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="option-group"><label class="option-label">Position</label>
                <select class="option-input" id="imgWmPos">
                    <option value="center">Center</option>
                    <option value="top-left">Top Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="bottom-right">Bottom Right</option>
                </select>
            </div>
            <div class="option-group"><label class="option-label">Font Size</label><input type="number" class="option-input" id="imgWmSize" value="40"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="option-group"><label class="option-label">Color</label><input type="color" class="option-input" id="imgWmColor" value="#ffffff" style="height:40px"></div>
            <div class="option-group"><label class="option-label">Opacity: <span id="imgWmOpVal">0.3</span></label><input type="range" class="option-input" id="imgWmOp" min="0.05" max="1" step="0.05" value="0.3" oninput="document.getElementById('imgWmOpVal').textContent=this.value"></div>
        </div>
        <div id="imgWmPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '💧 Add Watermark'; btn.onclick = () => processImgWatermark(container);
    container.appendChild(btn);
}

async function processImgWatermark(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('text', document.getElementById('imgWmText').value);
    fd.append('position', document.getElementById('imgWmPos').value);
    fd.append('opacity', document.getElementById('imgWmOp').value);
    fd.append('font_size', document.getElementById('imgWmSize').value);
    fd.append('color', document.getElementById('imgWmColor').value);
    const blob = await callApi('/api/img/watermark', fd);
    showImageResult(container, blob, 'watermarked.png');
}

// ═══════════════════════════════════════════════════════════
// ─── IMAGE TOOLS — Editing ───────────────────────────────
// ═══════════════════════════════════════════════════════════

function renderImgAdjust(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgAdjPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    const sliders = [
        {id:'imgBright',label:'Brightness',min:0.1,max:3,step:0.05,val:1},
        {id:'imgContrast',label:'Contrast',min:0.1,max:3,step:0.05,val:1},
        {id:'imgSat',label:'Saturation',min:0,max:3,step:0.05,val:1},
        {id:'imgSharp',label:'Sharpness',min:0,max:5,step:0.1,val:1}
    ];
    opts.innerHTML = `<p class="options-title">Adjust Image</p>` +
        sliders.map(s => `<div class="option-group"><label class="option-label">${s.label}: <span id="${s.id}Val">${s.val}</span></label><input type="range" class="option-input" id="${s.id}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.val}" oninput="document.getElementById('${s.id}Val').textContent=parseFloat(this.value).toFixed(2)"></div>`).join('') +
        `<div id="imgAdjPreview" style="margin-top:12px;display:none"></div>`;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🎨 Apply'; btn.onclick = () => processImgAdjust(container);
    container.appendChild(btn);
}

async function processImgAdjust(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('brightness', document.getElementById('imgBright').value);
    fd.append('contrast', document.getElementById('imgContrast').value);
    fd.append('saturation', document.getElementById('imgSat').value);
    fd.append('sharpness', document.getElementById('imgSharp').value);
    const blob = await callApi('/api/img/adjust', fd);
    showImageResult(container, blob, 'adjusted.png');
}

// ─── Color Filters ───────────────────────────────────────

function renderImgFilter(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgFltPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    const filters = ['grayscale','sepia','vintage','cool','warm','invert','posterize','solarize','emboss','edge'];
    opts.innerHTML = `
        <p class="options-title">Select Filter</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px">
            ${filters.map(f => `<button class="download-btn" style="background:var(--bg-card);color:var(--text-primary);border:2px solid var(--border);font-size:0.85rem;padding:10px" data-filter="${f}" onclick="document.querySelectorAll('[data-filter]').forEach(b=>b.style.borderColor='var(--border)');this.style.borderColor='var(--accent)';document.getElementById('imgFltSel').value='${f}'">${f}</button>`).join('')}
        </div>
        <input type="hidden" id="imgFltSel" value="grayscale">
        <div id="imgFltPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🎭 Apply Filter'; btn.onclick = () => processImgFilter(container);
    container.appendChild(btn);
}

async function processImgFilter(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('filter_name', document.getElementById('imgFltSel').value);
    const blob = await callApi('/api/img/filter', fd);
    showImageResult(container, blob, `${document.getElementById('imgFltSel').value}.png`);
}

// ─── Blur / Sharpen ──────────────────────────────────────

function renderImgBlur(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgBlurPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Blur / Sharpen</p>
        <div class="option-group"><label class="option-label">Blur Radius: <span id="imgBlurRVal">5.0</span></label>
            <input type="range" class="option-input" id="imgBlurR" min="0" max="50" step="0.5" value="5" oninput="document.getElementById('imgBlurRVal').textContent=this.value">
        </div>
        <div id="imgBlurPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🌫️ Apply Blur'; btn.onclick = () => processImgBlur(container);
    container.appendChild(btn);
}

async function processImgBlur(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('radius', document.getElementById('imgBlurR').value);
    const blob = await callApi('/api/img/blur', fd);
    showImageResult(container, blob, 'blurred.png');
}

// ─── Temperature & Tint ──────────────────────────────────

function renderImgTemperature(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgTempPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Temperature & Tint</p>
        <div class="option-group"><label class="option-label">Temperature (Cool ↔ Warm): <span id="imgTempVal">0</span></label>
            <input type="range" class="option-input" id="imgTemp" min="-100" max="100" value="0" oninput="document.getElementById('imgTempVal').textContent=this.value">
        </div>
        <div class="option-group"><label class="option-label">Tint (Green ↔ Magenta): <span id="imgTintVal">0</span></label>
            <input type="range" class="option-input" id="imgTint" min="-100" max="100" value="0" oninput="document.getElementById('imgTintVal').textContent=this.value">
        </div>
        <div id="imgTempPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🌡️ Apply'; btn.onclick = () => processImgTemperature(container);
    container.appendChild(btn);
}

async function processImgTemperature(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('temperature', document.getElementById('imgTemp').value);
    fd.append('tint', document.getElementById('imgTint').value);
    const blob = await callApi('/api/img/temperature', fd);
    showImageResult(container, blob, 'color_corrected.png');
}

// ─── Auto-Enhance ────────────────────────────────────────

function renderImgAutoEnhance(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgEnhPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `<p class="options-title">Auto-Enhance</p><p style="color:var(--text-muted)">One-click auto contrast, color balance, and sharpening. Upload an image and click enhance!</p><div id="imgEnhPreview" style="margin-top:12px;display:none"></div>`;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '✨ Auto-Enhance'; btn.onclick = () => processImgAutoEnhance(container);
    container.appendChild(btn);
}

async function processImgAutoEnhance(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const blob = await callApi('/api/img/auto-enhance', fd);
    showImageResult(container, blob, 'enhanced.png');
}

// ═══════════════════════════════════════════════════════════
// ─── IMAGE TOOLS — Layout ────────────────────────────────
// ═══════════════════════════════════════════════════════════

function renderImgCollage(container, tool) {
    createUploadZone(container, tool, (files) => {
        uploadedFiles.push(...files);
        createFileList(container, uploadedFiles);
        updateActionBtn();
    });
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Collage Settings</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="option-group"><label class="option-label">Columns</label><input type="number" class="option-input" id="imgColCols" value="2" min="1" max="6"></div>
            <div class="option-group"><label class="option-label">Gap (px)</label><input type="number" class="option-input" id="imgColGap" value="10"></div>
        </div>
        <div class="option-group"><label class="option-label">Background</label><input type="color" class="option-input" id="imgColBg" value="#ffffff" style="height:40px"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🖼️ Create Collage'; btn.onclick = () => processImgCollage(container);
    container.appendChild(btn);
}

async function processImgCollage(container) {
    if (uploadedFiles.length < 2) return showToast('Upload at least 2 images', 'error');
    const fd = new FormData();
    uploadedFiles.forEach(f => fd.append('files', f));
    fd.append('cols', document.getElementById('imgColCols').value);
    fd.append('gap', document.getElementById('imgColGap').value);
    fd.append('bg_color', document.getElementById('imgColBg').value);
    const blob = await callApi('/api/img/collage', fd);
    showImageResult(container, blob, 'collage.png');
}

// ─── Borders ─────────────────────────────────────────────

function renderImgBorder(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgBrdPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Border Settings</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="option-group"><label class="option-label">Size (px)</label><input type="number" class="option-input" id="imgBrdSize" value="20"></div>
            <div class="option-group"><label class="option-label">Color</label><input type="color" class="option-input" id="imgBrdColor" value="#000000" style="height:40px"></div>
        </div>
        <div id="imgBrdPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🖼️ Add Border'; btn.onclick = () => processImgBorder(container);
    container.appendChild(btn);
}

async function processImgBorder(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('size', document.getElementById('imgBrdSize').value);
    fd.append('color', document.getElementById('imgBrdColor').value);
    const blob = await callApi('/api/img/border', fd);
    showImageResult(container, blob, 'bordered.png');
}

// ─── Thumbnail ───────────────────────────────────────────

function renderImgThumbnail(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgThumbPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Thumbnail Preset</p>
        <div class="option-group">
            <select class="option-input" id="imgThumbPreset">
                <option value="youtube">YouTube (1280×720)</option>
                <option value="instagram-square">Instagram Square (1080×1080)</option>
                <option value="instagram-story">Instagram Story (1080×1920)</option>
                <option value="twitter">Twitter (1200×675)</option>
                <option value="facebook">Facebook (1200×630)</option>
                <option value="linkedin">LinkedIn (1200×627)</option>
            </select>
        </div>
        <div id="imgThumbPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '📸 Create Thumbnail'; btn.onclick = () => processImgThumbnail(container);
    container.appendChild(btn);
}

async function processImgThumbnail(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('preset', document.getElementById('imgThumbPreset').value);
    const blob = await callApi('/api/img/thumbnail', fd);
    showImageResult(container, blob, `thumb_${document.getElementById('imgThumbPreset').value}.png`);
}

// ─── Canvas Resize ───────────────────────────────────────

function renderImgCanvas(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgCvsPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Canvas Resize</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="option-group"><label class="option-label">Width</label><input type="number" class="option-input" id="imgCvsW" value="1920"></div>
            <div class="option-group"><label class="option-label">Height</label><input type="number" class="option-input" id="imgCvsH" value="1080"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="option-group"><label class="option-label">Background</label><input type="color" class="option-input" id="imgCvsBg" value="#ffffff" style="height:40px"></div>
            <div class="option-group"><label class="option-label">Position</label>
                <select class="option-input" id="imgCvsPos">
                    <option value="center">Center</option>
                    <option value="top-left">Top Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="bottom-right">Bottom Right</option>
                </select>
            </div>
        </div>
        <div id="imgCvsPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '📐 Resize Canvas'; btn.onclick = () => processImgCanvas(container);
    container.appendChild(btn);
}

async function processImgCanvas(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('width', document.getElementById('imgCvsW').value);
    fd.append('height', document.getElementById('imgCvsH').value);
    fd.append('bg_color', document.getElementById('imgCvsBg').value);
    fd.append('position', document.getElementById('imgCvsPos').value);
    const blob = await callApi('/api/img/canvas-resize', fd);
    showImageResult(container, blob, 'canvas.png');
}

// ═══════════════════════════════════════════════════════════
// ─── IMAGE TOOLS — Optimize ──────────────────────────────
// ═══════════════════════════════════════════════════════════

function renderImgStripMeta(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgMetaPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `<p class="options-title">Strip Metadata</p><p style="color:var(--text-muted)">Remove all EXIF, GPS, camera info and other metadata from your image.</p><div id="imgMetaPreview" style="margin-top:12px;display:none"></div>`;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🧹 Strip Metadata'; btn.onclick = () => processImgStripMeta(container);
    container.appendChild(btn);
}

async function processImgStripMeta(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const blob = await callApi('/api/img/strip-metadata', fd);
    showImageResult(container, blob, 'clean.png');
}

// ─── Responsive ──────────────────────────────────────────

function renderImgResponsive(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgRspPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `<p class="options-title">Responsive Sizes</p><p style="color:var(--text-muted)">Generate 1x, 2x, and 3x versions of your image for responsive web design.</p><div id="imgRspPreview" style="margin-top:12px;display:none"></div>`;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '📱 Generate Sizes'; btn.onclick = () => processImgResponsive(container);
    container.appendChild(btn);
}

async function processImgResponsive(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    const data = await callApi('/api/img/responsive', fd, 'json');
    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';
    let html = '<p class="result-title">Responsive Sizes Generated!</p><div style="display:grid;gap:12px;margin-top:12px">';
    for (const [scale, info] of Object.entries(data)) {
        html += `<div style="background:var(--bg-card);border-radius:12px;padding:16px;display:flex;align-items:center;gap:12px">
            <img src="${info.data}" style="max-width:100px;max-height:60px;border-radius:8px">
            <div><strong>${scale}</strong> — ${info.width}×${info.height} — ${formatSize(info.size_bytes)}</div>
            <button class="download-btn" style="margin-left:auto" onclick="fetch('${info.data}').then(r=>r.blob()).then(b=>downloadBlob(b,'${scale}.png'))">⬇</button>
        </div>`;
    }
    html += '</div>';
    area.innerHTML = html;
    container.appendChild(area);
}

// ═══════════════════════════════════════════════════════════
// ─── IMAGE TOOLS — Utility ───────────────────────────────
// ═══════════════════════════════════════════════════════════

function renderImgPixelate(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgPixPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Pixelate Area</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="option-group"><label class="option-label">X</label><input type="number" class="option-input" id="imgPixX" value="0"></div>
            <div class="option-group"><label class="option-label">Y</label><input type="number" class="option-input" id="imgPixY" value="0"></div>
            <div class="option-group"><label class="option-label">Width</label><input type="number" class="option-input" id="imgPixW" value="200"></div>
            <div class="option-group"><label class="option-label">Height</label><input type="number" class="option-input" id="imgPixH" value="200"></div>
        </div>
        <div class="option-group"><label class="option-label">Block Size: <span id="imgPixBVal">10</span></label>
            <input type="range" class="option-input" id="imgPixB" min="2" max="50" value="10" oninput="document.getElementById('imgPixBVal').textContent=this.value">
        </div>
        <div id="imgPixPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🟩 Pixelate'; btn.onclick = () => processImgPixelate(container);
    container.appendChild(btn);
}

async function processImgPixelate(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('x', document.getElementById('imgPixX').value);
    fd.append('y', document.getElementById('imgPixY').value);
    fd.append('w', document.getElementById('imgPixW').value);
    fd.append('h', document.getElementById('imgPixH').value);
    fd.append('block_size', document.getElementById('imgPixB').value);
    const blob = await callApi('/api/img/pixelate', fd);
    showImageResult(container, blob, 'pixelated.png');
}

// ─── Text Overlay ────────────────────────────────────────

function renderImgTextOverlay(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgTxtPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Text Overlay</p>
        <div class="option-group"><label class="option-label">Text</label><input type="text" class="option-input" id="imgTxtText" value="Hello World"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="option-group"><label class="option-label">X</label><input type="number" class="option-input" id="imgTxtX" value="50"></div>
            <div class="option-group"><label class="option-label">Y</label><input type="number" class="option-input" id="imgTxtY" value="50"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
            <div class="option-group"><label class="option-label">Font Size</label><input type="number" class="option-input" id="imgTxtSize" value="32"></div>
            <div class="option-group"><label class="option-label">Color</label><input type="color" class="option-input" id="imgTxtColor" value="#ffffff" style="height:40px"></div>
            <div class="option-group"><label class="option-label">Stroke</label><input type="color" class="option-input" id="imgTxtStroke" value="#000000" style="height:40px"></div>
        </div>
        <div id="imgTxtPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '✏️ Add Text'; btn.onclick = () => processImgTextOverlay(container);
    container.appendChild(btn);
}

async function processImgTextOverlay(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('text', document.getElementById('imgTxtText').value);
    fd.append('x', document.getElementById('imgTxtX').value);
    fd.append('y', document.getElementById('imgTxtY').value);
    fd.append('font_size', document.getElementById('imgTxtSize').value);
    fd.append('color', document.getElementById('imgTxtColor').value);
    fd.append('stroke_color', document.getElementById('imgTxtStroke').value);
    const blob = await callApi('/api/img/text-overlay', fd);
    showImageResult(container, blob, 'text_overlay.png');
}

// ─── Base64 ──────────────────────────────────────────────

function renderImgBase64(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgB64Preview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Image → Base64</p>
        <div class="option-group"><label class="option-label">Format</label>
            <select class="option-input" id="imgB64Fmt"><option value="png">PNG</option><option value="jpeg">JPEG</option><option value="webp">WEBP</option></select>
        </div>
        <div id="imgB64Preview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🔤 Convert to Base64'; btn.onclick = () => processImgBase64(container);
    container.appendChild(btn);
}

async function processImgBase64(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('fmt', document.getElementById('imgB64Fmt').value);
    const data = await callApi('/api/img/base64', fd, 'json');
    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';
    area.innerHTML = `
        <p class="result-title">Base64 Generated!</p>
        <p class="result-info">${formatSize(data.base64.length)} characters</p>
        <button class="download-btn" id="b64CopyBtn">📋 Copy to Clipboard</button>
        <pre style="max-height:200px;overflow:auto;background:var(--bg-card);border-radius:12px;padding:16px;text-align:left;width:100%;margin-top:12px;font-size:0.75rem;word-break:break-all;white-space:pre-wrap">${data.base64.substring(0, 500)}...</pre>
    `;
    container.appendChild(area);
    document.getElementById('b64CopyBtn').onclick = () => {
        navigator.clipboard.writeText(data.base64);
        showToast('Copied to clipboard!', 'success');
    };
}

// ─── QR Code ─────────────────────────────────────────────

function renderImgQR(container, tool) {
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">QR Code Generator</p>
        <div class="option-group"><label class="option-label">Text / URL</label><input type="text" class="option-input" id="imgQRText" placeholder="https://example.com"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
            <div class="option-group"><label class="option-label">Size (px)</label><input type="number" class="option-input" id="imgQRSize" value="300"></div>
            <div class="option-group"><label class="option-label">Foreground</label><input type="color" class="option-input" id="imgQRFg" value="#000000" style="height:40px"></div>
            <div class="option-group"><label class="option-label">Background</label><input type="color" class="option-input" id="imgQRBg" value="#ffffff" style="height:40px"></div>
        </div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.innerHTML = '📱 Generate QR Code'; btn.onclick = () => processImgQR(container);
    container.appendChild(btn);
}

async function processImgQR(container) {
    const text = document.getElementById('imgQRText').value;
    if (!text.trim()) return showToast('Enter text or URL', 'error');
    const fd = new FormData();
    fd.append('text', text);
    fd.append('size', document.getElementById('imgQRSize').value);
    fd.append('fg_color', document.getElementById('imgQRFg').value);
    fd.append('bg_color', document.getElementById('imgQRBg').value);
    const blob = await callApi('/api/img/qr-code', fd);
    showImageResult(container, blob, 'qrcode.png');
}

// ─── Color Palette ───────────────────────────────────────

function renderImgPalette(container, tool) {
    imgUploadZone(container, tool, (f) => renderImagePreview(f, 'imgPalPreview'));
    const opts = document.createElement('div');
    opts.className = 'options-panel';
    opts.innerHTML = `
        <p class="options-title">Extract Color Palette</p>
        <div class="option-group"><label class="option-label">Number of Colors</label><input type="number" class="option-input" id="imgPalNum" value="6" min="2" max="16"></div>
        <div id="imgPalPreview" style="margin-top:12px;display:none"></div>
    `;
    container.appendChild(opts);
    const btn = document.createElement('button');
    btn.className = 'action-btn'; btn.disabled = true;
    btn.innerHTML = '🎨 Extract Palette'; btn.onclick = () => processImgPalette(container);
    container.appendChild(btn);
}

async function processImgPalette(container) {
    const fd = new FormData();
    fd.append('file', uploadedFiles[0]);
    fd.append('num_colors', document.getElementById('imgPalNum').value);
    const data = await callApi('/api/img/palette', fd, 'json');
    let area = container.querySelector('.result-area');
    if (area) area.remove();
    area = document.createElement('div');
    area.className = 'result-area';
    let html = '<p class="result-title">Color Palette Extracted!</p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:16px">';
    data.colors.forEach(c => {
        html += `<div style="text-align:center;cursor:pointer" onclick="navigator.clipboard.writeText('${c.hex}');showToast('Copied ${c.hex}','success')">
            <div style="width:60px;height:60px;border-radius:12px;background:${c.hex};box-shadow:0 2px 8px rgba(0,0,0,0.2)"></div>
            <div style="font-size:0.75rem;margin-top:4px;font-weight:600">${c.hex}</div>
            <div style="font-size:0.65rem;color:var(--text-muted)">${c.percent}%</div>
        </div>`;
    });
    html += '</div>';
    area.innerHTML = html;
    container.appendChild(area);
}

