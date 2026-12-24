"""Local persistence regressions; all writes stay in temporary synthetic repos."""

import json
import os

import pytest

from screen_watch import pipeline, storage


def test_encoding_failure_preserves_previous_notification_state(tmp_path, monkeypatch):
    monkeypatch.setattr(storage.C, "_repo_root", lambda: tmp_path)
    storage.save_notify_state(["OLD"], "2026-01-01T00:00:00Z")
    target = tmp_path / "data" / "notify-state.json"
    before = target.read_bytes()
    with pytest.raises(UnicodeEncodeError):
        storage.save_notify_state(["\ud800"])
    assert target.read_bytes() == before
    assert list(target.parent.iterdir()) == [target]


def test_replace_failure_preserves_previous_notification_state(tmp_path, monkeypatch):
    monkeypatch.setattr(storage.C, "_repo_root", lambda: tmp_path)
    storage.save_notify_state(["OLD"], "2026-01-01T00:00:00Z")
    target = tmp_path / "data" / "notify-state.json"
    before = target.read_bytes()
    def fail_replace(*args, **kwargs):
        raise OSError("synthetic replace failure")
    monkeypatch.setattr(os, "replace", fail_replace)
    with pytest.raises(OSError, match="synthetic replace failure"):
        storage.save_notify_state(["NEW"])
    assert target.read_bytes() == before
    assert list(target.parent.iterdir()) == [target]


def test_pipeline_persists_complete_scored_data_without_network(tmp_path, monkeypatch):
    monkeypatch.setattr(storage.C, "_repo_root", lambda: tmp_path)
    monkeypatch.setattr(pipeline.C, "tickers", lambda: ["SYNTHETIC"])
    result = pipeline.run(with_notify=False, rows=[{"ticker": "SYNTHETIC", "pe": 10}])
    latest = json.loads((tmp_path / "data" / "stocks.json").read_text())
    history = json.loads((tmp_path / "data" / "history" / f"{latest['ts'][:10]}.json").read_text())
    assert latest["count"] == result["scored"] == 1
    assert history["stocks"] == latest["stocks"]
    assert history["ts"] == latest["ts"]
    assert storage.load_notify_state()["topIds"] == ["SYNTHETIC"]
    assert result["notified"] is False
