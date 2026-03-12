# Media Download (Receiver)

This document describes how the app auto-downloads received file messages on the receiver side and how the download progress is shown in the UI.

## Overview

- **Receiver only:** When the current user **receives** a file-type message (document, PDF, image file, etc.), the app automatically downloads the file in the background. Sent messages are not auto-downloaded.
- **Destination:** Files are saved to the **Alemx folder** (e.g. `Downloads/Alemx` on Android, `DocumentDirectory/Alemx` on iOS) when the user has "save to gallery" enabled; otherwise to app cache (`CachesDirectoryPath/chat_media`). Implementation uses [lib/storage/chatMediaVisibilityStorage.ts](../../lib/storage/chatMediaVisibilityStorage.ts) and [lib/utils/downloadChatFileToDevice.ts](../../lib/utils/downloadChatFileToDevice.ts).
- **Caching:** The local file path is stored by `mediaId` in [lib/storage/chatMediaCacheStorage.ts](../../lib/storage/chatMediaCacheStorage.ts) so that opening the same file later uses the local path and does not re-download.

## Trigger

- **Where:** The global WebSocket message handler in [hooks/useChatSync.ts](../../hooks/useChatSync.ts). When a `message` event is received with `message_type === 'FILE'` and the message is **not** from the current user (`!isFromCurrentUser`), the app calls `downloadReceivedFileToDevice` in a fire-and-forget way.
- **URL resolution:** The helper uses the message’s `file_url` or first attachment `url` when available; otherwise it calls `getMediaDownloadUrl(mediaId)` from [media.ts](media.ts) for private media.

No progress indicator is shown while the file is downloading; the message bubble appears as usual.

## Related

- **Opening a file:** When the user taps a file message, [Messages screen](../../navigation/screens/messages/index.tsx) uses `handleFileMessagePress` → `openPdfOrDocument` or opens from cached path via `getMediaPath(mediaId)`.
- **Images:** Manual "Save" from the image viewer downloads to the same Alemx folder via [lib/utils/downloadChatImageToDevice.ts](../../lib/utils/downloadChatImageToDevice.ts). Auto-download for received image messages can be added later using the same progress pattern.
