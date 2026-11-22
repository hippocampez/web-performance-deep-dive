// 무거운 라이브러리가 필요한 작업
// 나쁜 예: 클라이언트에서 마크다운 파싱
import { marked } from "marked"; // 약 50KB
import DOMPurify from "dompurify"; // 약 45KB

function ArticleContent({ markdown }) {
  const html = useMemo(() => {
    const rawHtml = marked(markdown);
    return DOMPurify.sanitize(rawHtml);
  }, [markdown]);

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

// 좋은 예: 서버에서 HTML로 변환해서 전달
// 서버 API(서버에서는 sanitize-html 사용)
import sanitizeHtml from "sanitize-html";

app.get("/api/articles/:id", async (req, res) => {
  const article = await db.articles.findById(req.params.id);

  const html = marked(article.content);
  const sanitized = sanitizeHtml(html);

  res.json({
    ...article,
    html: sanitized,
  });
});

// 클라이언트
function ArticleContent({ articleId }) {
  const { data: article } = useQuery(["article", articleId], () =>
    fetch(`/api/articles/${articleId}`).then((r) => r.json()),
  );

  return <div dangerouslySetInnerHTML={{ __html: article.html }} />;
}
