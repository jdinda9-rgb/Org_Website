import csv
import io

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.storage.base import FileTooLarge, Storage
from app.storage.deps import get_storage

router = APIRouter(prefix="/api/finance", tags=["finance"])

KEY = "finance/portfolio.csv"
MAX_BYTES = 10 * 1024 * 1024
PREVIEW_ROWS = 200


def _parse(data: bytes) -> list[list[str]]:
    try:
        text = data.decode("utf-8-sig")
        rows = [r for r in csv.reader(io.StringIO(text, newline="")) if r]
    except (UnicodeDecodeError, csv.Error):
        raise HTTPException(status_code=422, detail="Could not parse file as CSV")
    if not rows or any(not c.strip() for c in rows[0]):
        raise HTTPException(status_code=422, detail="CSV must start with a header row with non-blank column names")
    return rows


def _read_all(storage: Storage) -> bytes:
    try:
        return b"".join(storage.read(KEY))
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="No portfolio uploaded")


@router.put("/portfolio")
def upload_portfolio(file: UploadFile = File(...), storage: Storage = Depends(get_storage)):
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(status_code=415, detail="Only .csv files are allowed")
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="File too large (max 10 MB)")
    rows = _parse(data)
    try:
        storage.save(KEY, io.BytesIO(data), MAX_BYTES)
    except FileTooLarge:
        raise HTTPException(status_code=413, detail="File too large (max 10 MB)")
    return {"rows": len(rows) - 1, "columns": len(rows[0])}


@router.get("/portfolio")
def download_portfolio(storage: Storage = Depends(get_storage)):
    if not storage.exists(KEY):
        raise HTTPException(status_code=404, detail="No portfolio uploaded")
    return StreamingResponse(
        storage.read(KEY),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="portfolio.csv"'},
    )


@router.get("/portfolio/preview")
def preview_portfolio(storage: Storage = Depends(get_storage)):
    rows = _parse(_read_all(storage))
    body = rows[1:]
    return {"headers": rows[0], "rows": body[:PREVIEW_ROWS], "truncated": len(body) > PREVIEW_ROWS}
