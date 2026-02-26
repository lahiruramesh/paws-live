# Paws Live — Remaining Tasks (MVP Audit)

> Generated: 2026-02-26 · Based on `/apps/mobile` + `/apps/api` audit.

---

## 1. Missing / Incomplete Mobile Screens

| Screen | Status | Gap |
|--------|--------|-----|
| **Dashboard** | ⚠️ Partial | Camera list only. No live AI-insight cards, no distress alert banner. |
| **Pet Insights Card** | ❌ Missing | No Bedrock/Nova Pro label integration ("Luna is playing"). |
| **Nova Reel Gallery** | ❌ Missing | No screen to browse saved video clips from S3. |
| **Pet Stress Dashboard** | ❌ Missing | No emotional/behavioural trend charts. |
| **Push-to-Talk (Nova Sonic)** | ❌ Missing | No pulsing haptic-ready PTT button. |
| **History** | ⚠️ Partial | List renders events but no AI-generated description, no video thumbnail. |
| **Settings** | ⚠️ Static | Toggles are not wired — read from no store, write nowhere. |
| **Profile stats** | ⚠️ Hardcoded | Cameras / Events / Days Active are all 0. Not fetched from API. |
| **Camera stream view** | ⚠️ Partial | Uses react-native-webrtc polling. AWS KVS WebRTC not integrated. |

---

## 2. Missing UI Components

| Component | Purpose |
|-----------|---------|
| `PetInsightCard` | Displays Nova Pro Bedrock labels with confidence bar |
| `StressGauge` | Circular gauge showing pet stress level |
| `ReelGalleryScreen` | Grid of saved S3 video clips |
| `PushToTalkButton` | Pulsing, haptic-ready voice-cloning trigger |
| `DistressAlertBanner` | Full-width banner for high-confidence distress events |
| `VideoThumbnail` | Playable thumbnail in History and Reel Gallery |

---

## 3. Unlinked / Missing AWS Services

| AWS Service | Mobile Touchpoint | Gap |
|-------------|------------------|-----|
| **Amazon KVS WebRTC** | `services/webrtc.ts` | Current service uses Google STUN + custom polling. KVS HLS/WebRTC SDK (`amazon-kinesis-video-streams-webrtc`) not installed or wired. |
| **Amazon Bedrock / Nova Pro** | Dashboard / History | No API route or client call to invoke Bedrock. No label display logic. |
| **Nova Sonic (Lambda)** | Push-to-Talk button | Lambda function endpoint not added to `api-client.ts`. No PTT component exists. |
| **Amazon S3** | Reel Gallery | No pre-signed URL route in API. No gallery screen. |
| **Cognito Auth** | `lib/auth-client.ts` | Uses better-auth (custom). Needs security audit — no token refresh, no MFA path checked. |
| **Amazon SNS / Push** | `services/notifications.ts` | Expo push token is registered but SNS subscription not confirmed. |

---

## 4. API Backend Gaps

| Route | Status | Gap |
|-------|--------|-----|
| `POST /api/bedrock/analyze` | ❌ Missing | Invokes Nova Pro model to classify pet activity from frame. |
| `POST /api/nova-sonic/synthesize` | ❌ Missing | Triggers Lambda for voice synthesis. |
| `GET /api/clips` | ❌ Missing | Returns signed S3 URLs for saved video clips. |
| `PATCH /api/settings` | ⚠️ Exists | Route exists but Settings screen doesn't call it. |

---

## 5. Code Quality / Performance

- Settings toggles need Zustand store + API persistence.
- Profile stats need to be fetched via `apiClient.getActivities()` + `getCameras()`.
- WebRTC polling interval (1 s) is functional but will drain battery on KVS — needs WebSocket upgrade for production.
- No loading skeletons on Dashboard / History — UX incomplete.
