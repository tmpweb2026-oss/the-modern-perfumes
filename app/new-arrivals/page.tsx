import NewArrivalsListing from "./NewArrivalsListing";

export const metadata = {
  title: "New Arrivals | The Modern Perfumes",
  description: "Discover the latest additions to The Modern Perfumes collection.",
};

export const instant = false;

export default function NewArrivalsPage() {
  return <NewArrivalsListing />;
}