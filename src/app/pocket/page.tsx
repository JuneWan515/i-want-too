"use client";

import type { CSSProperties, FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  type DreamBucket,
  type DreamSeed,
  type FruitRecord,
  dreamSeeds,
  fruitRecords,
  lifeVersions,
} from "@/lib/iwt-data";

type PocketSection = "tree" | "dreams" | "other" | "version";

const pocketSections: Array<{ id: PocketSection; label: string; icon: string }> = [
  { id: "tree", label: "世界树", icon: "◇" },
  { id: "dreams", label: "梦想清单", icon: "◎" },
  { id: "other", label: "另一个我", icon: "◇" },
  { id: "version", label: "来时路", icon: "△" },
];

const branchStyles: CSSProperties[] = [
  { "--bottom": "122px", "--length": "150px", "--angle": "-28deg" } as CSSProperties,
  { "--bottom": "166px", "--length": "178px", "--angle": "24deg" } as CSSProperties,
  { "--bottom": "214px", "--length": "132px", "--angle": "-18deg" } as CSSProperties,
  { "--bottom": "252px", "--length": "116px", "--angle": "31deg" } as CSSProperties,
];

const fruitStyles: CSSProperties[] = [
  { "--right": "38%", "--bottom": "228px" } as CSSProperties,
  { "--right": "55%", "--bottom": "160px" } as CSSProperties,
  { "--right": "47%", "--bottom": "285px" } as CSSProperties,
  { "--right": "61%", "--bottom": "206px" } as CSSProperties,
];

