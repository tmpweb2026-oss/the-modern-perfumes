import CategoryListing from "../CategoryListing";

export const instant = false;

export const metadata = {
  title: "Oriental Perfume Oils | The Modern Perfumes",
  description: "Explore our collection of rich and captivating oriental perfume oils.",
};

export default function OrientalPerfumeOilsPage() {
  return (
    <CategoryListing
      products={[]}
      categoryTitle="Oriental Perfume Oils"
      description="Immerse in the timeless heritage of traditional Eastern perfumery with our uncut oriental perfume oils and pure attars. Featuring authentic Cambodian and Dehn Al Oudh notes, amber resins, Taif rose, and musk isolates, these alcohol-free concentrates are crafted for daily wear, prayer gatherings, and luxury blending."
    />
  );
}
