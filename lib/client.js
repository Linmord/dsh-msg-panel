window.__ModuleLoader__.load({
  id: "dsh-msg-panel",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require("react");
    const h = React.createElement;
    const { useState, useEffect, useCallback, useMemo } = React;
    const ROUTE = "/msg-panel-api";
    const KEY = "dsh-msg-panel";

    const GROUPS = [
      { name: "消息", ids: ["x", "xtl", "gh", "ghtrend"] },
      { name: "视频", ids: ["yt", "ytrec", "ytn"] },
      { name: "B站", ids: ["bili", "bilimsg"] },
      { name: "生活", ids: ["plan", "note", "diet", "med", "recipe", "health"] },
    ];
    const LABEL = {
      x: "X 通知", xtl: "X 时间线", gh: "GitHub 通知", ghtrend: "GitHub 热点",
      yt: "YouTube 订阅", ytrec: "YouTube 推荐", ytn: "YouTube 通知",
      bili: "B站推荐", bilimsg: "B站消息",
      plan: "用餐计划", note: "约定", diet: "今日摄入", med: "用药", recipe: "菜谱", health: "健康",
    };
    const ICONS = {
      x: "M4 4h16M4 12h16M4 20h10", xtl: "M4 6h16M4 12h16M4 18h16",
      gh: "M9 19c-4 1.5-4-2.5-6-3m12 5v-3.9a3 3 0 0 0-.8-2.3c2.8-.3 5.8-1.4 5.8-6A5 5 0 0 0 18.6 4a5 5 0 0 0-.1-3.6S17-.6 15 1a13 13 0 0 0-6 0C7-.6 5.5.4 5.5.4A5 5 0 0 0 5.4 4 5 5 0 0 0 4 8.8c0 4.6 3 5.7 5.8 6a3 3 0 0 0-.8 2.3V21",
      ghtrend: "M3 17l6-6 4 4 8-8m-6 0h6v6",
      yt: "m10 8 7 4-7 4z", ytrec: "m9 7 8 5-8 5z", ytn: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
      bili: "M4 6h16l-2 8a4 4 0 0 1-4 3h-4a4 4 0 0 1-4-3zM9 6V4h6v2M9 12l2 2 4-4", bilimsg: "M4 5h16v11H9l-5 4z M8 9h8M8 12h5",
      plan: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h4", note: "M5 3h14v18H5zM8 8h8M8 12h8M8 16h5",
      diet: "M4 3v7a4 4 0 0 0 8 0V3M8 3v18M17 3c-2 3-2 7 0 9V3m0 0v18",
      med: "M6 3h12v18H6zM12 7v10M7 12h10", recipe: "M4 4h16v16H4zM8 9h8M8 13h8M8 17h5",
      health: "M3 12h4l2-6 3 12 3-8 2 4h4",
    };
    const ACCENT = { bili:"#fb7299", bilimsg:"#fb7299", x:"#1d9bf0", xtl:"#1d9bf0", gh:"#8b949e", ghtrend:"#e3b341",
      yt:"#ff4d4f", ytrec:"#ff4d4f", ytn:"#ff4d4f", plan:"#3fb950", note:"#a371f7",
      diet:"#db61a2", med:"#f0883e", recipe:"#d29922", health:"#39c5cf" };

    function Icon({ name, size = 15 }) {
      return h("svg", { width:size, height:size, viewBox:"0 0 24 24", fill:"none", stroke:"currentColor",
        strokeWidth:1.8, strokeLinecap:"round", strokeLinejoin:"round", "aria-hidden":"true" },
        h("path", { d: ICONS[name] || ICONS.note }));
    }

    const STYLE = [
      ".dshmp{height:100%;overflow:auto;padding:14px 16px 20px;color:var(--dsh-text,#e8eaed);background:var(--dsh-alias-bg-base,var(--dsh-bg,#0f1216));font:13.5px/1.6 -apple-system,'Segoe UI',sans-serif}",
      ".dshmp *{box-sizing:border-box}",
      ".mp-top{position:sticky;top:0;z-index:7;display:flex;align-items:center;gap:10px;padding:2px 0 10px;background:var(--dsh-alias-bg-base,var(--dsh-bg,#0f1216))}",
      ".mp-top h2{font-size:15px;font-weight:650;margin:0;letter-spacing:.2px}",
      ".mp-top .sub{color:var(--dsh-muted,#9aa0a6);font-size:11.5px;flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".mp-btn{background:var(--dsh-card,#1b2028);border:1px solid var(--dsh-line,#2a3038);color:inherit;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:12.5px;transition:border-color .15s,background .15s}",
      ".mp-btn:hover{border-color:var(--dsh-accent,#7aa2f7);background:var(--dsh-hover,#222835)}",
      ".mp-top .spacer{margin-left:auto}",
      ".mp-prog{height:2px;border-radius:2px;background:var(--dsh-line,#2a3038);overflow:hidden;margin:0 0 10px;position:sticky;top:36px;z-index:6}",
      ".mp-prog i{display:block;height:100%;width:30%;background:linear-gradient(90deg,transparent,#7aa2f7,transparent);animation:mp-slide 1.1s linear infinite}",
      "@keyframes mp-slide{from{transform:translateX(-110%)}to{transform:translateX(390%)}}",
      ".mp-group{margin-bottom:14px}",
      ".mp-group>h4{font-size:10.5px;letter-spacing:1.6px;text-transform:uppercase;color:var(--dsh-faint,#71767b);margin:0 0 7px 1px;font-weight:600}",
      ".mp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(285px,1fr));grid-auto-rows:min-content;align-items:start;align-content:start;gap:9px}",
      ".mp-card{background:var(--dsh-card,#171b21);border:1px solid var(--dsh-line,#2a3038);border-left:3px solid transparent;border-radius:9px;box-shadow:0 1px 2px rgba(0,0,0,.14);display:flex;flex-direction:column;justify-content:flex-start;align-self:start;height:auto;min-height:0}",
      ".mp-head{display:flex;align-items:center;gap:7px;padding:7px 9px;cursor:pointer;user-select:none;transition:background .15s}",
      ".mp-head:hover{background:var(--dsh-hover,#1e242d)}",
      ".mp-head .ic{width:21px;height:21px;border-radius:5px;display:grid;place-items:center;flex:none}",
      ".mp-head .nm{font-weight:600;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".mp-head .cnt{font-size:10px;color:var(--dsh-faint,#8b949e);background:var(--dsh-line,#2a3038);border-radius:8px;padding:0 6px;line-height:15px;flex:none}",
      ".mp-head .ar{margin-left:auto;color:var(--dsh-faint,#71767b);font-size:10px;transition:transform .18s;flex:none}",
      ".mp-card.open .mp-head .ar{transform:rotate(180deg)}",
      ".mp-head button{background:none;border:1px solid var(--dsh-line,#2a3038);color:var(--dsh-muted,#9aa0a6);border-radius:5px;width:21px;height:21px;display:grid;place-items:center;cursor:pointer;font-size:11px;padding:0;flex:none;line-height:1}",
      ".mp-head button:hover{color:var(--dsh-accent,#7aa2f7);border-color:var(--dsh-accent,#7aa2f7)}",
      ".mp-head .login{background:#d0243c;color:#fff;border:0;width:auto;padding:0 6px;font-weight:600;font-size:10.5px}",
      ".mp-body{padding:0 10px 8px;min-height:0}",
      ".mp-row{padding:6px 2px;border-top:1px solid var(--dsh-line,#232830)}",
      ".mp-row:first-child{border-top:0}",
      ".mp-row a{color:inherit;text-decoration:none;display:block;line-height:1.45;font-size:12.5px}",
      ".mp-row a:hover{color:var(--dsh-accent,#7aa2f7)}",
      ".mp-row .fresh{color:#3fb950;margin-right:4px}",
      ".mp-row .meta{color:var(--dsh-faint,#8b949e);font-size:10.5px;margin-top:2px;white-space:pre-wrap;word-break:break-word;line-height:1.4;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}",
      ".mp-empty{color:var(--dsh-faint,#71767b);font-size:11.5px;padding:8px 2px}",
      ".mp-err{margin:5px 10px;padding:7px 9px;border:1px solid #d0243c;border-radius:6px;color:#ff9b9b;font-size:11px}",
      "@media(prefers-color-scheme:light){.dshmp{--dsh-bg:#f7f8fa;--dsh-alias-bg-base:#f7f8fa;--dsh-text:#1f2329;--dsh-muted:#6b7280;--dsh-faint:#9ca3af;--dsh-line:#e2e5ea;--dsh-card:#fff;--dsh-hover:#f0f2f5;--dsh-accent:#2f6fed}.mp-btn{background:#fff;border-color:#d4dae3;color:#2b3138;box-shadow:0 1px 2px rgba(20,30,50,.06)}.mp-btn:hover{background:#eef4ff;border-color:var(--dsh-accent,#2f6fed);color:var(--dsh-accent,#2f6fed)}.mp-head button{background:#eef1f5;border-color:#d4dae3;color:#3a4149}.mp-head button:hover{background:#e2e8f2;border-color:var(--dsh-accent,#2f6fed);color:var(--dsh-accent,#2f6fed)}.mp-head .ar{color:#59616c}.mp-head .cnt{background:#eef1f5;color:#59616c}}",
    ].join("\n");

    function readCollapsed() {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY + "/collapsed") || "[]");
        const set = new Set(raw);
        for (const id of ["yt","xtl","ytrec"]) if (!raw.includes(id)) set.add(id);
        return set;
      } catch { return new Set(["yt","xtl","ytrec"]); }
    }

    function Section({ sec, collapsed, onToggle, onRefresh, onRelogin, busy }) {
      const id = sec.id || "";
      const open = !collapsed.has(id);
      const isLogin = !!(sec.needAuth || (sec.error && /登录|LOGGED_IN|人机/.test(sec.error)));
      const site = /^(x|xtl)$/.test(id) ? "x" : "yt";
      const color = ACCENT[id] || "#7aa2f7";
      return h("div", { className: "mp-card" + (open ? " open" : ""), style: { borderLeftColor: color } },
        h("div", { className: "mp-head", title: open ? "点击收起" : "点击展开", onClick: () => onToggle(id) },
          h("span", { className: "ic", style: { background: color + "22", color } }, h(Icon, { name: id, size: 15 })),
          h("span", { className: "nm" }, sec.name || LABEL[id] || id),
          sec.stale ? h("span", { className: "cnt", title: "拉取失败，显示上次的" }, "旧") : null,
          h("span", { className: "cnt" }, (sec.items || []).length || 0),
          isLogin ? h("button", { className: "login", title: "拉起登录窗口",
            onClick: (e) => { e.stopPropagation(); onRelogin(site); } }, "去登录") : null,
          h("button", { className: "rf", title: "刷新这一栏",
            onClick: (e) => { e.stopPropagation(); onRefresh(id); } }, busy ? "…" : "↻"),
          h("span", { className: "ar" }, "▾")
        ),
        open ? h("div", { className: "mp-body" },
          sec.error ? h("div", { className: "mp-err" }, String(sec.error)) : null,
          !(sec.items || []).length
            ? h("div", { className: "mp-empty" }, sec.error ? "" : "（空）")
            : (sec.items || []).map((it, i) => h("div", { className: "mp-row", key: i },
                it.fresh ? h("span", { className: "fresh" }, "● ") : null,
                it.url
                  ? h("a", { href: it.url, target: "_blank", rel: "noopener noreferrer", title: it.title }, String(it.title || ""))
                  : h("span", null, String(it.title || "")),
                it.meta ? h("div", { className: "meta" }, it.meta) : null
              ))
        ) : null
      );
    }

    function MsgPanel() {
      const [data, setData] = useState({ sections: [], running: null, queued: [], error: null, updatedAt: "", line: "", reloginLog: "", reloginAt: "" });
      const [collapsed, setCollapsed] = useState(readCollapsed);
      const [busy, setBusy] = useState({});
      const [tick, setTick] = useState(0);
      const load = useCallback(async () => {
        try { const r = await fetch(ROUTE + "/data", { cache: "no-store" }); if (r.ok) setData(await r.json()); } catch (e) {}
      }, []);
      useEffect(() => { load(); const t = setInterval(load, 2500); return () => clearInterval(t); }, [load]);
      useEffect(() => { if (!data.running) return; const t = setInterval(() => setTick((x) => x + 1), 500); return () => clearInterval(t); }, [data.running]);
      const refresh = useCallback(async (src) => {
        const id = src || "all";
        setBusy((b) => ({ ...b, [id]: true }));
        try { await fetch(ROUTE + "/refresh?src=" + encodeURIComponent(id), { method: "POST" }); } catch (e) {}
        setTimeout(load, 350);
        setTimeout(() => setBusy((b) => { const n = { ...b }; delete n[id]; return n; }), 8000);
      }, [load]);
      const relogin = useCallback(async (site) => {
        try { await fetch(ROUTE + "/relogin?site=" + encodeURIComponent(site), { method: "POST" }); } catch (e) {}
        setTimeout(load, 1200);
      }, [load]);
      const toggle = useCallback((id) => setCollapsed((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id); else next.add(id);
        try { localStorage.setItem(KEY + "/collapsed", JSON.stringify([...next])); } catch (e) {}
        return next;
      }), []);
      const byId = useMemo(() => new Map((data.sections || []).map((s) => [s.id || "", s])), [data.sections]);
      const allCollapsed = (data.sections || []).length > 0 && (data.sections || []).every((s) => collapsed.has(s.id || ""));
      const elapsed = data.running ? Math.max(0, Math.round((data.running.elapsedMs || 0) / 1000)) : 0;
      const loginLog = data.reloginAt && Date.now() - new Date(data.reloginAt).getTime() < 180000 && data.reloginLog ? String(data.reloginLog) : "";
      return h("div", { className: "dshmp" },
        h("style", null, STYLE),
        h("div", { className: "mp-top" },
          h("h2", null, "消息面板"),
          h("span", { className: "sub" }, (data.updatedAt ? "更新 " + new Date(data.updatedAt).toLocaleString("zh-CN") : "加载中…")
            + (data.running ? " · 拉取中 " + data.running.src + " " + elapsed + "s" : "")
            + (data.queued && data.queued.length ? " · 排队 " + data.queued.length : "")
            + (loginLog ? " · 登录窗口：" + loginLog : "")
            + (data.error ? " · " + data.error : "")),
          h("button", { className: "mp-btn spacer", onClick: () => refresh("all") }, "↻ 全部刷新"),
          h("button", { className: "mp-btn", onClick: () => {
            const ns = allCollapsed ? new Set() : new Set((data.sections || []).map((s) => s.id || ""));
            setCollapsed(ns);
            try { localStorage.setItem(KEY + "/collapsed", JSON.stringify([...ns])); } catch (e) {}
          } }, allCollapsed ? "全部展开" : "全部收起")
        ),
        data.running ? h("div", { className: "mp-prog" }, h("i", null)) : null,
        ...GROUPS.map((g) => {
          const secs = g.ids.map((id) => byId.get(id)).filter(Boolean);
          if (!secs.length) return null;
          return h("section", { className: "mp-group", key: g.name },
            h("h4", null, g.name),
            h("div", { className: "mp-grid" }, secs.map((sec) => h(Section, {
              key: sec.id, sec, collapsed, onToggle: toggle, onRefresh: refresh, onRelogin: relogin, busy: !!busy[sec.id],
            })))
          );
        }),
        null
      );
    }

    function MsgIcon(props) {
      const size = props && props.size ? props.size : 18;
      return h("svg", { width:size, height:size, viewBox:"0 0 24 24", fill:"none", stroke:"currentColor",
        strokeWidth:1.8, strokeLinecap:"round", strokeLinejoin:"round", "aria-hidden":"true" },
        h("path", { d:"M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" }),
        h("path", { d:"M13.73 21a2 2 0 0 1-3.46 0" }),
        h("circle", { cx:"18", cy:"5", r:"3.2", fill:"#e5484d", stroke:"none" }));
    }

    function apply(ctx) {
      // main 先注册：普通箭头函数返回 dispose，不要用 generator（generator 体不会被宿主执行）
      ctx.slots.inject("main", () => ctx.slots.register(
        { name: "main", key: KEY, inject: () => ({ workbench: true }) }, MsgPanel));
      // 会话顶栏的「消息」tab（之前漏注册，导致 tab 消失）
      ctx.slots.inject("conversation.view", () => ctx.slots.register(
        { name: "conversation.view", id: "msg-panel", order: 82, label: () => "消息" }, MsgPanel));
      // 左栏入口：宿主自动接 ctx.layout.selectPanel(KEY)，图标不需要 onClick
      ctx.slots.inject("sidebar.panellist", () => ctx.slots.register(
        { name: "sidebar.panellist", id: KEY, order: 35, label: () => "消息" }, MsgIcon));
    }


    exports.apply = function (ctx) {
      try { apply(ctx); } catch (e) { console.error("[msg-panel] apply failed", e); }
    };
    exports.inject = ["slots"];
    return module.exports;
  },
});
