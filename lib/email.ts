import * as nodemailer from "nodemailer";

type OrderEmailData = {
  orderNumber: string;
  customer: { name: string; email?: string; phone: string };
  items: { name: string; size?: string; quantity: number; price: number; subtotal: number }[];
  shippingAddress: {
    address: string;
    city: string;
    province: string;
    postalCode?: string;
    country?: string;
  };
  subtotal: number;
  shippingFee: number;
  total: number;
};

export async function sendOrderNotification(order: OrderEmailData) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const recipient = process.env.ORDER_NOTIFICATION_EMAIL;

  if (!user || !pass || !recipient) {
    console.warn("Order email skipped: Gmail environment variables are missing.");
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  const money = (amount: number) =>
    `Rs. ${amount.toLocaleString("en-PK")}`;

  const itemRows = order.items.map((item) => `
    <tr>
      <td style="padding:10px;border-bottom:1px solid #eee">${item.name} ${item.size ? `(${item.size})` : ""}</td>
      <td style="padding:10px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
      <td style="padding:10px;border-bottom:1px solid #eee;text-align:right">${money(item.subtotal)}</td>
    </tr>
  `).join("");

  await transporter.sendMail({
    from: `"The Modern Perfumes" <${user}>`,
    to: recipient,
    subject: `New Order Received - ${order.orderNumber}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:650px;margin:auto;color:#172033">
        <div style="background:#071B3A;color:#D8A73B;padding:22px;text-align:center">
          <h2 style="margin:0">THE MODERN PERFUMES</h2>
          <p style="margin:8px 0 0;color:white">New Order Notification</p>
        </div>
        <div style="padding:22px">
          <h2>New Order Received</h2>
          <p><strong>Order Number:</strong> ${order.orderNumber}</p>
          <h3>Customer Details</h3>
          <p><strong>Name:</strong> ${order.customer.name}<br>
          <strong>Phone:</strong> ${order.customer.phone}<br>
          <strong>Email:</strong> ${order.customer.email || "Not provided"}</p>
          <h3>Ordered Products</h3>
          <table style="width:100%;border-collapse:collapse">
            <thead><tr style="background:#f5f5f5">
              <th style="padding:10px;text-align:left">Product</th>
              <th style="padding:10px">Qty</th>
              <th style="padding:10px;text-align:right">Subtotal</th>
            </tr></thead>
            <tbody>${itemRows}</tbody>
          </table>
          <p><strong>Subtotal:</strong> ${money(order.subtotal)}<br>
          <strong>Delivery:</strong> ${money(order.shippingFee)}<br>
          <strong>Total:</strong> ${money(order.total)}</p>
          <h3>Delivery Address</h3>
          <p>${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.province} ${order.shippingAddress.postalCode || ""}, ${order.shippingAddress.country || "Pakistan"}</p>
          <p><strong>Payment:</strong> Bank Transfer (Pending)</p>
        </div>
      </div>
    `,
  });
}
