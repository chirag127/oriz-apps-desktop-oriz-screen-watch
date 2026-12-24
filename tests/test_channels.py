"""Synthetic Telegram transport failures must never disclose credentials."""

import logging

import httpx
import pytest

from screen_watch.notify import channels
from screen_watch.util import configure_logging


@pytest.mark.parametrize("verbose", [False, True])
@pytest.mark.parametrize("status", [200, 401])
def test_telegram_logs_do_not_include_token(monkeypatch, caplog, verbose, status):
    token = "synthetic-secret-token"
    monkeypatch.setenv("TELEGRAM_BOT_TOKEN", token)
    monkeypatch.setenv("TELEGRAM_CHAT_ID", "synthetic-chat")
    for name in ("httpx", "httpcore"):
        logger = logging.getLogger(name)
        monkeypatch.setattr(logger, "level", logger.level)
    configure_logging(verbose)
    def respond(request):
        return httpx.Response(status, json={"ok": status == 200})
    with httpx.Client(transport=httpx.MockTransport(respond)) as client:
        monkeypatch.setattr(channels.httpx, "post", client.post)
        with caplog.at_level(logging.DEBUG):
            assert channels.send_telegram("Synthetic message") is (status == 200)
    assert token not in caplog.text
    assert "synthetic-chat" not in caplog.text
    if status == 401:
        assert "telegram send failed" in caplog.text
