import { mutation } from "./_generated/server";

// ── Mockup HTML templates ──────────────────────────────────────

const HEADER_MOCKUP = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',system-ui,sans-serif;background:#f9fafb}
.header{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.95);backdrop-filter:blur(12px);border-bottom:1px solid #e5e7eb;padding:0 24px;height:56px;display:flex;align-items:center;gap:16px}
.logo-group{display:flex;align-items:center;gap:10px}
.logo-box{width:32px;height:32px;background:#000;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px}
.title{font-size:15px;font-weight:700;color:#111}
.subtitle{font-size:10px;color:#9ca3af;letter-spacing:.05em}
.spacer{flex:1}
.progress-area{display:flex;align-items:center;gap:8px;padding:4px 12px;background:#f3f4f6;border-radius:8px}
.progress-bar{width:120px;height:4px;background:#e5e7eb;border-radius:4px;overflow:hidden}
.progress-fill{width:65%;height:100%;background:#000;border-radius:4px}
.progress-label{font-size:10px;color:#6b7280;font-family:monospace}
.icon-group{display:flex;align-items:center;gap:4px}
.icon-btn{width:36px;height:36px;border-radius:8px;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#6b7280;transition:all .15s;position:relative}
.icon-btn:hover{background:#f3f4f6;color:#111}
.icon-btn svg{width:18px;height:18px}
.badge{position:absolute;top:6px;right:6px;width:8px;height:8px;background:#ef4444;border-radius:50%;border:2px solid #fff}
.avatar{width:32px;height:32px;border-radius:50%;background:#e0e7ff;color:#4338ca;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;cursor:pointer;border:2px solid transparent;transition:border .15s}
.avatar:hover{border-color:#c7d2fe}
.page{padding:32px 24px;max-width:900px;margin:0 auto}
.ann{margin-top:24px;padding:16px;background:#fff;border:1px solid #e5e7eb;border-radius:12px}
.ann h3{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:#9ca3af;font-weight:600;margin-bottom:8px}
.ann p{font-size:12px;color:#6b7280;line-height:1.6}
</style></head><body>
<div class="header">
  <div class="logo-group">
    <div class="logo-box">G</div>
    <div><div class="title">Genesis</div><div class="subtitle">AI Product Studio</div></div>
  </div>
  <div class="spacer"></div>
  <div class="progress-area">
    <div class="progress-bar"><div class="progress-fill"></div></div>
    <span class="progress-label">13/20 agents</span>
  </div>
  <div class="icon-group">
    <button class="icon-btn" aria-label="Notifications">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
      <span class="badge"></span>
    </button>
    <button class="icon-btn" aria-label="Preferences">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
    </button>
    <div class="avatar">SK</div>
  </div>
</div>
<div class="page">
  <div class="ann">
    <h3>MS-007 · AppHeader Mockup</h3>
    <p>Slim 56px header: <strong>Logo + Title</strong> left, <strong>progress bar</strong> center (visible during pipeline), <strong>🔔 bell · ⚙️ gear · 👤 avatar</strong> right. Sticky, white with backdrop-blur.</p>
  </div>
</div>
</body></html>`;

const NOTIFICATION_BELL_MOCKUP = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',system-ui,sans-serif;background:#f9fafb;padding:40px}
.demo{position:relative;display:inline-block;margin-left:60px}
.bell-btn{width:40px;height:40px;border-radius:10px;border:1px solid #e5e7eb;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#374151;position:relative;transition:all .15s}
.bell-btn:hover{background:#f3f4f6}
.bell-btn svg{width:20px;height:20px}
.badge{position:absolute;top:6px;right:6px;min-width:16px;height:16px;background:#ef4444;border-radius:8px;border:2px solid #fff;font-size:9px;font-weight:700;color:#fff;display:flex;align-items:center;justify-content:center;padding:0 4px}
.dropdown{position:absolute;top:48px;right:0;width:360px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.12);overflow:hidden}
.dd-header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #f3f4f6}
.dd-title{font-size:13px;font-weight:700;color:#111}
.dd-action{font-size:11px;color:#6366f1;cursor:pointer;font-weight:600;background:none;border:none}
.notif{display:flex;gap:10px;padding:12px 16px;border-bottom:1px solid #f9fafb;cursor:pointer;transition:background .1s}
.notif:hover{background:#f9fafb}
.notif.unread{background:#f0fdf4}
.ni{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:14px}
.ni.green{background:#dcfce7;color:#16a34a}
.ni.red{background:#fee2e2;color:#dc2626}
.ni.blue{background:#dbeafe;color:#2563eb}
.ni.purple{background:#ede9fe;color:#7c3aed}
.nb{flex:1;min-width:0}
.nt{font-size:12px;font-weight:600;color:#111;margin-bottom:2px}
.nm{font-size:11px;color:#6b7280;line-height:1.4}
.ntime{font-size:10px;color:#9ca3af;margin-top:3px}
.ud{width:6px;height:6px;background:#3b82f6;border-radius:50%;flex-shrink:0;margin-top:5px}
.dd-footer{padding:10px 16px;text-align:center;border-top:1px solid #f3f4f6}
.dd-footer a{font-size:11px;color:#6366f1;text-decoration:none;font-weight:600}
.ann{margin-top:32px;padding:16px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;max-width:400px}
.ann h3{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:#9ca3af;font-weight:600;margin-bottom:8px}
.ann p{font-size:12px;color:#6b7280;line-height:1.6}
</style></head><body>
<div class="demo">
  <button class="bell-btn">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
    <span class="badge">3</span>
  </button>
  <div class="dropdown">
    <div class="dd-header"><span class="dd-title">Notifications</span><button class="dd-action">Mark all read</button></div>
    <div class="notif unread"><div class="ni green">✓</div><div class="nb"><div class="nt">Pipeline Complete</div><div class="nm">"HealthTrack Pro" — all 20 agents finished</div><div class="ntime">2 min ago</div></div><div class="ud"></div></div>
    <div class="notif unread"><div class="ni red">!</div><div class="nb"><div class="nt">Agent Error</div><div class="nm">Database Design agent failed on "FinanceApp" — retrying</div><div class="ntime">8 min ago</div></div><div class="ud"></div></div>
    <div class="notif unread"><div class="ni blue">🔗</div><div class="nb"><div class="nt">Artifact Shared</div><div class="nm">rohith@aicoe.io shared "PRD v2" with you</div><div class="ntime">25 min ago</div></div><div class="ud"></div></div>
    <div class="notif"><div class="ni purple">📢</div><div class="nb"><div class="nt">System Update</div><div class="nm">Genesis v3.2 deployed — improved mockup rendering</div><div class="ntime">2 hours ago</div></div></div>
    <div class="dd-footer"><a href="#">View all notifications →</a></div>
  </div>
</div>
<div class="ann"><h3>MS-008 · NotificationBell Mockup</h3><p>Bell icon with red badge count. Dropdown: type icons (green=complete, red=error, blue=shared, purple=system). Unread items have green tint + blue dot. "Mark all read" clears badge.</p></div>
</body></html>`;

const USER_MENU_MOCKUP = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',system-ui,sans-serif;background:#f9fafb;padding:40px}
.demo{position:relative;display:inline-block;margin-left:80px}
.avatar{width:36px;height:36px;border-radius:50%;background:#e0e7ff;color:#4338ca;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;cursor:pointer;border:2px solid transparent;transition:all .15s}
.avatar:hover{border-color:#c7d2fe}
.dropdown{position:absolute;top:44px;right:0;width:260px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.12);overflow:hidden}
.user-info{padding:16px;border-bottom:1px solid #f3f4f6;display:flex;gap:12px;align-items:center}
.ualg{width:40px;height:40px;border-radius:50%;background:#e0e7ff;color:#4338ca;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex-shrink:0}
.un{font-size:13px;font-weight:700;color:#111}
.ue{font-size:11px;color:#9ca3af;margin-top:1px}
.ur{display:inline-block;margin-top:4px;padding:1px 6px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:4px;font-size:9px;font-weight:700;color:#16a34a;text-transform:uppercase;letter-spacing:.05em}
.ms{padding:6px 0}
.mi{display:flex;align-items:center;gap:10px;padding:8px 16px;font-size:12px;color:#374151;cursor:pointer;transition:all .1s;text-decoration:none}
.mi:hover{background:#f3f4f6;color:#111}
.mi svg{width:16px;height:16px;color:#9ca3af}
.mdiv{height:1px;background:#f3f4f6;margin:2px 0}
.mi.danger{color:#dc2626}
.mi.danger svg{color:#dc2626}
.mi.danger:hover{background:#fef2f2}
.ab{margin-left:auto;padding:1px 6px;background:#ede9fe;border:1px solid #ddd6fe;border-radius:4px;font-size:9px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:.05em}
.ann{margin-top:32px;padding:16px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;max-width:320px}
.ann h3{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:#9ca3af;font-weight:600;margin-bottom:8px}
.ann p{font-size:12px;color:#6b7280;line-height:1.6}
</style></head><body>
<div class="demo">
  <div class="avatar">SK</div>
  <div class="dropdown">
    <div class="user-info"><div class="ualg">SK</div><div><div class="un">Srinivas Karri</div><div class="ue">hi@aicoe.io</div><span class="ur">Admin</span></div></div>
    <div class="ms">
      <a class="mi" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>Dashboard</a>
      <a class="mi" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>My Workflows</a>
      <a class="mi" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>Roadmap<span class="ab">Admin</span></a>
      <a class="mi" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>Backlog<span class="ab">Admin</span></a>
    </div>
    <div class="mdiv"></div>
    <div class="ms"><a class="mi danger" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>Sign out</a></div>
  </div>
</div>
<div class="ann"><h3>MS-009 · UserMenu Mockup</h3><p>Avatar initials in indigo circle. Dropdown: user card (name, email, admin badge), nav links (Dashboard, Workflows, Roadmap, Backlog), admin items tagged, red Sign Out at bottom.</p></div>
</body></html>`;

const PREFERENCES_MOCKUP = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',system-ui,sans-serif;background:#f9fafb;display:flex;align-items:flex-start;justify-content:center;padding:40px}
.modal{position:relative;width:520px;background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.18);overflow:hidden}
.mh{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid #f3f4f6}
.mt{font-size:16px;font-weight:700;color:#111;display:flex;align-items:center;gap:8px}
.mt svg{width:18px;height:18px;color:#6b7280}
.cb{width:32px;height:32px;border-radius:8px;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#9ca3af}
.cb:hover{background:#f3f4f6;color:#111}
.cb svg{width:18px;height:18px}
.mb{padding:24px;max-height:480px;overflow-y:auto}
.sec{margin-bottom:24px}
.sec:last-child{margin-bottom:0}
.st{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:#9ca3af;font-weight:700;margin-bottom:12px}
.field{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #f9fafb}
.field:last-child{border-bottom:none}
.fl{flex:1}
.flb{font-size:13px;font-weight:600;color:#111}
.fld{font-size:11px;color:#9ca3af;margin-top:2px}
select{padding:6px 28px 6px 10px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;font-size:12px;color:#374151;cursor:pointer;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 8px center}
.tog{width:44px;height:24px;border-radius:12px;background:#e5e7eb;cursor:pointer;position:relative;transition:background .2s;border:none}
.tog.on{background:#000}
.tog::after{content:'';position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.15)}
.tog.on::after{transform:translateX(20px)}
.tg{display:flex;gap:8px}
.to{flex:1;padding:10px;border:2px solid #e5e7eb;border-radius:10px;cursor:pointer;text-align:center;transition:all .15s}
.to:hover{border-color:#d1d5db}
.to.active{border-color:#000;background:#f9fafb}
.ti{font-size:20px;margin-bottom:4px}
.tl{font-size:10px;font-weight:600;color:#6b7280}
.to.active .tl{color:#111}
.mf{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:16px 24px;border-top:1px solid #f3f4f6;background:#fafafa}
.btn{padding:8px 20px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid #e5e7eb;transition:all .15s}
.btn-g{background:#fff;color:#374151}
.btn-g:hover{background:#f3f4f6}
.btn-p{background:#000;color:#fff;border-color:#000}
.btn-p:hover{background:#1a1a1a}
</style></head><body>
<div class="modal">
  <div class="mh"><div class="mt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>Preferences</div><button class="cb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
  <div class="mb">
    <div class="sec"><div class="st">Appearance</div><div class="tg"><div class="to"><div class="ti">☀️</div><div class="tl">Light</div></div><div class="to active"><div class="ti">🖥️</div><div class="tl">System</div></div><div class="to"><div class="ti">🌙</div><div class="tl">Dark</div></div></div></div>
    <div class="sec"><div class="st">Voice & Language</div>
      <div class="field"><div class="fl"><div class="flb">Language</div><div class="fld">Primary language for voice interactions</div></div><select><option>🇺🇸 English (US)</option><option>🇬🇧 English (UK)</option><option>🇮🇳 English (India)</option></select></div>
      <div class="field"><div class="fl"><div class="flb">Voice Model</div><div class="fld">AI voice for conversations</div></div><select><option>Liberty (US)</option><option>Windsor (UK)</option><option>Priya (IN)</option></select></div>
    </div>
    <div class="sec"><div class="st">Notifications</div>
      <div class="field"><div class="fl"><div class="flb">Pipeline Completion</div><div class="fld">Notify when all agents finish</div></div><button class="tog on"></button></div>
      <div class="field"><div class="fl"><div class="flb">Agent Errors</div><div class="fld">Alert on agent failures</div></div><button class="tog on"></button></div>
      <div class="field"><div class="fl"><div class="flb">Shared Artifacts</div><div class="fld">When someone shares an artifact with you</div></div><button class="tog on"></button></div>
      <div class="field"><div class="fl"><div class="flb">Email Digest</div><div class="fld">Daily summary via email</div></div><button class="tog"></button></div>
    </div>
    <div class="sec"><div class="st">Default Workflow</div>
      <div class="field"><div class="fl"><div class="flb">Default Input Mode</div><div class="fld">How you prefer to start new workflows</div></div><select><option>🎤 Voice</option><option>📝 Text</option><option>📄 Document</option></select></div>
    </div>
  </div>
  <div class="mf"><button class="btn btn-g">Cancel</button><button class="btn btn-p">Save Preferences</button></div>
</div>
</body></html>`;

const WORKFLOW_LAUNCHER_MOCKUP = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',system-ui,sans-serif;background:#f9fafb;display:flex;align-items:flex-start;justify-content:center;padding:60px 20px}
.launcher{max-width:800px;width:100%;text-align:center}
.greeting{font-size:28px;font-weight:800;color:#111;margin-bottom:6px}
.subtext{font-size:14px;color:#9ca3af;margin-bottom:40px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:32px}
.card{background:#fff;border:2px solid #e5e7eb;border-radius:16px;padding:32px 20px;cursor:pointer;transition:all .2s;text-align:center;position:relative}
.card:hover{border-color:#000;box-shadow:0 8px 32px rgba(0,0,0,.08);transform:translateY(-2px)}
.ci{width:56px;height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:24px}
.ci.voice{background:#ede9fe}
.ci.text{background:#dbeafe}
.ci.doc{background:#fef3c7}
.ct{font-size:15px;font-weight:700;color:#111;margin-bottom:6px}
.cd{font-size:12px;color:#9ca3af;line-height:1.5}
.tag{position:absolute;top:12px;right:12px;padding:2px 8px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;font-size:9px;font-weight:700;color:#16a34a;text-transform:uppercase;letter-spacing:.05em}
.or{display:flex;align-items:center;gap:12px;margin-bottom:32px}
.or-line{flex:1;height:1px;background:#e5e7eb}
.or-text{font-size:11px;color:#d1d5db;font-weight:600;text-transform:uppercase;letter-spacing:.1em}
.qi{display:flex;gap:8px;max-width:560px;margin:0 auto}
.qi input{flex:1;padding:12px 16px;border:2px solid #e5e7eb;border-radius:12px;font-size:13px;color:#111}
.qi input:focus{outline:none;border-color:#000}
.qi input::placeholder{color:#d1d5db}
.qi button{padding:12px 24px;background:#000;color:#fff;border:none;border-radius:12px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
.qi button:hover{background:#1a1a1a}
</style></head><body>
<div class="launcher">
  <div class="greeting">What will you build today?</div>
  <div class="subtext">Choose how you'd like to describe your product idea</div>
  <div class="cards">
    <div class="card"><span class="tag">Popular</span><div class="ci voice">🎤</div><div class="ct">Voice</div><div class="cd">Talk naturally about your idea. Our AI will listen and build.</div></div>
    <div class="card"><div class="ci text">📝</div><div class="ct">Text</div><div class="cd">Type a description. Great for detailed or technical specs.</div></div>
    <div class="card"><div class="ci doc">📄</div><div class="ct">Document</div><div class="cd">Upload a PDF, Word doc, or image with your requirements.</div></div>
  </div>
  <div class="or"><div class="or-line"></div><span class="or-text">or quick start</span><div class="or-line"></div></div>
  <div class="qi"><input type="text" placeholder="Describe your product in one sentence..." /><button>Generate →</button></div>
</div>
</body></html>`;

const RECENT_WORKFLOWS_MOCKUP = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',system-ui,sans-serif;background:#f9fafb;display:flex;justify-content:center;padding:40px 20px}
.container{max-width:720px;width:100%}
.sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.stitle{font-size:14px;font-weight:700;color:#111;display:flex;align-items:center;gap:8px}
.stitle svg{width:16px;height:16px;color:#9ca3af}
.va{font-size:11px;color:#6366f1;font-weight:600;cursor:pointer;text-decoration:none}
.wl{display:flex;flex-direction:column;gap:8px}
.wc{display:flex;align-items:center;gap:14px;padding:14px 16px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;cursor:pointer;transition:all .15s}
.wc:hover{border-color:#d1d5db;box-shadow:0 2px 12px rgba(0,0,0,.04)}
.wi{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
.wi.ok{background:#dcfce7}
.wi.run{background:#dbeafe}
.wi.err{background:#fee2e2}
.wb{flex:1;min-width:0}
.wn{font-size:13px;font-weight:600;color:#111;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wm{display:flex;align-items:center;gap:8px;font-size:11px;color:#9ca3af}
.sp{padding:2px 8px;border-radius:6px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;flex-shrink:0}
.sp.ok{background:#dcfce7;color:#16a34a}
.sp.run{background:#dbeafe;color:#2563eb}
.sp.err{background:#fee2e2;color:#dc2626}
.wa{padding:6px 14px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;font-size:11px;font-weight:600;color:#374151;cursor:pointer;flex-shrink:0}
.wa:hover{background:#f3f4f6}
.wa.primary{background:#000;color:#fff;border-color:#000}
</style></head><body>
<div class="container">
  <div class="sh"><div class="stitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>Recent Workflows</div><a class="va" href="#">View all →</a></div>
  <div class="wl">
    <div class="wc"><div class="wi ok">🚀</div><div class="wb"><div class="wn">HealthTrack Pro — Patient Monitoring System</div><div class="wm"><span>Mar 2, 2026</span><span>·</span><span>20 artifacts</span><span>·</span><span>5.2 min</span></div></div><span class="sp ok">Completed</span><button class="wa">View</button></div>
    <div class="wc"><div class="wi run">⚡</div><div class="wb"><div class="wn">FinanceApp — Personal Budget Tracker</div><div class="wm"><span>Mar 3, 2026</span><span>·</span><span>14/20 agents</span></div></div><span class="sp run">Running</span><button class="wa primary">Resume</button></div>
    <div class="wc"><div class="wi err">⚠️</div><div class="wb"><div class="wn">EduPlatform — Online Learning Marketplace</div><div class="wm"><span>Mar 1, 2026</span><span>·</span><span>Error at agent 16</span></div></div><span class="sp err">Failed</span><button class="wa">Retry</button></div>
    <div class="wc"><div class="wi ok">✅</div><div class="wb"><div class="wn">CRM Dashboard — Sales Pipeline Manager</div><div class="wm"><span>Feb 28, 2026</span><span>·</span><span>20 artifacts</span><span>·</span><span>4.8 min</span></div></div><span class="sp ok">Completed</span><button class="wa">View</button></div>
  </div>
</div>
</body></html>`;

// ── Seed Mutation ──────────────────────────────────────────────

export const seedMenuMockups = mutation({
  handler: async (ctx) => {
    const batchId = "3-3-menu-system";
    const now = Date.now();

    const mockups = [
      {
        reqId: "MS-007", mockupId: "MS-007-M1",
        title: "AppHeader — Slim Top Bar",
        description: "Redesigned header with logo, spacer, notification bell, preferences gear, and user avatar menu aligned right.",
        type: "html" as const, sortOrder: 1, content: HEADER_MOCKUP,
      },
      {
        reqId: "MS-008", mockupId: "MS-008-M1",
        title: "NotificationBell — Badge & Dropdown",
        description: "Bell icon with unread count badge. Clicking opens dropdown with recent notifications grouped by type.",
        type: "html" as const, sortOrder: 1, content: NOTIFICATION_BELL_MOCKUP,
      },
      {
        reqId: "MS-009", mockupId: "MS-009-M1",
        title: "UserMenu — Avatar Dropdown",
        description: "User avatar with initials. Dropdown shows user info, navigation links, and sign out.",
        type: "html" as const, sortOrder: 1, content: USER_MENU_MOCKUP,
      },
      {
        reqId: "MS-010", mockupId: "MS-010-M1",
        title: "PreferencesModal — User Settings Panel",
        description: "Modal for user preferences: theme, language, voice, notifications toggles, default workflow settings.",
        type: "html" as const, sortOrder: 1, content: PREFERENCES_MOCKUP,
      },
      {
        reqId: "MS-011", mockupId: "MS-011-M1",
        title: "WorkflowLauncher — 3 Input Cards",
        description: "Home page with three input cards (Voice, Text, Document) and a quick-start text bar.",
        type: "html" as const, sortOrder: 1, content: WORKFLOW_LAUNCHER_MOCKUP,
      },
      {
        reqId: "MS-012", mockupId: "MS-012-M1",
        title: "RecentWorkflows — Past Sessions List",
        description: "List of recent workflows with product name, status, date, artifact count, and resume/view actions.",
        type: "html" as const, sortOrder: 1, content: RECENT_WORKFLOWS_MOCKUP,
      },
    ];

    let created = 0;
    let updated = 0;

    for (const m of mockups) {
      const existing = await ctx.db
        .query("requirementMockups")
        .withIndex("by_req_and_mockup", (q: any) =>
          q.eq("reqId", m.reqId).eq("mockupId", m.mockupId)
        )
        .first();

      if (existing) {
        await ctx.db.patch(existing._id, {
          title: m.title,
          description: m.description,
          type: m.type,
          content: m.content,
          sortOrder: m.sortOrder,
          updatedAt: now,
        });
        updated++;
      } else {
        await ctx.db.insert("requirementMockups", {
          batchId,
          reqId: m.reqId,
          mockupId: m.mockupId,
          title: m.title,
          description: m.description,
          type: m.type,
          content: m.content,
          sortOrder: m.sortOrder,
          status: "draft",
          createdAt: now,
          updatedAt: now,
        });
        created++;
      }
    }

    return {
      success: true,
      message: `Seeded ${created} new mockups, updated ${updated} existing`,
      created,
      updated,
      total: mockups.length,
    };
  },
});
