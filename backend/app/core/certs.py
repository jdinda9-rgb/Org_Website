import logging

from app.core.config import Settings

logger = logging.getLogger(__name__)


def maybe_inject_system_certs(settings: Settings) -> None:
    """Use the OS trust store for HTTPS when USE_SYSTEM_CERTS is enabled."""
    if not settings.use_system_certs:
        return
    try:
        import truststore

        truststore.inject_into_ssl()
    except Exception as e:
        logger.warning("USE_SYSTEM_CERTS is set but truststore could not be enabled: %s", type(e).__name__)
