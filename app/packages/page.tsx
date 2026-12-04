import PackagesCategoryTabs from "@/components/PackagesCategoryTabs";
import PageHero from "@/components/home/PageHero";
import { CONTAINER } from "@/components/home/styles";
import { getPackagesData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Investment",
};

export default async function PackagesPage() {
  const packages = await getPackagesData();

  return (
    <div className="bg-black text-white">
      <PageHero
        eyebrow="Investment"
        title="Transparent tiers"
        copy="From intimate pre-shoots to full wedding-day coverage, here is every collection we offer — clear pricing before we craft your day."
      />

      <div className={`${CONTAINER} !pt-6 lg:!pt-8`}>
        <PackagesCategoryTabs packages={packages} />
      </div>
    </div>
  );
}
