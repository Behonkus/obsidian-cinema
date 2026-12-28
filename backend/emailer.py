import logging
import os

import httpx
from fastapi import HTTPException

from email_guard import _assert_safe_email

logger = logging.getLogger(__name__)
# `or`, not a default= argument: the platform sets this to "" when it has no value.
EMAIL_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
EMAIL_FROM_NAME = "Obsidian Cinema"
EMAIL_REPLY_TO = "obsidiancinemaplus@gmail.com"
BILLING_CODES = ("insufficient_credits", "integration_disabled", "daily_limit_reached")
GMAIL_FROM = "obsidiancinemaplus@gmail.com"
CONNECTORS_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"


async def _gmail_token() -> str:
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.post(CONNECTORS_BASE.rstrip("/") + "/connectors/v2/access-token",
                              headers={"Authorization": f"Bearer {os.environ['EMERGENT_LLM_KEY']}"},
                              json={"connection_id": os.environ["GMAIL_CONNECTION_ID"]})
    body = r.json()
    if r.status_code != 200:
        raise RuntimeError(f"Gmail token error {body.get('code')}: {body.get('message')}")
    return body["access_token"]


async def _send_gmail(to: list[str], subject: str, html: str) -> str:
    import base64
    from email.message import EmailMessage
    from email.utils import formataddr
    msg = EmailMessage()
    msg["From"] = formataddr((EMAIL_FROM_NAME, GMAIL_FROM))
    msg["To"] = ", ".join(to)
    msg["Subject"] = subject
    msg.set_content("Your Obsidian Cinema email is best viewed in an HTML-capable mail app.")
    msg.add_alternative(html, subtype="html")
    raw = base64.urlsafe_b64encode(msg.as_bytes()).decode().rstrip("=")
    for attempt in range(2):
        token = await _gmail_token()
        async with httpx.AsyncClient(timeout=30) as client:
            r = await client.post("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
                                  headers={"Authorization": f"Bearer {token}"}, json={"raw": raw})
        if r.status_code != 401:
            break
    if r.status_code != 200:
        raise RuntimeError(f"Gmail send failed {r.status_code}: {r.text[:200]}")
    return r.json().get("id", "")


async def send_email(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    """Send from the owner's Gmail; fall back to managed email if Gmail is unavailable."""
    _assert_safe_email(subject, html)
    if os.environ.get("GMAIL_CONNECTION_ID") and os.environ.get("EMERGENT_LLM_KEY"):
        try:
            mid = await _send_gmail(to, subject, html)
            logger.info("Email sent via Gmail (%s)", mid)
            return mid
        except Exception as e:
            logger.warning("Gmail send failed, using managed email: %s", e)
    return await _send_managed(to=to, subject=subject, html=html, idempotency_key=idempotency_key)


async def _send_managed(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    key = os.environ.get("EMERGENT_EMAIL_KEY")
    if not key:
        raise HTTPException(503, "Email is not configured yet")
    payload = {"to": to, "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if EMAIL_REPLY_TO:
        payload["contact_email"] = EMAIL_REPLY_TO
    if idempotency_key:
        payload["idempotency_key"] = idempotency_key
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(f"{EMAIL_BASE.rstrip('/')}/api/v1/email/send",
                                 headers={"X-Email-Key": key}, json=payload)
    if resp.status_code == 202:
        return resp.json().get("id", "")
    try:
        err = resp.json()
    except ValueError:
        err = {}
    if err.get("code") in BILLING_CODES:
        logger.warning("Email paused: %s: %s", err.get("code"), err.get("message", ""))
        raise HTTPException(503, "Email is temporarily unavailable")
    if resp.status_code == 422:
        logger.warning("Email rejected: %s", err.get("error") or resp.text[:200])
        raise HTTPException(422, "This email could not be sent")
    if resp.status_code == 429:
        raise HTTPException(429, "Too many emails, try again in a few minutes")
    logger.error("Email send failed: %s %s", resp.status_code, resp.text[:200])
    raise HTTPException(502, "Failed to send email")
