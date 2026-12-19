import BlogGuideLayout from "../components/BlogGuideLayout";

export const metadata = {
  title: "Top Fragrance Notes Explained: Top, Middle & Base Notes",
  description: "Learn what top, middle and base fragrance notes mean, explore popular scent families and understand how a perfume develops on your skin.",
};

export default function Page() {
  return (
    <BlogGuideLayout
      category="Fragrance Education"
      title="Top Fragrance Notes and What They Mean"
      subtitle="Discover how fragrance notes work, why perfumes change over time and how to recognise the scent families you enjoy."
      readTime="7 min read"
      intro="A fragrance is more than a single smell. It is a combination of aromatic materials arranged to create an overall scent experience. Perfumers often describe this development through top, middle and base notes. Learning these terms makes it easier to understand fragrance descriptions and choose scents that match your taste."
      sections={[
        {
          heading: "What Are Top Notes?",
          paragraphs: [
            "Top notes are the scents you usually notice first after applying a fragrance. They help create the initial impression and are often made with fresh, bright or light-smelling materials.",
            "Common examples include bergamot, lemon, orange, grapefruit and other citrus notes. Mint and certain aromatic herbs can also contribute a fresh opening. Top notes are often more noticeable during the first stage of wear."
          ]
        },
        {
          heading: "What Are Middle Notes?",
          paragraphs: [
            "Middle notes, sometimes called heart notes, become more noticeable as the initial opening settles. They help define the central character of a fragrance and connect its opening with its deeper base.",
            "Popular middle-note materials include rose, jasmine, lavender, geranium, cinnamon and other floral or spicy accords. These notes can make a fragrance feel floral, aromatic, warm or balanced."
          ]
        },
        {
          heading: "What Are Base Notes?",
          paragraphs: [
            "Base notes provide depth to a fragrance and become more apparent as it develops. They often include richer materials that give a composition its warm, woody, musky or resinous character.",
            "Common examples include sandalwood, cedarwood, vanilla, amber accords, patchouli and musk. Their presence can influence the overall impression that remains later in the fragrance experience."
          ]
        },
        {
          heading: "Popular Fragrance Families",
          paragraphs: [
            "Citrus fragrances are often associated with bright and refreshing impressions. Floral compositions may feature rose, jasmine or other flower-inspired notes, while woody fragrances can include cedarwood, sandalwood and vetiver.",
            "Oriental or amber-style fragrances often feature warm spices, resins, vanilla and rich accords. Aquatic and aromatic styles can offer clean, airy or herbal impressions. Many perfumes combine several families rather than belonging to only one."
          ]
        },
        {
          heading: "How to Read a Perfume Description",
          paragraphs: [
            "When reading a fragrance description, look at the complete note structure rather than judging a perfume by its first listed ingredient. The opening, heart and base work together to create the overall composition.",
            "Remember that a listed note does not always mean a natural ingredient is used. Perfumery can recreate scent impressions through different aromatic materials and accords."
          ]
        },
        {
          heading: "How to Discover Your Favourite Notes",
          paragraphs: [
            "Start by identifying scents you already enjoy in everyday products, flowers, spices or nature. Try fragrances from different families and compare how they develop on your skin.",
            "Avoid testing too many fragrances at once. Give each scent time to settle and consider how comfortable it feels after the initial opening."
          ]
        }
      ]}
      conclusion="Understanding top, middle and base notes gives you a useful way to explore fragrances. Use note descriptions as a guide, but let your own experience and preferences make the final decision."
    />
  );
}
