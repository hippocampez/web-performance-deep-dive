// 복잡한 데이터 구조 변환
// 나쁜 예: 클라이언트에서 복잡한 데이터 변환
import _ from "lodash"; // 약 70KB

function ProductGrid({ rawData }) {
  // 여러 데이터 소스 조합 및 변환
  const products = useMemo(() => {
    return rawData.products.map((product) => {
      // 재고 정보 조합
      const inventory = rawData.inventory.find(
        (inv) => inv.productId === product.id,
      );

      // 가격 정보 조합(여러 통화, 할인 등)
      const pricing = rawData.pricing
        .filter((p) => p.productId === product.id)
        .reduce((acc, p) => {
          acc[p.currency] = {
            price: p.price,
            discount: p.discount,
            final: p.price - p.discount,
          };
          return acc;
        }, {});

      // 리뷰 평균 계산
      const reviews = rawData.reviews.filter((r) => r.productId === product.id);
      const avgRating = _.meanBy(reviews, "rating");

      // 태그 정규화
      const tags = _.uniq(
        product.tags.concat(product.categories).map((t) => t.toLowerCase()),
      );

      return {
        id: product.id,
        name: product.name,
        inStock: inventory?.quantity > 0,
        stockCount: inventory?.quantity || 0,
        pricing,
        avgRating: avgRating || 0,
        reviewCount: reviews.length,
        tags,
      };
    });
  }, [rawData]);

  return <div>{/* 렌더링 */}</div>;
}

// 좋은 예: 서버에서 변환해서 전달
// 서버 API
app.get("/api/products/display", async (req, res) => {
  const products = await db.products.find();

  const displayData = await Promise.all(
    products.map(async (product) => {
      // 병렬로 데이터 조회
      const [inventory, pricing, reviews] = await Promise.all([
        db.inventory.findOne({ productId: product.id }),
        db.pricing.find({ productId: product.id }),
        db.reviews.find({ productId: product.id }),
      ]);

      // 서버에서 미리 계산 및 변환
      const pricingMap = pricing.reduce((acc, p) => {
        acc[p.currency] = {
          price: p.price,
          discount: p.discount,
          final: p.price - p.discount,
        };
        return acc;
      }, {});

      const avgRating = reviews.length
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

      const tags = [
        ...new Set(
          product.tags.concat(product.categories).map((t) => t.toLowerCase()),
        ),
      ];

      return {
        id: product.id,
        name: product.name,
        inStock: inventory?.quantity > 0,
        stockCount: inventory?.quantity || 0,
        pricing: pricingMap,
        avgRating,
        reviewCount: reviews.length,
        tags,
      };
    }),
  );

  res.json(displayData);
});
