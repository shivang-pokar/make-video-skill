import { Composition } from "remotion";
import { YtVideo, calcYtVideo } from "./yt/YtVideo";
import { YtExplainer } from "./yt/Explainer";
import { BmadGsdThumb } from "./yt/stages/BmadGsdThumb";
import { OpenWeightsThumb } from "./yt/stages/OpenWeightsThumb";

export const Root: React.FC = () => (
  <>
    <Composition id="YtExplainer" component={YtExplainer} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{ slug: "dns-demo" }} calculateMetadata={calcYtVideo} />
    <Composition id="YtVideo" component={YtVideo} width={1920} height={1080} fps={30} durationInFrames={300} defaultProps={{ slug: "dns-demo" }} calculateMetadata={calcYtVideo} />
    {/* thumbnails: one per episode, copy the closest */}
    <Composition id="ExampleThumbA" component={OpenWeightsThumb} width={1280} height={720} fps={30} durationInFrames={1} />
    <Composition id="ExampleThumbB" component={BmadGsdThumb} width={1280} height={720} fps={30} durationInFrames={1} />
  </>
);
