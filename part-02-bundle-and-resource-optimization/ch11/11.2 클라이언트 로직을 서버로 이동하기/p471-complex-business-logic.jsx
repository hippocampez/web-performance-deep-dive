// 복잡한 비즈니스 로직
// 나쁜 예: 클라이언트에서 할인 계산
function CartSummary({ items, user, coupons }) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  // 복잡한 할인 로직
  let discount = 0;

  if (user.membershipLevel === "premium") {
    discount += subtotal * 0.1;
  }

  if (coupons.includes("WELCOME20")) {
    discount += subtotal * 0.2;
  }

  if (subtotal > 50000) {
    discount += 5000;
  }

  const total = subtotal - discount;

  return <div>합계: {total}원</div>;
}

// 좋은 예: 서버에서 할인 계산
// 서버 API
app.post("/api/cart/calculate", async (req, res) => {
  const { items, userId, coupons } = req.body;

  const user = await db.users.findById(userId);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  // 서버에서 검증된 할인 계산
  const discount = await discountService.calculate({
    subtotal,
    user,
    coupons,
    items,
  });

  res.json({
    subtotal,
    discount,
    total: subtotal - discount,
    breakdown: discount.breakdown,
  });
});

// 클라이언트
function CartSummary({ items }) {
  const { data: summary } = useQuery(["cart", items], () =>
    fetch("/api/cart/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    }).then((r) => r.json()),
  );

  return (
    <div>
      <p>소계: {summary.subtotal}원</p>
      <p>할인: -{summary.discount}원</p>
      <p>합계: {summary.total}원</p>
    </div>
  );
}
