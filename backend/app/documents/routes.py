from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.storage.base import FileTooLarge, Storage, StorageError
from app.storage.deps import get_storage

from .service import ALLOWED_EXTENSIONS, CATEGORIES, MAX_UPLOAD_BYTES, extension, sanitize_filename, valid_category

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.get("")
def list_documents(storage: Storage = Depends(get_storage)):
    return {c: [{"filename": f.name, "size": f.size} for f in storage.list(f"documents/{c}")] for c in CATEGORIES}


@router.post("", status_code=201)
def upload_document(
    category: str = Form(...),
    file: UploadFile = File(...),
    storage: Storage = Depends(get_storage),
):
    if not valid_category(category):
        raise HTTPException(status_code=400, detail="Invalid category")
    filename = sanitize_filename(file.filename or "")
    if not filename:
        raise HTTPException(status_code=400, detail="Invalid filename")
    if extension(filename) not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Allowed file types: pdf, png, jpg, jpeg, docx")
    try:
        size = storage.save(f"documents/{category}/{filename}", file.file, MAX_UPLOAD_BYTES)
    except FileTooLarge:
        raise HTTPException(status_code=413, detail="File too large (max 10 MB)")
    except StorageError:
        raise HTTPException(status_code=400, detail="Invalid filename")
    return {"category": category, "filename": filename, "size": size}


@router.get("/{category}/{filename}")
def download_document(category: str, filename: str, storage: Storage = Depends(get_storage)):
    if not valid_category(category) or sanitize_filename(filename) != filename:
        raise HTTPException(status_code=400, detail="Invalid path")
    try:
        chunks = storage.read(f"documents/{category}/{filename}")
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="File not found")
    except StorageError:
        raise HTTPException(status_code=400, detail="Invalid path")
    return StreamingResponse(
        chunks,
        media_type="application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
