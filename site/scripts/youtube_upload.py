#!/usr/bin/env python3
"""KCXU 92.7 FM — Human-approved YouTube Podcast uploader for kcxu.news.

Reads site/src/data/youtube-queue.json (produced by `npm run podcast:all`),
enforces both newsroom gates (`scripts/verify.mjs` and `scripts/review.mjs check`),
and uploads rendered 1080p MP4 episodes to YouTube + assigns them to the
configured YouTube Podcast playlist so they distribute to YouTube Music.

Safe by default: runs in --dry-run mode unless --upload is explicitly passed.
Defaults to --privacy unlisted so an unverified Google Cloud project or
pre-release review never publishes unexpectedly.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

SITE_ROOT = Path(__file__).resolve().parent.parent
NEWSROOM_ROOT = SITE_ROOT.parent
QUEUE_PATH = SITE_ROOT / "src" / "data" / "youtube-queue.json"
UPLOADS_PATH = SITE_ROOT / "src" / "data" / "youtube-uploads.json"
CONFIG_PATH = SITE_ROOT / "src" / "data" / "youtube-config.json"
DEFAULT_SECRETS_DIR = NEWSROOM_ROOT / ".secrets" / "youtube"

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube",
]

QUOTA_UPLOAD_UNITS = 1600
QUOTA_PLAYLIST_UNITS = 50
QUOTA_DAILY_DEFAULT = 10000


def load_json(path: Path, default: dict) -> dict:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: dict) -> None:
    path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")


def enforce_newsroom_gates() -> None:
    verify_cmd = ["node", str(NEWSROOM_ROOT / "scripts" / "verify.mjs")]
    review_cmd = ["node", str(NEWSROOM_ROOT / "scripts" / "review.mjs"), "check"]
    for label, cmd in (("verify.mjs", verify_cmd), ("review.mjs check", review_cmd)):
        proc = subprocess.run(cmd, cwd=str(NEWSROOM_ROOT), capture_output=True, text=True)
        if proc.returncode != 0:
            sys.stderr.write(f"[youtube-upload] REFUSED: {label} failed.\n")
            if proc.stdout:
                sys.stderr.write(proc.stdout + "\n")
            if proc.stderr:
                sys.stderr.write(proc.stderr + "\n")
            sys.exit(1)


def resolve_playlist_id(item: dict, config: dict, cli_playlist_id: str | None) -> str:
    if cli_playlist_id:
        return cli_playlist_id
    slug = (item.get("sectionSlug") or "full").lower()
    per_tier = config.get("playlists") or {}
    if per_tier.get(slug):
        return str(per_tier[slug]).strip()
    if config.get("playlistId"):
        return str(config["playlistId"]).strip()
    return os.environ.get("KCXU_YOUTUBE_PLAYLIST_ID", "").strip()


def get_youtube_service(client_secrets: Path, token_path: Path):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    creds = None
    if token_path.exists():
        creds = Credentials.from_authorized_user_file(str(token_path), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not client_secrets.exists():
                raise FileNotFoundError(
                    f"Missing OAuth client secrets file: {client_secrets}\n"
                    "Download a Desktop App OAuth 2.0 JSON from Google Cloud Console "
                    "(YouTube Data API v3 enabled) and save it there."
                )
            flow = InstalledAppFlow.from_client_secrets_file(str(client_secrets), SCOPES)
            creds = flow.run_local_server(port=0)
        token_path.parent.mkdir(parents=True, exist_ok=True)
        token_path.write_text(creds.to_json(), encoding="utf-8")
        try:
            os.chmod(token_path, 0o600)
        except OSError:
            pass

    return build("youtube", "v3", credentials=creds)


def upload_one(youtube, item: dict, privacy: str, category_id: str, playlist_id: str) -> str:
    from googleapiclient.http import MediaFileUpload

    mp4_path = Path(item["youtubeVideoFile"])
    if not mp4_path.exists():
        raise FileNotFoundError(f"Rendered MP4 not found: {mp4_path}")

    body = {
        "snippet": {
            "title": item["title"][:100],
            "description": item["description"],
            "categoryId": str(category_id),
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
        },
    }
    media = MediaFileUpload(str(mp4_path), mimetype="video/mp4", resumable=True)
    response = (
        youtube.videos()
        .insert(part="snippet,status", body=body, media_body=media)
        .execute()
    )
    video_id = response["id"]

    if playlist_id:
        youtube.playlistItems().insert(
            part="snippet",
            body={
                "snippet": {
                    "playlistId": playlist_id,
                    "resourceId": {"kind": "youtube#video", "videoId": video_id},
                }
            },
        ).execute()

    return video_id


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Upload human-approved KCXU Podcastfy 1080p MP4s to YouTube & update kcxu.news."
    )
    parser.add_argument(
        "--upload",
        action="store_true",
        help="Actually upload to YouTube. Without this flag, runs in safe --dry-run mode.",
    )
    parser.add_argument(
        "--id",
        action="append",
        dest="ids",
        help="Upload only specific queue item id(s), e.g. --id full-2026-12-16.",
    )
    parser.add_argument(
        "--privacy",
        choices=["unlisted", "private", "public"],
        default=None,
        help="YouTube privacyStatus (defaults to config value or 'unlisted').",
    )
    parser.add_argument(
        "--playlist-id",
        default=None,
        help="Override YouTube Podcast playlist ID (PL...).",
    )
    parser.add_argument(
        "--category-id",
        default=None,
        help="YouTube category ID (default: 25 News & Politics; 27 Education).",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Upload even if the episode id is already recorded in youtube-uploads.json.",
    )
    args = parser.parse_args()

    enforce_newsroom_gates()

    if not QUEUE_PATH.exists():
        sys.stderr.write(
            f"[youtube-upload] Queue not found: {QUEUE_PATH}\n"
            "Run `npm run podcast:all` inside /home/ubuntu/kcxu-newsroom/site first.\n"
        )
        sys.exit(1)

    queue = load_json(QUEUE_PATH, {})
    config = load_json(CONFIG_PATH, {})
    uploads = load_json(UPLOADS_PATH, {"updated_at": None, "channelUrl": "", "episodes": {}})
    uploads.setdefault("episodes", {})

    privacy = args.privacy or config.get("privacyStatus") or "unlisted"
    category_id = str(args.category_id or config.get("categoryId") or "25")
    client_secrets = Path(
        os.environ.get("KCXU_YOUTUBE_CLIENT_SECRETS")
        or config.get("clientSecretsPath")
        or str(DEFAULT_SECRETS_DIR / "client_secrets.json")
    )
    token_path = Path(
        os.environ.get("KCXU_YOUTUBE_TOKEN")
        or config.get("tokenPath")
        or str(DEFAULT_SECRETS_DIR / "token.json")
    )

    items = queue.get("items") or []
    if args.ids:
        wanted = set(args.ids)
        items = [it for it in items if it.get("id") in wanted]

    pending = []
    for item in items:
        item_id = item.get("id")
        existing_url = uploads["episodes"].get(item_id)
        if existing_url and not args.force:
            print(f"[skip] {item_id} already recorded: {existing_url}")
            continue
        mp4 = item.get("youtubeVideoFile")
        if not mp4 or not Path(mp4).exists():
            sys.stderr.write(
                f"[error] {item_id} missing rendered 1080p MP4 ({mp4}). Run `npm run podcast:youtube` first.\n"
            )
            sys.exit(1)
        pending.append(item)

    est_units = sum(
        QUOTA_UPLOAD_UNITS + (QUOTA_PLAYLIST_UNITS if resolve_playlist_id(it, config, args.playlist_id) else 0)
        for it in pending
    )

    if not args.upload:
        print(
            json.dumps(
                {
                    "mode": "dry-run",
                    "gates": "PASSED (verify.mjs + review.mjs check)",
                    "privacyStatus": privacy,
                    "categoryId": category_id,
                    "clientSecretsPath": str(client_secrets),
                    "clientSecretsExists": client_secrets.exists(),
                    "tokenPath": str(token_path),
                    "tokenExists": token_path.exists(),
                    "estimatedQuotaUnits": est_units,
                    "defaultDailyQuotaUnits": QUOTA_DAILY_DEFAULT,
                    "itemsReady": [
                        {
                            "id": it["id"],
                            "tier": it.get("tier"),
                            "title": it["title"],
                            "mp4": it["youtubeVideoFile"],
                            "sizeKB": round(Path(it["youtubeVideoFile"]).stat().st_size / 1024),
                            "durationSeconds": it.get("durationSeconds"),
                            "playlistId": resolve_playlist_id(it, config, args.playlist_id) or None,
                        }
                        for it in pending
                    ],
                },
                indent=2,
            )
        )
        print(
            "\nDry-run complete. Nothing was uploaded. "
            "After human sign-off, pass --upload to push these files to YouTube."
        )
        return

    if not pending:
        print("[youtube-upload] Nothing new to upload.")
        return

    youtube = get_youtube_service(client_secrets, token_path)
    results = []
    for item in pending:
        item_id = item["id"]
        playlist_id = resolve_playlist_id(item, config, args.playlist_id)
        print(f"[upload] Uploading {item_id} ({privacy}, category={category_id})...")
        video_id = upload_one(youtube, item, privacy, category_id, playlist_id)
        watch_url = f"https://www.youtube.com/watch?v={video_id}"
        uploads["episodes"][item_id] = watch_url
        uploads["updated_at"] = datetime.now(timezone.utc).isoformat()
        if config.get("channelUrl") and not uploads.get("channelUrl"):
            uploads["channelUrl"] = config["channelUrl"]
        save_json(UPLOADS_PATH, uploads)
        results.append({"id": item_id, "videoId": video_id, "url": watch_url, "playlistId": playlist_id or None})
        print(f"[ok] {item_id} -> {watch_url}" + (f" (added to playlist {playlist_id})" if playlist_id else ""))

    print("\nUpdated site/src/data/youtube-uploads.json. Rebuild kcxu.news with `npm run build` to surface links.")
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
