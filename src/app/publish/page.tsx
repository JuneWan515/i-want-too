export default function PublishPage() {
  return (
    <section className="page">
      <div className="page-header">
        <p className="eyebrow">发布愿望</p>
        <h1>我想……</h1>
        <p className="hero-copy">
          写下一件具体、可理解、可想象的事。发布后，它会成为别人宇宙里偶然遇见的一颗愿望星球。
        </p>
      </div>

      <div className="grid">
        <form className="form-card">
          <p className="eyebrow">愿望节点</p>
          <h2>放入宇宙</h2>
          <div className="field">
            <label htmlFor="content">愿望</label>
            <input
              id="content"
              name="content"
              maxLength={30}
              placeholder="去新疆看一次星空"
              required
            />
          </div>

          <ul className="rule-list" aria-label="愿望标准">
            <li>必须具体、可理解、可想象。</li>
            <li>发布后系统生成暗号，但发布者默认看不到。</li>
            <li>平台不提供搜索、匹配、私信或同路人入口。</li>
          </ul>

          <div className="form-actions">
            <button className="ghost-button primary" type="submit">成为星球</button>
          </div>
        </form>

        <article className="form-card">
          <p className="eyebrow">推荐</p>
          <h2>足够具体</h2>
          <ul className="rule-list">
            <li>去新疆看一次星空</li>
            <li>学会潜水</li>
            <li>一个人旅行</li>
            <li>学做一道拿手菜</li>
          </ul>
        </article>

        <article className="form-card">
          <p className="eyebrow">不建议</p>
          <h2>太抽象的愿望</h2>
          <ul className="rule-list">
            <li>变有钱</li>
            <li>变成功</li>
            <li>变快乐</li>
            <li>成为更好的自己</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
