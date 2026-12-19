import ProductsListing from "./ProductsListing";

export const metadata = {
  title: "All Products | The Modern Perfumes",
  description: "Explore French Designer Impressions and Oriental Perfume Oils.",
};

export const instant = false;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    brand?: string | string[];
    manufacturer?: string | string[];
    search?: string | string[];
  }>;
}) {
  const params = await searchParams;

  const searchValue = params.search;
  const initialSearch = Array.isArray(searchValue)
    ? searchValue[0] ?? ""
    : searchValue ?? "";

  const brandValue = params.brand;
  const initialBrand = Array.isArray(brandValue)
    ? brandValue[0] ?? ""
    : brandValue ?? "";

  const manufacturerValue = params.manufacturer;
  const initialManufacturer = Array.isArray(manufacturerValue)
    ? manufacturerValue[0] ?? ""
    : manufacturerValue ?? "";

  return (
    <ProductsListing
      products={[]}
      serverMode={true}
      initialBrand={initialBrand}
      initialManufacturer={initialManufacturer}
      initialSearch={initialSearch}
    />
  );
}
