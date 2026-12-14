# Golpo Jonaki: Handoff

## Project
12 Bangla Liberation War reels, 1080x1920, 60 fps, 2:30 each. Remotion + React + TypeScript.
Location: D:\golpo-jonaki (no "!" in folder names).

## Inputs
- content/Scripts.md, content/characters-reels.md (characters.md is a different story; unused)
- public/assets/reel_XX/: lines.json, lines/*.wav, voice.wav, voice.srt
- tools/rhubarb/rhubarb.exe (with its res folder)

## Decisions
- SVG art drawn in code, semi-realistic
- All 37 rigs; narrator and unknown voice have none
- Audio is padded to 2:30 with pauses, intro and outro
- Music and SFX are synthesized by script (none were supplied)

## Status
- Phase 1: approved. Validation passed (12 reels, 37 rigs).
- Phase 2: code delivered; not yet tested (package.json comma error).
- Phase 3: code delivered; not yet tested.

## Commands
npm run typecheck | npm run studio | npm run lipsync -- 1 | npm run reel -- 1

## Code map
src/characters: rigs | src/anim: timing, tags, poses, actors
src/reel: scenes, backgrounds, captions, audio, composition
scripts: validate, lipsync, sfx, render

## Known limits
- Art is stylized, not photoreal
- Activities are picked by rules; hug is a one-character gesture
- Synthesized music/SFX are basic; replace WAVs in public/audio with the same names