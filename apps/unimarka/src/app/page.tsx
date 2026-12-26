import { HomePage, type HomeScenes } from "@corporativo/site-kit";
import { AlliesCluster } from "@/components/AlliesCluster";
import { BusinessWorlds } from "@/components/BusinessWorlds";
import { TechnologyBubbles } from "@/components/TechnologyBubbles";
import { siteConfig } from "@/site.config";

const scenes: HomeScenes = {
  Allies: AlliesCluster,
  Channels: BusinessWorlds,
  Technology: TechnologyBubbles,
};

export default function Page() {
  return <HomePage site={siteConfig} scenes={scenes} />;
}
