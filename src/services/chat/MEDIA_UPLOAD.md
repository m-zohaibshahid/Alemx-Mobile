# Media Upload (Client-Side)

This document describes how the app uploads media (images, videos, audio, files) to the chat backend. It covers the **small file** (presigned POST) and **large file** (multipart/chunked) flows and metadata. Read receipts and message-read flows are not covered here.

## Overview

- **Small files** (e.g. up to 10 MB): Single presigned POST to S3, then register media with the API.
- **Large files** (e.g. > 10 MB): Multipart (chunked, resumable) upload: init → presigned parts → PUT each part → complete (optionally creating the media record in one step).

The app uses a size threshold (10 MB) to choose between the two. Implementation lives in [media.ts](media.ts).

---

## Small Files (up to ~10 MB)

Use this flow for images, voice clips, and small documents.

### 1. Get presigned URL

`POST /api/media/presigned-url`

Body:

- `file_type`: `"images"` | `"videos"` | `"audio"` | `"files"` | `"stickers"`
- `mime_type`: e.g. `"image/jpeg"`
- `file_size`: size in bytes
- `filename`: e.g. `"photo.jpg"`

Response includes `upload_url`, `fields`, `key`, `file_url`.

### 2. Upload file to S3

POST the file to `upload_url` using the returned `fields` (e.g. as multipart form). The client uses the same pattern as in [media.ts](media.ts) (`uploadToS3`).

### 3. Register media

`POST /api/media`

Body:

- `storage_key`: from step 1 (`key`)
- `url`: from step 1 (`file_url`)
- `mime_type`, `size_bytes`
- `metadata`: must include `file_name`; include `size_bytes`, `duration_seconds` (for video/audio), and `thumbnail_uri` (for video) when applicable.

Use the returned `media.id` in `media_ids` when sending the message.

---

## Large Files (> 10 MB) – Multipart (resumable)

Use this flow when file size is above the threshold (e.g. 10 MB) or when resumable upload is desired.

### 1. Initiate multipart upload

`POST /api/media/multipart/init`

Body: `file_type`, `mime_type`, `file_size`, `filename`.

Response: `upload_id`, `key`, `file_url`, `part_size` (e.g. 5 MB), `total_parts`.

### 2. Get presigned URLs for parts

`POST /api/media/multipart/presigned-parts`

Body: `upload_id`, `key`, `part_numbers` (array of part indices, e.g. `[1, 2, 3]`).

Response: `parts`: `[{ part_number, upload_url }]`.

### 3. Upload each part

For each part, `PUT` the chunk to its `upload_url` (body = raw part bytes). Read the `ETag` header from the response and collect `{ part_number, etag }`.

### 4. Resume (optional)

`GET /api/media/multipart/parts?upload_id=...&key=...`

Returns already-uploaded parts. Request presigned URLs only for missing part numbers, then upload those and merge with existing parts for step 5.

### 5. Complete upload

`POST /api/media/multipart/complete`

Body:

- `upload_id`, `key`, `parts`: `[{ part_number, etag }]`
- Optionally: `create_media: true`, `mime_type`, `size_bytes`, `metadata` to create the media record in one step.

If `create_media` is used, the response includes `media.id` and `file_url`; use `media.id` in `media_ids` when sending the message.

---

## Metadata

Always send in `metadata` (for both `POST /api/media` and multipart complete with `create_media`):

- **file_name**: display name of the file.
- **size_bytes**: file size (same as top-level `size_bytes`).
- **duration_seconds**: for video/audio messages, when available (see Video below).
- **thumbnail_uri**: for video, when a thumbnail was uploaded (see Video below).

This aligns with backend expectations for message attachments and profile media. Both the register-media and multipart-complete-with-`create_media` flows use this same metadata shape.

### Video

For **video**, the client sends in `metadata`:

- **file_name**, **size_bytes**: as above.
- **duration_seconds**: duration in seconds (e.g. `9.52`), from the gallery picker or local file metadata when available.
- **thumbnail_uri**: URL of the thumbnail image after it is uploaded separately (the client generates a thumbnail from the local video and uploads it to S3, then sends its URL here).

---

## Client usage

- The app uses [media.ts](media.ts): `uploadMediaToS3` (and helpers) for all uploads.
- When `fileSize >= MULTIPART_THRESHOLD_BYTES` (10 MB) and the URI is not `content://`, the client uses `uploadMediaToS3Multipart` (chunked upload and optional resume).
- Otherwise it uses the presigned POST flow and then `registerMedia`.
- When multipart complete returns `media.id`, the client skips a separate `registerMedia` call (the pending upload result carries `mediaId` and `registerPendingMedia` returns it directly).

---

## Media display (simple URL flow)

The app uses a **single URL** for displaying chat media. Attachments from the API and WebSocket carry **url** (and optionally **viewable_url** for backend compatibility); the client uses **attachment.url** for display and does not use viewable_url expiry or a download-url fallback for display.

### Client implementation

- **Mapping:** [chat-flow.ts](chat-flow.ts) maps API attachments to Redux **mediaItems** with **url** from `attachment.url`. No viewable_url or expiry fields are used for display.
- **Messages screen:** [messages/index.tsx](../../navigation/screens/messages/index.tsx) builds display media via `getDisplayMediaItems(msg)` using **url** only. For **sender** messages, when the socket replaces a pending message, local URIs (`file://`, `ph://`, `content://`) in **mediaItems** are preserved so the video bubble does not re-render with a remote URL.
- **Receiver video:** Video messages show a **thumbnail** (from attachment `thumbnail_url` when available) with a play overlay and duration; the bubble does not stream video inline.

### Summary

| Item | Behaviour |
|------|------------|
| **Display URL** | Use **attachment.url** (or message mediaUrl / media/xxx) for images and video thumbnails. |
| **Sender video** | After socket confirmation, local file URL is kept so the bubble does not re-render. |
| **Receiver video** | Thumbnail + play overlay + duration in bubble; full video on tap. |

---

## Media persistence (offline / download once)

Downloaded chat media is cached on disk and its path is persisted so that after an app restart or chat switch, the same media does not need to be loaded or downloaded again.

### Audio

- Audio messages are downloaded to a stable path under `CachesDirectoryPath` (e.g. `audio_<messageId>.<ext>`).
- The mapping **messageId → local path** is persisted in MMKV ([lib/storage/chatMediaCacheStorage.ts](../../lib/storage/chatMediaCacheStorage.ts)).
- When playing or preloading, the app checks this store first; if the file still exists on disk, it uses the local `file://` URI and does not re-download.
- Persistence survives app kill and chat switch; the Messages screen rehydrates the in-memory audio cache from storage when entering a chat.

### Images and videos

- The app displays media using the **url** from attachments. Optional local caching (e.g. [chatMediaCacheStorage](../../lib/storage/chatMediaCacheStorage.ts)) can persist **mediaId → local path** for offline or faster re-open; display uses url directly from the message/attachment.