function todayText() {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function PocketPage() {
  const [activeSection, setActiveSection] = useState<PocketSection>("tree");
  const [seeds, setSeeds] = useState<DreamSeed[]>(dreamSeeds);
  const [fruits, setFruits] = useState<FruitRecord[]>(fruitRecords);
  const [completing, setCompleting] = useState<DreamSeed | null>(null);
  const [rating, setRating] = useState(5);
  const [note, setNote] = useState("");
  const [completedAt, setCompletedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [otherMeIds, setOtherMeIds] = useState<string[]>([]);

  const soon = useMemo(() => seeds.filter((item) => item.bucket === "soon"), [seeds]);
  const later = useMemo(() => seeds.filter((item) => item.bucket === "later"), [seeds]);
  const otherMe = useMemo(() => {
    if (otherMeIds.length === 0) return lifeVersions.slice(0, 3);
    const selected = otherMeIds
      .map((id) => lifeVersions.find((version) => version.id === id))
      .filter((version): version is (typeof lifeVersions)[number] => Boolean(version));
    return selected.length > 0 ? selected : lifeVersions.slice(0, 3);
  }, [otherMeIds]);

  useEffect(() => {
    const raw = window.localStorage.getItem("iwt-other-me-ids");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setOtherMeIds(parsed.filter((id): id is string => typeof id === "string"));
      }
    } catch {
      setOtherMeIds([]);
    }
  }, []);

  function moveSeed(id: string, bucket: DreamBucket) {
    setSeeds((items) => items.map((item) => (item.id === id ? { ...item, bucket } : item)));
  }

  function openCompletion(seed: DreamSeed) {
    setCompleting(seed);
    setRating(5);
    setNote("");
    setCompletedAt(new Date().toISOString().slice(0, 10));
  }

  function submitCompletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!completing) return;

    setFruits((items) => [
      {
        id: `fruit-${completing.id}-${Date.now()}`,
        wish: completing.wish,
        completedAt,
        rating,
        note: note.trim() || "我完成了这件事，想把这一刻留在世界树上。",
      },
      ...items,
    ]);
    setSeeds((items) => items.filter((item) => item.id !== completing.id));
    setCompleting(null);
  }

  return (
    <section className="page">
      <div className="page-header">
        <p className="eyebrow">{todayText()}</p>
        <h1>口袋</h1>
        <p className="hero-copy">
          这里先看你的世界树，再管理梦想清单。你收藏过的平行人生会成为“另一个我”，自己的变化则写入人生版本升级。
        </p>
      </div>

      <nav className="pocket-section-nav" aria-label="口袋分类">
        {pocketSections.map((section) => (
          <button
            type="button"
            className={activeSection === section.id ? "active" : ""}
            onClick={() => setActiveSection(section.id)}
            key={section.id}
          >
            <span>{section.icon}</span>
            {section.label}
          </button>
        ))}
      </nav>

      <div className="pocket-section-panel">
        {activeSection === "tree" ? (
          <section className="tree-stage" aria-label="世界树">
            <div className="world-tree">
              <span className="tree-trunk" />
              {branchStyles.map((style, index) => (
                <span className="tree-branch" style={style} key={lifeVersions[index]?.id ?? index} />
              ))}
              {fruitStyles.slice(0, Math.max(1, fruits.length)).map((style, index) => (
                <span className="tree-fruit" style={style} key={fruits[index]?.id ?? index} />
              ))}
            </div>
            <div className="tree-caption">
              <p className="eyebrow">世界树</p>
              <h2>树枝、种子、果实</h2>
              <p>更新人生版本，长出树枝；收藏愿望，获得种子；完成愿望，结成果实。</p>
            </div>
          </section>
        ) : null}

        {activeSection === "dreams" ? (
          <section className="dream-section">
            <p className="eyebrow">梦想清单</p>
            <div className="dream-grid">
              <DreamColumn
                title="近期"
                tone="near"
                subtitle="近在轨道的梦想"
                emptyText="近期还没有种子。"
                items={soon}
                marker="不久后见。"
                moveLabel="移到远方"
                onMove={(id) => moveSeed(id, "later")}
                onComplete={openCompletion}
              />
              <DreamColumn
                title="远方"
                tone="far"
                subtitle="远在星海的梦想"
                emptyText="远方还很安静。"
                items={later}
                marker="总有一天。"
                moveLabel="移到近期"
                onMove={(id) => moveSeed(id, "soon")}
                onComplete={openCompletion}
              />
              <div className="dream-column dream-column-fruit">
                <div className="tabs" aria-label="已经实现">
                  <button className="tab active" type="button">果实</button>
                  <span className="bucket-subtitle">已经发光的结果</span>
                </div>
                {fruits.map((fruit) => (
                  <article className="pocket-card dream-card fruit-card" key={fruit.id}>
                    <p className="card-time">{fruit.completedAt}</p>
                    <h2>{fruit.wish}</h2>
                    <p>{fruit.note}</p>
                    <p className="card-meta">{"★".repeat(fruit.rating)}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {activeSection === "other" ? (
          <section>
            <div className="section-heading-row">
              <div>
                <p className="eyebrow">另一个我</p>
                <h2>我也想要的平行人生</h2>
              </div>
            </div>
            <div className="version-grid">
              {otherMe.map((version) => (
                <article className="version-card" key={`other-${version.id}`}>
                  <p className="card-time">{version.publishedAt}</p>
                  <h3>{version.region}｜{version.job}</h3>
                  <p>{version.thought}</p>
                  <p className="card-meta">{version.futureLine}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {activeSection === "version" ? (
          <section>
            <div className="section-heading-row">
              <div>
                <p className="eyebrow">来时路</p>
                <h2>我的人生版本升级</h2>
              </div>
              <button className="ghost-button primary" type="button">修改我的信息</button>
            </div>
            <form className="form-card profile-version-form">
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="region">地区</label>
                  <input id="region" name="region" placeholder="上海" />
                </div>
                <div className="field">
                  <label htmlFor="job">职业</label>
                  <input id="job" name="job" placeholder="审计" />
                </div>
                <div className="field full">
                  <label htmlFor="thought">对工作、生活的想法</label>
                  <textarea id="thought" name="thought" maxLength={80} placeholder="一年有四个月在出差。" />
                </div>
                <div className="field full">
                  <label htmlFor="futureLine">给未来的你和我一句话</label>
                  <textarea id="futureLine" name="futureLine" maxLength={80} placeholder="希望五年后的自己仍然保有好奇心。" />
                </div>
              </div>
              <div className="form-actions">
                <button className="ghost-button primary" type="button">开启新的人生</button>
              </div>
            </form>

            <div className="version-grid">
              {lifeVersions.slice(0, 4).map((version) => (
                <article className="version-card" key={version.id}>
                  <p className="card-time">{version.publishedAt}</p>
                  <h3>{version.region}｜{version.job}</h3>
                  <p>{version.thought}</p>
                  <p className="card-meta">{version.futureLine}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {completing ? (
        <div className="completion-overlay" role="dialog" aria-label="完成记录">
          <form className="completion-modal" onSubmit={submitCompletion}>
            <p className="eyebrow">我做到了</p>
            <h2>{completing.wish}</h2>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="completedAt">完成日期</label>
                <input
                  id="completedAt"
                  type="date"
                  value={completedAt}
                  onChange={(event) => setCompletedAt(event.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="rating">评分</label>
                <select
                  id="rating"
                  value={rating}
                  onChange={(event) => setRating(Number(event.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option value={value} key={value}>{value} 星</option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label htmlFor="note">感想</label>
                <textarea
                  id="note"
                  maxLength={200}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="终于完成了。比想象中更震撼。以后还想再去一次。"
                />
              </div>
            </div>
            <div className="form-actions">
              <button className="ghost-button primary" type="submit">结成果实</button>
              <button className="ghost-button" type="button" onClick={() => setCompleting(null)}>取消</button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}

function DreamColumn({
  title,
  tone,
  subtitle,
  emptyText,
  items,
  marker,
  moveLabel,
  onMove,
  onComplete,
}: {
  title: string;
  tone: "near" | "far";
  subtitle: string;
  emptyText: string;
  items: DreamSeed[];
  marker: string;
  moveLabel: string;
  onMove: (id: string) => void;
  onComplete: (seed: DreamSeed) => void;
}) {
  return (
    <div className={`dream-column dream-column-${tone}`}>
      <div className="tabs" aria-label={`${title}梦想`}>
        <button className="tab active" type="button">{title}</button>
        <span className="bucket-subtitle">{subtitle}</span>
      </div>
      {items.length === 0 ? <p className="empty-state">{emptyText}</p> : null}
      {items.map((item) => (
        <article className="pocket-card dream-card" key={item.id}>
          <p className="card-time">{marker}</p>
          <h2>{item.wish}</h2>
          <p>{item.source}</p>
          <p className="card-meta">{item.code}</p>
          <div className="form-actions">
            <button className="ghost-button" type="button" onClick={() => onMove(item.id)}>
              {moveLabel}
            </button>
            <button className="ghost-button primary" type="button" onClick={() => onComplete(item)}>
              我做到了
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
