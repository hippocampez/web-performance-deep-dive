// 대용량 데이터 필터링 및 집계
// 나쁜 예: 모든 데이터를 받아서 클라이언트에서 필터링
function Dashboard() {
  const { data: allSales } = useQuery("sales", () =>
    fetch("/api/sales/all").then((r) => r.json()),
  ); // 수만 건의 데이터

  const monthlySummary = useMemo(() => {
    return allSales.reduce((acc, sale) => {
      const month = sale.date.substring(0, 7);
      acc[month] = (acc[month] || 0) + sale.amount;
      return acc;
    }, {});
  }, [allSales]);

  return <Chart data={monthlySummary} />;
}
// 좋은 예: 서버에서 집계된 데이터만 받기
// 서버 API
app.get("/api/sales/monthly-summary", async (req, res) => {
  const summary = await db.sales.aggregate([
    {
      $group: {
        _id: { $substr: ["$date", 0, 7] },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json(summary); // 12개월 데이터만 전송
});

// 클라이언트
function Dashboard() {
  const { data: monthlySummary } = useQuery("monthlySummary", () =>
    fetch("/api/sales/monthly-summary").then((r) => r.json()),
  );

  return <Chart data={monthlySummary} />;
}
