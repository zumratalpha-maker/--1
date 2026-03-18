import { VideoScript } from "../types";

/**
 * Generates a simplified CapCut draft_content.json structure.
 * Note: Real CapCut drafts are extremely complex. This provides the core structure
 * that an automation tool would use to "inject" content.
 */
export function generateCapCutDraftJson(script: VideoScript) {
  const draftId = crypto.randomUUID();
  
  // Basic template for a CapCut draft_content.json
  const draft = {
    id: draftId,
    name: script.title,
    fps: 30,
    duration: script.scenes.reduce((acc, s) => acc + s.duration * 1000000, 0), // microseconds
    tracks: [
      {
        id: "video_track_1",
        type: "video",
        segments: script.scenes.map((scene, index) => ({
          id: `segment_${index}`,
          material_id: `material_${index}`,
          source_timerange: { duration: scene.duration * 1000000, start: 0 },
          target_timerange: { duration: scene.duration * 1000000, start: script.scenes.slice(0, index).reduce((acc, s) => acc + s.duration * 1000000, 0) }
        }))
      },
      {
        id: "audio_track_1",
        type: "audio",
        segments: script.scenes.map((scene, index) => ({
          id: `audio_segment_${index}`,
          material_id: `audio_material_${index}`,
          source_timerange: { duration: scene.duration * 1000000, start: 0 },
          target_timerange: { duration: scene.duration * 1000000, start: script.scenes.slice(0, index).reduce((acc, s) => acc + s.duration * 1000000, 0) }
        }))
      }
    ],
    materials: {
      videos: script.scenes.map((scene, index) => ({
        id: `material_${index}`,
        path: `C:/SoloOS/Assets/${scene.id}.mp4`, // Placeholder path
        type: "video"
      })),
      audios: script.scenes.map((scene, index) => ({
        id: `audio_material_${index}`,
        path: `C:/SoloOS/Assets/${scene.id}_vo.mp3`, // Placeholder path
        type: "audio"
      }))
    }
  };

  return JSON.stringify(draft, null, 2);
}

export function downloadDraft(script: VideoScript) {
  const json = generateCapCutDraftJson(script);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'draft_content.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
