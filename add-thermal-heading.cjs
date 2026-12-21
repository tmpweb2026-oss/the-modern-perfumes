const m = require("mongoose");
require("dotenv").config({ path: ".env.local" });

m.connect(process.env.MONGODB_URI).then(async () => {
  const c = m.connection.collection("products");

  const product = await c.findOne({ slug: "acteur-04-0003" });

  if (!product) throw new Error("Acteur product not found");

  const oldText = "Formulated with high molecular weight cosmetic aroma molecules";
  const heading = "Thermal Stability & Performance\n\n";

  if (product.longDescription.includes(heading + oldText)) {
    console.log("Heading already exists. No change made.");
  } else if (product.longDescription.includes(oldText)) {
    const updated = product.longDescription.replace(oldText, heading + oldText);
    await c.updateOne(
      { _id: product._id },
      { $set: { longDescription: updated } }
    );
    console.log("THERMAL STABILITY HEADING ADDED TO ACTEUR");
  } else {
    throw new Error("Target paragraph not found. No change made.");
  }

  await m.disconnect();
}).catch(async e => {
  console.error(e.message);
  await m.disconnect();
  process.exit(1);
});
