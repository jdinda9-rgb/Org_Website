import re

CATEGORIES = ("identity", "academic", "other")
ALLOWED_EXTENSIONS = {"pdf", "png", "jpg", "jpeg", "docx"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024


def valid_category(category: str) -> bool:
    return category in CATEGORIES


def sanitize_filename(name: str) -> str:
    """Basename only, safe characters only, no leading dots, max 100 chars. Empty if unusable."""
    base = re.split(r"[\\/]", name or "")[-1]
    base = re.sub(r"[^A-Za-z0-9._-]", "_", base).lstrip(".")
    if len(base) > 100:
        stem, dot, ext = base.rpartition(".")
        base = (stem[: 100 - len(ext) - 1] + "." + ext) if dot else base[:100]
    return base


def extension(filename: str) -> str:
    return filename.rpartition(".")[2].lower() if "." in filename else ""
