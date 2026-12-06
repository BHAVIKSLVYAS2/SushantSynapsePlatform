# JapSeva audio provenance

## Suno batch B026 checked 6 December 2026

The supplied `Batch B026.wav` is 414.16 seconds of 48 kHz, 16-bit stereo PCM.
SHA-256 `2b4d009bfed22b31ae097775d4041162b8702bd7437925c2661b52fa4f48412f`.
Local Whisper.cpp transcription distinguished the deity invocations and the
waveform provided quiet cut points. The three players are scoped to the
matching Sixteen Offerings chapters and are labelled as excerpts.

| JapSeva chapter | WAV basename under `audio/b026` | Source interval (seconds) | Clip format |
| --- | --- | --- | --- |
| Rudrabhishek, chapter 28 | `puja-rudrabhishek-c28` | 0–193.20 | 32 kHz stereo PCM |
| Navchandi, chapter 3 | `puja-navchandi-c03` | 193.20–352.55 | 32 kHz stereo PCM |
| Satyanarayan Pujan, chapter 4 | `puja-satyanarayan-c04` | 352.55–382.65 | Original 48 kHz stereo PCM |

The two longer clips were resampled with FFmpeg to keep each WAV below 25 MB.
The source repeats lines in the offerings and returns to the Durga invocation
after the Satyanarayan opening. Only that opening is attached to Satyanarayan.
Review did not identify Namakam 3 in the supplied recording, so there is no B026
clip for that reading. Sanskrit pronunciation has not been independently reviewed.

## Suno batch B033 checked 6 December 2026

The supplied `Batch B033.wav` is 168.96 seconds of 48 kHz, 16-bit stereo PCM.
SHA-256 `e653127f3ad7d65db2d87bd4fafb094d627fb99d11fdfcbf9484a60552b6e59a`.
Local Whisper.cpp transcription identified the five readings in manifest order,
including all four verse landmarks in each Chatushloki. Transcription and
quieter waveform passages guided the cuts. The clips preserve every source
PCM frame in order. Sanskrit pronunciation has not been independently reviewed.

| Library reading | WAV basename under `audio/b033` | Source interval (seconds) |
| --- | --- | --- |
| Ekashloki Ramayana | `reading-ramayana` | 0–26.6546 |
| Ekashloki Bhagavata | `reading-bhagavata` | 26.6546–52.7998 |
| Ekashloki Mahabharata | `reading-mahabharata` | 52.7998–77.6471 |
| Chatushloki Gita | `reading-gita-four` | 77.6471–122.9042 |
| Chatushloki Bhagavata | `reading-bhagavata-four` | 122.9042–168.9600 |

## Historical Wikimedia recordings verified 14 November 2026

The provenance below documents the earlier Wikimedia audio. Current playback
uses the batch recordings listed above and in the library's recording registry.

Wikimedia Commons imageinfo/extmetadata was checked directly. Original file size,
SHA-1, creator, description and explicit licence were verified before adding local
assets. Files are redistributed byte-for-byte; local Vasudeva extension is .ogg
instead of .oga, with no transcoding or other edits. Public source/license links,
creator and change statements appear beside each player and in third-party notices.
No expert pronunciation certification or endorsement is claimed.

| Mantra | Local asset | Creator | Licence | Duration | Bytes | SHA-1 |
| --- | --- | --- | --- | --- | --- | --- |
| Shiva Panchakshara | shiva-mantra.wav | शिव साहिल | CC BY-SA 4.0 | 5.12 s | 163970 | a833b9d256e5f638a102ac441b3e868fd310c074 |
| Vasudeva | vasudeva-mantra.ogg | Tito Dutta | CC BY-SA 3.0 | 3.960204 s | 61874 | 09367527b034d916fc3543ef6edb830c75541e88 |

Shiva source: https://commons.wikimedia.org/wiki/File:Om_Namah_Shivaya_audio.wav
Original: https://upload.wikimedia.org/wikipedia/commons/1/11/Om_Namah_Shivaya_audio.wav
Licence: https://creativecommons.org/licenses/by-sa/4.0/

Vasudeva source: https://commons.wikimedia.org/wiki/File:Om_Namo_Bhagavate_Vasudevaya_Pronunciation.oga
Original: https://upload.wikimedia.org/wikipedia/commons/1/11/Om_Namo_Bhagavate_Vasudevaya_Pronunciation.oga
Licence: https://creativecommons.org/licenses/by-sa/3.0/

Ganesha: no suitable matching freely licensed recording was verified; the player
remains unavailable. A licence applying only to accompanying background music is
not sufficient evidence for the mantra recording. No such candidate was included.
The Khajuraho performance clip was not used as an isolated pronunciation lesson.

Gayatri, Shiva and Vasudeva each have separate saved audio targets/counts. Older
backups still import; unknown audio IDs reject. Actual audio completions never
increment client chanting counts or complete certificates. Playback is on demand,
served locally, and pauses when leaving the app/section.

Evidence: .publish/japseva-audio-source-review.json, japseva-audio-model.log,
japseva-audio-browser.log. Production status is recorded in the functionality ledger.

Verified on 12 November 2026 against the Wikimedia Commons file description page. Recordings are learning references; completed audio plays are counted separately from client chanting records.

## Gayatri Mantra

- Local asset: `apps/japseva/frontend/audio/gayatri-mantra.ogg`
- Recording title: **Gayatri mantra.ogg**
- Creator: **Wilfredor** (embedded author metadata: Wilfredo R. Rodríguez H.)
- Source: https://commons.wikimedia.org/wiki/File:Gayatri_mantra.ogg
- Original: https://upload.wikimedia.org/wikipedia/commons/1/11/Gayatri_mantra.ogg
- Licence: **CC0 1.0 Universal Public Domain Dedication** — https://creativecommons.org/publicdomain/zero/1.0/
- Suggested visible credit: **Gayatri Mantra · Wilfredor · CC0 1.0 · Wikimedia Commons**. Link the creator/file page and licence.
- Changes: none; original Ogg Vorbis recording redistributed byte-for-byte.
- Duration: 20.924 seconds; size: 988,195 bytes.
- Verified SHA-1: `76843c1d09b7c69e6c364e0f9efe0574579f9d0a`.

The file page identifies this recording as a recitation of the Gayatri Mantra. It is not a recording of other library mantras and must only be attached to Gayatri. The recording's free licence is verified; no expert review of pronunciation is claimed.

Do not attach unrelated chanting to a mantra merely to fill an audio slot. Additional mantras should show audio unavailable until a matching recording and its licence are verified.
