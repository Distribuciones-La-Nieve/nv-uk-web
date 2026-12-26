import { HomePage, type HomeScenes } from "@corporativo/site-kit";
import { AlliesShowcase } from "@/components/AlliesShowcase";
import { CustomerDestinations } from "@/components/CustomerDestinations";
import { ProductBoxStory } from "@/components/ProductBoxStory";
import { TechnologyScreens } from "@/components/TechnologyScreens";
import { siteConfig } from "@/site.config";

const scenes: HomeScenes = {
  Opening: ProductBoxStory,
  Allies: AlliesShowcase,
  Channels: CustomerDestinations,
  Technology: TechnologyScreens,
};

export default function Page() {
  return <HomePage site={siteConfig} scenes={scenes} />;
}
