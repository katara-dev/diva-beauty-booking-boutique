// Homepage "Art of Transformation" film. Set `src` to the uploaded video's address to switch
// the section from its placeholder to the real player; `poster` shows while the video loads.
import { images } from "./images";

export const transformationFilm: { src: string | null; poster: string } = {
  src: null,
  poster: images.makeup,
};
