export type SceneQuality = "high" | "low";

export interface CoreSceneProps {
  active: boolean;
}

export interface CoreGroupProps {
  reducedMotion: boolean;
  quality: SceneQuality;
}
