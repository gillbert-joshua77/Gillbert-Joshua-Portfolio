export type SceneQuality = "high" | "low";

export interface CoreSceneProps {
  active: boolean;
}

export interface CoreGroupProps {
  reducedMotion: boolean;
  quality: SceneQuality;
}

export interface CoreObjectProps {
  quality: SceneQuality;
  reducedMotion: boolean;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}
