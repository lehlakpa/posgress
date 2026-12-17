import pool from "../config/database.js";

export async function getOrders(limit = 50) {
  const result = await pool.query(
    `SELECT o.id, o.table_id, t.table_name, o.customer_name, o.customer_number,
            o.payment_method, o.payment_status, o.total_amount, o.created_at,
            COALESCE(
              json_agg(json_build_object(
                'product_id', oi.product_id,
                'product_name', oi.product_name,
                'quantity', oi.quantity,
                'unit_price', oi.unit_price,
                'line_total', oi.line_total
              )) FILTER (WHERE oi.id IS NOT NULL),
              '[]'::json
            ) AS items
     FROM orders o
     JOIN dining_tables t ON t.id = o.table_id
     LEFT JOIN order_items oi ON oi.order_id = o.id
     GROUP BY o.id, t.table_name
     ORDER BY o.created_at DESC, o.id DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export async function createOrder({ tableId, customerName, customerNumber, items, paymentMethod }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const ids = items.map(({ product_id }) => product_id);
    const productsResult = await client.query(
      "SELECT id, product_name, price FROM products WHERE id = ANY($1::int[])",
      [ids]
    );
    const productsById = new Map(productsResult.rows.map((product) => [product.id, product]));
    if (productsById.size !== new Set(ids).size) {
      await client.query("ROLLBACK");
      return { missingProduct: true };
    }

    const orderLines = items.map(({ product_id, quantity }) => {
      const product = productsById.get(product_id);
      const unitPrice = Number(product.price);
      return {
        product_id,
        product_name: product.product_name,
        quantity,
        unit_price: unitPrice,
        line_total: Number((unitPrice * quantity).toFixed(2))
      };
    });
    const total = Number(orderLines.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
    const orderResult = await client.query(
      `INSERT INTO orders (table_id, customer_name, customer_number, payment_method, payment_status, total_amount)
       VALUES ($1, $2, $3, $4, 'pending', $5)
       RETURNING id, table_id, customer_name, customer_number, payment_method, payment_status, total_amount, created_at`,
      [tableId, customerName, customerNumber, paymentMethod, total]
    );
    const order = orderResult.rows[0];
    for (const item of orderLines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.product_id, item.product_name, item.quantity, item.unit_price, item.line_total]
      );
    }
    await client.query("COMMIT");
    return { order: { ...order, items: orderLines } };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
