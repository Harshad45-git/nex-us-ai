import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════
//  NexusAI — Backend Connected (FE_connected.jsx)
//  CSS: 100% UNCHANGED  |  JSX layout: 100% UNCHANGED
//  Only added: API calls, auth state, live data fetching
// ═══════════════════════════════════════════════════════════════

// ── CSS (UNCHANGED) ────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--bg:#070710;--purple:#9d5cff;--blue:#3d9fff;--cyan:#00e5ff;--pink:#ff3daa;--gold:#ffaa3d;--green:#7dff9d;--text:#f0eeff;--muted:#7a7a9a;--glass:rgba(255,255,255,0.04);--border:rgba(255,255,255,0.09)}
html{scroll-behavior:smooth;font-size:16px}
body{background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif;min-height:100vh;overflow-x:hidden}
::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(157,92,255,0.4);border-radius:10px}
button{cursor:pointer;font-family:'DM Sans',sans-serif}input{font-family:'DM Sans',sans-serif}
#neural-canvas{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:0.5}
#cursor-glow{position:fixed;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(157,92,255,0.12) 0%,transparent 70%);pointer-events:none;z-index:1;transform:translate(-50%,-50%);transition:opacity 0.3s}
.glass{background:var(--glass);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid var(--border);border-radius:16px}
.btn-grad{background:linear-gradient(135deg,var(--purple),var(--blue));border:none;color:#fff;border-radius:50px;padding:14px 36px;font-size:15px;font-weight:700;font-family:'Syne',sans-serif;letter-spacing:0.04em;transition:transform 0.2s,box-shadow 0.2s;box-shadow:0 0 28px rgba(157,92,255,0.45)}
.btn-grad:hover{transform:scale(1.05);box-shadow:0 0 44px rgba(157,92,255,0.7)}.btn-grad.sm{padding:8px 20px;font-size:13px}
.btn-outline{background:transparent;border:1px solid rgba(157,92,255,0.6);color:#fff;border-radius:50px;padding:14px 36px;font-size:15px;font-weight:700;font-family:'Syne',sans-serif;letter-spacing:0.04em;transition:transform 0.2s,box-shadow 0.2s}
.btn-outline:hover{transform:scale(1.05);box-shadow:0 0 18px rgba(157,92,255,0.3)}.btn-outline.sm{padding:8px 20px;font-size:13px}
.page{display:none;position:relative;z-index:2;min-height:100vh}.page.active{display:block}
nav#main-nav{position:fixed;top:0;left:0;right:0;z-index:100;height:68px;display:flex;align-items:center;justify-content:space-between;padding:0 40px;transition:background 0.4s,backdrop-filter 0.4s,border-color 0.4s;border-bottom:1px solid transparent}
nav#main-nav.scrolled{background:rgba(7,7,16,0.88);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border-bottom-color:rgba(255,255,255,0.07)}
.nav-logo{display:flex;align-items:center;gap:10px;cursor:pointer;text-decoration:none}.nav-logo-icon{width:34px;height:34px;border-radius:9px;background:linear-gradient(135deg,var(--purple),var(--blue));display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 0 18px rgba(157,92,255,0.6)}.nav-logo-text{font-family:'Syne',sans-serif;font-weight:800;font-size:22px;background:linear-gradient(135deg,var(--purple),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;letter-spacing:-0.02em}
.nav-links{display:flex;gap:28px;align-items:center}.nav-link{color:var(--muted);font-size:14px;font-weight:500;cursor:pointer;transition:color 0.2s;border:none;background:none;padding:0}.nav-link:hover{color:#fff}
.nav-actions{display:flex;gap:12px;align-items:center}
#tab-bar{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:200;display:flex;gap:8px;background:rgba(7,7,16,0.85);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.1);border-radius:50px;padding:8px 12px;box-shadow:0 8px 40px rgba(0,0,0,0.6)}
.tab-btn{background:transparent;border:none;color:var(--muted);border-radius:40px;padding:8px 18px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:7px;transition:all 0.25s}
.tab-btn.active{background:linear-gradient(135deg,var(--purple),var(--blue));color:#fff;box-shadow:0 0 18px rgba(157,92,255,0.4)}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(1.3)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
@keyframes blobFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}
.pulse-dot{animation:pulse 2s infinite}.fade-up{animation:fadeUp 0.6s ease both}
#page-landing{padding-top:0}
.hero{min-height:100vh;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;padding:0 40px}
.hero-blob1{position:absolute;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,rgba(157,92,255,0.18) 0%,transparent 70%);top:5%;left:-10%;filter:blur(60px);pointer-events:none;animation:blobFloat 12s ease-in-out infinite}
.hero-blob2{position:absolute;width:600px;height:600px;border-radius:50%;background:radial-gradient(circle,rgba(61,159,255,0.15) 0%,transparent 70%);bottom:10%;right:-5%;filter:blur(60px);pointer-events:none;animation:blobFloat 16s ease-in-out infinite reverse}
.hero-blob3{position:absolute;width:400px;height:400px;border-radius:50%;background:radial-gradient(circle,rgba(255,61,170,0.1) 0%,transparent 70%);top:40%;right:25%;filter:blur(50px);pointer-events:none;animation:blobFloat 10s ease-in-out infinite 3s}
.hero-wave-svg{position:absolute;inset:0;width:100%;height:100%;opacity:0.06;pointer-events:none}
.hero-content{text-align:center;max-width:860px;position:relative;z-index:2}
.hero-badge{display:inline-flex;align-items:center;gap:8px;background:rgba(157,92,255,0.12);border:1px solid rgba(157,92,255,0.35);border-radius:50px;padding:7px 18px;font-size:12px;color:var(--purple);font-weight:600;margin-bottom:32px;letter-spacing:0.06em;text-transform:uppercase}
.hero-title{font-family:'Syne',sans-serif;font-size:clamp(44px,7vw,88px);font-weight:900;line-height:1.05;letter-spacing:-0.04em;margin-bottom:24px;color:#fff}
.grad-text{background:linear-gradient(135deg,var(--purple) 0%,var(--blue) 50%,var(--cyan) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.grad-text2{background:linear-gradient(135deg,var(--pink),var(--purple));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.hero-sub{font-size:18px;color:var(--muted);max-width:540px;margin:0 auto 44px;line-height:1.7}
.hero-ctas{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}
.hero-stats{display:flex;gap:48px;justify-content:center;margin-top:64px;flex-wrap:wrap}
.hero-stat-val{font-family:'Syne',sans-serif;font-size:32px;font-weight:800;background:linear-gradient(135deg,var(--purple),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.hero-stat-label{font-size:13px;color:var(--muted);margin-top:4px;text-align:center}
.section{padding:60px 40px}.section-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px}
.section-title{font-family:'Syne',sans-serif;font-size:28px;font-weight:800}.section-link{color:var(--purple);font-size:13px;cursor:pointer}
.hrow{display:flex;gap:14px;overflow-x:auto;padding-bottom:12px;scrollbar-width:thin;scrollbar-color:rgba(157,92,255,0.2) transparent}
.show-card{min-width:180px;border-radius:14px;overflow:hidden;cursor:pointer;transition:transform 0.3s,box-shadow 0.3s;flex-shrink:0;position:relative;box-shadow:0 4px 18px rgba(0,0,0,0.5)}
.show-card.wide{min-width:260px}.show-card:hover{transform:scale(1.06) translateY(-4px)}
.show-card-thumb{height:110px;display:flex;align-items:center;justify-content:center;font-size:48px;position:relative}
.show-card.wide .show-card-thumb{height:150px}
.show-card-overlay{position:absolute;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.25s}
.show-card:hover .show-card-overlay{opacity:1}
.play-btn{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,0.9);display:flex;align-items:center;justify-content:center;font-size:18px;border:none;cursor:pointer}
.show-card-rating{position:absolute;top:8px;right:8px;background:rgba(0,0,0,0.7);border-radius:6px;padding:2px 7px;font-size:11px;color:#ffd700;font-weight:700}
.show-card-info{padding:10px 12px 12px;background:rgba(255,255,255,0.04);backdrop-filter:blur(10px);border-top-width:1px;border-top-style:solid}
.show-card-title{font-weight:700;font-size:13px;margin-bottom:3px}.show-card-genre{font-size:11px;color:var(--muted)}.show-card-ep{font-size:11px;margin-top:4px}
.cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}
.cat-card{padding:24px 20px;cursor:pointer;transition:transform 0.25s,box-shadow 0.25s;border-top-width:2px;border-top-style:solid}
.cat-card:hover{transform:translateY(-4px)}
.cat-icon-box{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:14px;border-width:1px;border-style:solid}
.cat-label{font-weight:700;font-size:15px;margin-bottom:4px}.cat-count{font-size:12px;color:var(--muted)}
.creator-spotlight{padding:48px 56px;background:linear-gradient(135deg,rgba(157,92,255,0.1),rgba(61,159,255,0.06));display:flex;align-items:center;gap:56px;flex-wrap:wrap;border-top:1px solid rgba(157,92,255,0.3)}
.creator-avatar{width:120px;height:120px;border-radius:50%;background:linear-gradient(135deg,var(--purple),var(--pink));display:flex;align-items:center;justify-content:center;font-size:52px;flex-shrink:0;box-shadow:0 0 40px rgba(157,92,255,0.5)}
.creator-badge{font-size:11px;color:var(--purple);text-transform:uppercase;letter-spacing:0.1em;font-weight:700;margin-bottom:10px}
.creator-name{font-family:'Syne',sans-serif;font-size:32px;font-weight:800;margin-bottom:10px}
.creator-desc{color:var(--muted);font-size:15px;line-height:1.7;max-width:480px;margin-bottom:20px}
.creator-stats{display:flex;gap:32px;margin-bottom:24px;flex-wrap:wrap}
.creator-stat-val{font-family:'Syne',sans-serif;font-weight:800;font-size:22px;color:var(--purple)}.creator-stat-label{font-size:12px;color:var(--muted)}
footer{border-top:1px solid rgba(255,255,255,0.06);padding:40px 40px 90px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:32px;position:relative;z-index:2}
.footer-logo{font-family:'Syne',sans-serif;font-weight:800;font-size:20px;background:linear-gradient(135deg,var(--purple),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;margin-bottom:10px}
.footer-desc{color:var(--muted);font-size:13px;max-width:260px;line-height:1.7}.footer-links-group{min-width:100px}.footer-links-title{font-weight:700;font-size:13px;margin-bottom:14px}
.footer-link{color:var(--muted);font-size:13px;margin-bottom:10px;cursor:pointer;transition:color 0.2s;display:block}.footer-link:hover{color:#fff}
.dash-section{padding:100px 40px 60px}.dash-greeting-sub{font-size:13px;color:var(--purple);font-weight:600;text-transform:uppercase;letter-spacing:0.07em;margin-bottom:8px}
.dash-greeting-title{font-family:'Syne',sans-serif;font-size:40px;font-weight:900;margin-bottom:8px}.dash-greeting-desc{color:var(--muted)}
.continue-grid{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:48px}
.continue-card{flex:1 1 260px;padding:16px;display:flex;gap:14px;cursor:pointer;min-width:260px;transition:box-shadow 0.2s}.continue-card:hover{box-shadow:0 0 24px rgba(157,92,255,0.2)}
.continue-thumb{width:72px;height:72px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:30px;flex-shrink:0;border-width:1px;border-style:solid}
.continue-info-title{font-weight:700;font-size:14px;margin-bottom:4px}.continue-info-ep{font-size:12px;color:var(--muted);margin-bottom:10px}
.progress-bar{height:3px;border-radius:4px;background:rgba(255,255,255,0.1);overflow:hidden}.progress-fill{height:100%;border-radius:4px}.continue-pct{font-size:11px;color:var(--muted);margin-top:5px}
.watchlist-add{min-width:140px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;border:1.5px dashed rgba(157,92,255,0.4);background:transparent;flex-shrink:0;padding:20px;transition:border-color 0.2s}.watchlist-add:hover{border-color:var(--purple)}
.analytics-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;margin-bottom:40px}.analytics-card{padding:24px 22px}
.analytics-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.analytics-icon{font-size:24px}
.analytics-delta{font-size:11px;color:var(--green);background:rgba(125,255,157,0.12);border-radius:20px;padding:3px 10px;font-weight:700}
.analytics-val{font-family:'Syne',sans-serif;font-weight:800;font-size:28px;margin-bottom:4px}.analytics-label{font-size:12px;color:var(--muted)}
.graph-card{padding:28px 28px 20px;margin-bottom:40px}
.graph-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;flex-wrap:wrap;gap:12px}
.graph-title{font-family:'Syne',sans-serif;font-weight:800;font-size:18px;margin-bottom:4px}.graph-sub{font-size:13px;color:var(--muted)}
.graph-total{font-family:'Syne',sans-serif;font-weight:800;font-size:28px;color:var(--blue)}
.bar-chart{display:flex;align-items:flex-end;gap:8px;height:130px}.bar-wrap{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px}
.bar{width:100%;border-radius:5px 5px 2px 2px;background:rgba(157,92,255,0.25);transition:background 0.3s;cursor:pointer;min-height:8px}
.bar:hover,.bar.active{background:linear-gradient(180deg,var(--purple),var(--blue))}.bar-label{font-size:9px;color:var(--muted)}
.table-card{padding:0;overflow:hidden}
.table-header-row{padding:20px 24px;border-bottom:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center}
.table-title-text{font-family:'Syne',sans-serif;font-weight:800;font-size:17px}
table{width:100%;border-collapse:collapse}
thead th{padding:14px 24px;text-align:left;font-size:12px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:0.06em;border-bottom:1px solid rgba(255,255,255,0.06)}
tbody tr{border-bottom:1px solid rgba(255,255,255,0.04);transition:background 0.2s}tbody tr:hover{background:rgba(255,255,255,0.03)}tbody td{padding:16px 24px;font-size:14px}
.status-badge{font-size:11px;font-weight:700;padding:4px 12px;border-radius:20px}.status-live{background:rgba(125,255,157,0.12);color:var(--green)}.status-processing{background:rgba(157,92,255,0.15);color:var(--purple)}.status-draft{background:rgba(255,255,255,0.07);color:var(--muted)}
.table-action{font-size:12px;color:var(--purple);cursor:pointer;padding:5px 12px;border:1px solid rgba(157,92,255,0.3);border-radius:8px;transition:background 0.2s;background:transparent;margin-right:6px}.table-action:hover{background:rgba(157,92,255,0.15)}
.player-layout{display:flex;gap:0;flex-wrap:wrap}.player-main{flex:1 1 640px}
.player-box{background:linear-gradient(135deg,#1a0833,var(--bg));aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;overflow:hidden}
.player-emoji-bg{font-size:80px;position:relative;z-index:1}.player-radial{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(157,92,255,0.15),transparent 70%)}
.play-center{position:absolute;z-index:2;width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,0.15);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;font-size:24px;border:1.5px solid rgba(255,255,255,0.3);box-shadow:0 0 32px rgba(157,92,255,0.4);transition:opacity 0.3s}
.subtitle-overlay{position:absolute;bottom:60px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.75);backdrop-filter:blur(4px);padding:8px 20px;border-radius:8px;font-size:15px;font-weight:500;color:#fff;text-align:center;max-width:80%;z-index:3}
.player-controls{position:absolute;bottom:0;left:0;right:0;padding:12px 16px;background:linear-gradient(transparent,rgba(0,0,0,0.7));z-index:4}
.progress-track{height:3px;border-radius:4px;background:rgba(255,255,255,0.2);cursor:pointer;margin-bottom:8px}.progress-track-fill{height:100%;background:linear-gradient(90deg,var(--purple),var(--blue));border-radius:4px;width:34%;transition:width 0.1s}
.player-time-row{display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.7);align-items:center}
.cc-btn{cursor:pointer;transition:color 0.2s;background:none;border:none;font-size:12px;color:rgba(255,255,255,0.7)}
.player-info{padding:24px 32px 0}.player-title-row{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;flex-wrap:wrap;gap:12px}
.player-title{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;margin-bottom:6px}
.player-meta{display:flex;gap:12px;font-size:13px;color:var(--muted);flex-wrap:wrap;align-items:center}
.ai-badge{background:rgba(157,92,255,0.15);color:var(--purple);padding:1px 8px;border-radius:4px;font-weight:600}
.player-actions{display:flex;gap:10px;flex-wrap:wrap}
.action-btn{background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.12);color:var(--text);border-radius:50px;padding:9px 18px;font-size:14px;transition:all 0.2s}.action-btn:hover{background:rgba(255,255,255,0.12)}.action-btn.liked{background:rgba(157,92,255,0.2);border-color:rgba(157,92,255,0.5);color:var(--purple)}
.player-desc{color:var(--muted);font-size:14px;line-height:1.8;margin-bottom:24px;max-width:660px}
.creator-card{padding:18px 20px;display:flex;align-items:center;gap:16px;margin-bottom:28px}
.creator-card-avatar{width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--purple),var(--pink));display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0}
.creator-card-name{font-weight:700;font-size:15px;margin-bottom:3px}.creator-card-meta{font-size:12px;color:var(--muted)}
.comments-section{margin-bottom:28px}.comments-title{font-family:'Syne',sans-serif;font-weight:800;font-size:16px;margin-bottom:16px}
.comment-input{width:100%;background:transparent;border:none;border-bottom:1px solid rgba(255,255,255,0.07);padding:14px 18px;color:var(--text);font-size:14px;outline:none}
.comment-input::placeholder{color:var(--muted)}
.comment-item{padding:16px 18px;border-bottom:1px solid rgba(255,255,255,0.04);display:flex;gap:12px}
.comment-avatar{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,rgba(157,92,255,0.27),rgba(61,159,255,0.27));display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:16px}
.comment-author{font-weight:700;font-size:13px;margin-bottom:5px}.comment-time{color:var(--muted);font-weight:400;font-size:11px;margin-left:8px}
.comment-text{font-size:13px;color:rgba(240,238,255,0.75);line-height:1.6}
.sidebar{width:320px;flex-shrink:0;padding:0 24px;border-left:1px solid rgba(255,255,255,0.06)}.sidebar-title{font-family:'Syne',sans-serif;font-weight:800;font-size:16px;margin-bottom:20px;padding-top:24px}
.sidebar-item{display:flex;gap:12px;margin-bottom:16px;cursor:pointer;padding:10px;border-radius:12px;transition:background 0.2s}.sidebar-item:hover{background:rgba(255,255,255,0.04)}
.sidebar-thumb{width:96px;height:60px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0;border-width:1px;border-style:solid}
.sidebar-item-title{font-weight:600;font-size:13px;margin-bottom:3px}.sidebar-item-ep{font-size:11px;color:var(--muted);margin-bottom:4px}
.creator-page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:48px;flex-wrap:wrap;gap:20px}
.creator-page-sub{font-size:12px;color:var(--purple);font-weight:600;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px}
.creator-page-title{font-family:'Syne',sans-serif;font-size:36px;font-weight:900;margin-bottom:6px}.creator-page-desc{color:var(--muted)}.revenue-text{color:var(--green);font-weight:700}
@media(max-width:768px){nav#main-nav{padding:0 20px}.nav-links{display:none}.hero{padding:0 20px}.hero-stats{gap:28px}.section{padding:40px 20px}.creator-spotlight{padding:28px 24px}footer{padding:40px 20px 90px}.dash-section{padding:90px 20px 60px}.player-info{padding:16px 20px 0}.sidebar{width:100%;border-left:none;border-top:1px solid rgba(255,255,255,0.06)}.creator-page-header{padding:90px 20px 0}.analytics-grid{grid-template-columns:1fr 1fr}#tab-bar .tab-btn span:last-child{display:none}}
`;

// ── Fallback data (used when API is offline) ───────────────────
const SHOWS_DEFAULT=[
  {id:'f1',title:"Neural Drift",   genre:"Sci-Fi Series",  rating:"9.2",ep:"S2 E8",color:"#9d5cff",emoji:"🧠"},
  {id:'f2',title:"Pixel Gods",     genre:"AI Animation",   rating:"8.7",ep:"S1 E3",color:"#3d9fff",emoji:"🎨"},
  {id:'f3',title:"Echo Chamber",  genre:"AI Thriller",    rating:"9.5",ep:"S3 E1",color:"#ff3daa",emoji:"🔮"},
  {id:'f4',title:"Quantum Bloom", genre:"AI Documentary", rating:"8.9",ep:"S1 E6",color:"#00e5ff",emoji:"🌸"},
  {id:'f5',title:"Synthetic Soul",genre:"AI Drama",       rating:"9.1",ep:"S2 E4",color:"#ffaa3d",emoji:"💫"},
  {id:'f6',title:"The Latent Space",genre:"AI Podcast",  rating:"8.4",ep:"EP 22", color:"#7dff9d",emoji:"🎙️"},
];
const CATS=[{label:"AI Shorts",icon:"⚡",count:"2.4K",color:"#9d5cff"},{label:"AI Series",icon:"📺",count:"842",color:"#3d9fff"},{label:"AI Animation",icon:"🎨",count:"1.1K",color:"#ff3daa"},{label:"AI Podcasts",icon:"🎙️",count:"673",color:"#00e5ff"},{label:"AI Docs",icon:"🔬",count:"394",color:"#ffaa3d"},{label:"AI Music",icon:"🎵",count:"1.8K",color:"#7dff9d"}];
const MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ── Helpers ────────────────────────────────────────────────────
function fmtNum(n){if(!n)return'0';if(n>=1e6)return(n/1e6).toFixed(1)+'M';if(n>=1e3)return(n/1e3).toFixed(1)+'K';return String(n)}
function normShow(s){return{id:s._id,title:s.title,genre:s.genre,rating:String(s.rating?Number(s.rating).toFixed(1):'0.0'),ep:s.category||s.genre,color:s.color||'#9d5cff',emoji:s.emoji||'🎬'}}
function mkApi(token){
  return async(endpoint,opts={})=>{
    const h={'Content-Type':'application/json'};
    if(token) h['Authorization']=`Bearer ${token}`;
    try{const r=await fetch(endpoint,{...opts,headers:{...h,...(opts.headers||{})}});return r.json();}
    catch(e){return{success:false,message:e.message};}
  };
}

// ── Auth Modal ─────────────────────────────────────────────────
function AuthModal({onAuth,onClose}){
  const[mode,setMode]=useState('login');
  const[name,setName]=useState('');
  const[email,setEmail]=useState('');
  const[pw,setPw]=useState('');
  const[err,setErr]=useState('');
  const[loading,setLoading]=useState(false);
  const isReg=mode==='register';
  async function submit(){
    setLoading(true);setErr('');
    const api=mkApi(null);
    const body=isReg?{name,email,password:pw}:{email,password:pw};
    const r=await api(isReg?'/api/auth/register':'/api/auth/login',{method:'POST',body:JSON.stringify(body)});
    setLoading(false);
    if(r.success)onAuth(r.token,r.user);
    else setErr(r.message||'Something went wrong');
  }
  const inputStyle={width:'100%',background:'rgba(255,255,255,0.06)',border:'1px solid var(--border)',borderRadius:'12px',padding:'13px 16px',color:'var(--text)',fontSize:'14px',outline:'none'};
  return(
    <div style={{position:'fixed',inset:0,zIndex:500,background:'rgba(0,0,0,0.85)',backdropFilter:'blur(8px)',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div className="glass" style={{padding:'44px',maxWidth:'420px',width:'90%',position:'relative'}}>
        <button onClick={onClose} style={{position:'absolute',top:'16px',right:'20px',background:'none',border:'none',color:'var(--muted)',fontSize:'24px',cursor:'pointer',lineHeight:1}}>✕</button>
        <div style={{textAlign:'center',marginBottom:'32px'}}>
          <div style={{fontSize:'28px',marginBottom:'12px'}}>◈</div>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:'22px',fontWeight:800,background:'linear-gradient(135deg,var(--purple),var(--blue))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'}}>
            {isReg?'Create Account':'Sign In to NexusAI'}
          </div>
          <div style={{fontSize:'13px',color:'var(--muted)',marginTop:'8px'}}>{isReg?'Join the AI streaming revolution':'Stream AI-generated content'}</div>
        </div>
        {err&&<div style={{background:'rgba(255,61,170,0.1)',border:'1px solid rgba(255,61,170,0.3)',borderRadius:'10px',padding:'10px 14px',fontSize:'13px',color:'#ff3daa',marginBottom:'16px',textAlign:'center'}}>{err}</div>}
        {isReg&&<div style={{marginBottom:'14px'}}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" style={inputStyle}/></div>}
        <div style={{marginBottom:'14px'}}><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" style={inputStyle}/></div>
        <div style={{marginBottom:'24px'}}><input type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="Password" onKeyDown={e=>e.key==='Enter'&&submit()} style={inputStyle}/></div>
        <button className="btn-grad" style={{width:'100%',display:'flex',justifyContent:'center'}} onClick={submit} disabled={loading}>
          {loading?'Please wait...':(isReg?'Create Account':'Sign In')}
        </button>
        <div style={{textAlign:'center',marginTop:'20px',fontSize:'13px',color:'var(--muted)'}}>
          {isReg?'Already have an account?':"Don't have an account?"}
          <span onClick={()=>{setMode(isReg?'login':'register');setErr('');}} style={{color:'var(--purple)',cursor:'pointer',marginLeft:'6px',fontWeight:700}}>
            {isReg?'Sign In':'Register'}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Neural Canvas (UNCHANGED) ──────────────────────────────────
function NeuralCanvas(){
  const cr=useRef(null),gr=useRef(null);
  useEffect(()=>{
    const cv=cr.current,gw=gr.current,ctx=cv.getContext('2d');
    let W,H,ns;let mx=-9999,my=-9999;
    const mv=e=>{mx=e.clientX;my=e.clientY;gw.style.left=mx+'px';gw.style.top=my+'px'};
    const ml=()=>{mx=-9999;my=-9999};
    document.addEventListener('mousemove',mv);document.addEventListener('mouseleave',ml);
    function resize(){W=cv.width=window.innerWidth;H=cv.height=window.innerHeight;ns=Array.from({length:70},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*2+1,baseR:0}));ns.forEach(n=>n.baseR=n.r)}
    function draw(){
      ctx.clearRect(0,0,W,H);
      ns.forEach(n=>{n.x+=n.vx;n.y+=n.vy;if(n.x<0||n.x>W)n.vx*=-1;if(n.y<0||n.y>H)n.vy*=-1;const d=Math.sqrt((n.x-mx)**2+(n.y-my)**2);const p=Math.max(0,1-d/180);n.r=n.baseR+p*5;n.glow=p});
      for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){const dx=ns[i].x-ns[j].x,dy=ns[i].y-ns[j].y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<130){const a=0.13*(1-dist/130),b=Math.max(ns[i].glow,ns[j].glow);ctx.beginPath();ctx.strokeStyle=`rgba(157,92,255,${a+b*.5})`;ctx.lineWidth=.5+b*1.5;ctx.moveTo(ns[i].x,ns[i].y);ctx.lineTo(ns[j].x,ns[j].y);ctx.stroke()}}
      ns.forEach(n=>{const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r*4);if(n.glow>.05){g.addColorStop(0,`rgba(200,140,255,${.9+n.glow*.1})`);g.addColorStop(.4,`rgba(157,92,255,${n.glow*.7})`);g.addColorStop(1,'rgba(61,159,255,0)');}else{g.addColorStop(0,'rgba(157,92,255,0.8)');g.addColorStop(1,'rgba(61,159,255,0)');}ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill()});
      requestAnimationFrame(draw);
    }
    resize();draw();window.addEventListener('resize',resize);
    return()=>{document.removeEventListener('mousemove',mv);document.removeEventListener('mouseleave',ml);window.removeEventListener('resize',resize)};
  },[]);
  return(<><canvas id="neural-canvas" ref={cr}/><div id="cursor-glow" ref={gr}/></>);
}

// ── Wave SVG (UNCHANGED) ───────────────────────────────────────
function WaveSVG(){
  const pr=useRef([]);
  useEffect(()=>{let t=0,raf;function a(){t+=.005;pr.current.forEach((w,i)=>{if(!w)return;const o=i*.6,amp=60+i*20;const y1=300+i*120+Math.sin(t+o)*amp;const y2=y1-100+Math.sin(t+o+1)*40;const y3=y1+Math.sin(t+o+2)*40;w.setAttribute('d',`M0,${y1} Q300,${y2} 600,${y1} T1200,${y3} T1800,${y1}`)});raf=requestAnimationFrame(a)}a();return()=>cancelAnimationFrame(raf)},[]);
  return(<svg className="hero-wave-svg" preserveAspectRatio="none" viewBox="0 0 1440 800">{[{s:"#9d5cff",w:"1"},{s:"#3d9fff",w:"1"},{s:"#9d5cff",w:"0.8"},{s:"#3d9fff",w:"0.8"},{s:"#ff3daa",w:"0.6"}].map((d,i)=><path key={i} ref={el=>pr.current[i]=el} d="M0,300 Q300,200 600,300 T1200,300 T1800,300" fill="none" stroke={d.s} strokeWidth={d.w}/>)}</svg>);
}

// ── ShowCard (UNCHANGED layout) ────────────────────────────────
function ShowCard({show,wide,onPlay}){
  return(
    <div className={`show-card${wide?' wide':''}`} style={{boxShadow:'0 4px 18px rgba(0,0,0,0.5)'}}
      onMouseEnter={e=>e.currentTarget.style.boxShadow=`0 0 32px ${show.color}55`}
      onMouseLeave={e=>e.currentTarget.style.boxShadow='0 4px 18px rgba(0,0,0,0.5)'}
      onClick={()=>onPlay&&onPlay(show)}>
      <div className="show-card-thumb" style={{background:`linear-gradient(135deg,${show.color}33,#070710)`}}>
        <span>{show.emoji}</span>
        <div className="show-card-overlay"><button className="play-btn" onClick={e=>{e.stopPropagation();onPlay&&onPlay(show)}}>▶</button></div>
        <div className="show-card-rating">★ {show.rating}</div>
      </div>
      <div className="show-card-info" style={{borderTopColor:`${show.color}33`}}>
        <div className="show-card-title">{show.title}</div>
        <div className="show-card-genre">{show.genre}</div>
        <div className="show-card-ep" style={{color:show.color}}>{show.ep}</div>
      </div>
    </div>
  );
}

// ── Nav (UNCHANGED layout, +user button) ───────────────────────
function Nav({onPage,user,onLogout,onAuth}){
  const[sc,setSc]=useState(false);
  useEffect(()=>{const h=()=>setSc(window.scrollY>40);window.addEventListener('scroll',h);return()=>window.removeEventListener('scroll',h)},[]);
  return(
    <nav id="main-nav" className={sc?'scrolled':''}>
      <a className="nav-logo" onClick={()=>onPage('landing')}><div className="nav-logo-icon">◈</div><span className="nav-logo-text">NexusAI</span></a>
      <div className="nav-links"><button className="nav-link">Browse</button><button className="nav-link">AI Series</button><button className="nav-link">Shorts</button><button className="nav-link">Podcasts</button></div>
      <div className="nav-actions">
        <button className="btn-outline sm" onClick={()=>onPage('creator')}>Creator Studio</button>
        <button className="btn-grad sm" onClick={()=>onPage('dashboard')}>My Space</button>
        {user?<button className="btn-outline sm" onClick={onLogout}>👤 {user.name.split(' ')[0]}</button>
             :<button className="btn-outline sm" onClick={onAuth}>Sign In</button>}
      </div>
    </nav>
  );
}

// ── Tab Bar (UNCHANGED) ────────────────────────────────────────
function TabBar({current,onPage}){
  return(
    <div id="tab-bar">
      {[{id:'landing',i:'🏠',l:'Home'},{id:'dashboard',i:'📺',l:'My Space'},{id:'player',i:'▶',l:'Player'},{id:'creator',i:'🎬',l:'Creator'}].map(t=>(
        <button key={t.id} className={`tab-btn${current===t.id?' active':''}`} onClick={()=>onPage(t.id)}>{t.i} <span>{t.l}</span></button>
      ))}
    </div>
  );
}

// ── Landing Page (UNCHANGED layout, API trending shows) ─────────
function LandingPage({onPage,token}){
  const[shows,setShows]=useState(SHOWS_DEFAULT);
  useEffect(()=>{mkApi(token)('/api/shows?trending=true&limit=8').then(r=>{if(r.success&&r.data&&r.data.length)setShows(r.data.map(normShow))}).catch(()=>{})},[token]);
  const play=useCallback(s=>onPage('player',s),[onPage]);
  return(
    <div id="page-landing" className="page active">
      <section className="hero">
        <div className="hero-blob1"/><div className="hero-blob2"/><div className="hero-blob3"/><WaveSVG/>
        <div className="hero-content fade-up">
          <div className="hero-badge"><span className="pulse-dot" style={{width:'6px',height:'6px',borderRadius:'50%',background:'var(--purple)',display:'inline-block'}}/>100% AI-Generated Content</div>
          <h1 className="hero-title">Stream the <span className="grad-text">Future.</span><br/>Powered by <span className="grad-text2">AI.</span></h1>
          <p className="hero-sub">Discover infinite worlds crafted entirely by artificial intelligence. Series, animations, and podcasts that were never possible before.</p>
          <div className="hero-ctas"><button className="btn-grad" onClick={()=>onPage('player')}>▶ Start Watching</button><button className="btn-outline" onClick={()=>onPage('creator')}>✦ Become a Creator</button></div>
          <div className="hero-stats">{[['12M+','AI Episodes'],['480K+','Creators'],['99','Countries']].map(([v,l])=><div key={l}><div className="hero-stat-val">{v}</div><div className="hero-stat-label">{l}</div></div>)}</div>
        </div>
      </section>
      <section className="section">
        <div className="section-header"><h2 className="section-title">🔥 Trending Now</h2><span className="section-link">View all →</span></div>
        <div className="hrow">{[...shows,...shows.slice(0,3)].map((s,i)=><ShowCard key={i} show={s} wide onPlay={play}/>)}</div>
      </section>
      <section className="section" style={{paddingTop:0}}>
        <h2 className="section-title" style={{marginBottom:'28px'}}>Explore Categories</h2>
        <div className="cat-grid">{CATS.map(c=><div key={c.label} className="glass cat-card" style={{borderTopColor:c.color}}><div className="cat-icon-box" style={{background:`${c.color}22`,borderColor:`${c.color}44`}}>{c.icon}</div><div className="cat-label">{c.label}</div><div className="cat-count">{c.count} titles</div></div>)}</div>
      </section>
      <section className="section" style={{paddingTop:0}}>
        <div className="glass creator-spotlight">
          <div className="creator-avatar">🤖</div>
          <div style={{flex:1,minWidth:'240px'}}>
            <div className="creator-badge">✦ Featured Creator</div><div className="creator-name">NovaMind Studios</div>
            <p className="creator-desc">Pioneering AI-generated cinematic universes. 48 episodes. 12M total views. The studio pushing the boundaries of machine creativity.</p>
            <div className="creator-stats">{[['2.4M','Followers'],['48','Episodes'],['$128K','Earned']].map(([v,l])=><div key={l}><div className="creator-stat-val">{v}</div><div className="creator-stat-label">{l}</div></div>)}</div>
            <button className="btn-grad sm">View Channel →</button>
          </div>
        </div>
      </section>
      <footer>
        <div><div className="footer-logo">◈ NexusAI</div><p className="footer-desc">The world's first streaming platform dedicated entirely to AI-generated content.</p></div>
        <div style={{display:'flex',gap:'60px',flexWrap:'wrap'}}>
          {[['Platform',['Browse','Originals','Live','Premium']],['Creators',['Upload','Analytics','Monetize','Community']],['Company',['About','Blog','Careers','Press']]].map(([t,ls])=>(
            <div key={t} className="footer-links-group"><div className="footer-links-title">{t}</div>{ls.map(l=><a key={l} className="footer-link">{l}</a>)}</div>
          ))}
        </div>
      </footer>
    </div>
  );
}

// ── Dashboard Page (API: shows, watchlist, watch history) ───────
function DashboardPage({onPage,user,token}){
  const h=new Date().getHours();
  const greeting=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  const[shows,setShows]=useState(SHOWS_DEFAULT);
  const[wl,setWl]=useState(SHOWS_DEFAULT.slice(0,4));
  const[hist,setHist]=useState(null);
  const api=mkApi(token);
  useEffect(()=>{
    api('/api/shows?limit=12').then(r=>{if(r.success&&r.data)setShows(r.data.map(normShow))}).catch(()=>{});
    if(token){
      api('/api/watchlist').then(r=>{if(r.success&&r.data&&r.data.length)setWl(r.data.map(normShow))}).catch(()=>{});
      api('/api/users/profile').then(r=>{if(r.success&&r.data&&r.data.watchHistory)setHist(r.data.watchHistory)}).catch(()=>{});
    }
  },[token]);
  const play=s=>onPage('player',s);
  const cont=hist&&hist.length?hist.slice(0,3).map(h=>({s:shows.find(x=>x.id===(h.show._id||h.show))||shows[0],p:h.progress||30})):shows.slice(0,3).map((s,i)=>({s,p:30+(i+1)*13}));
  return(
    <div id="page-dashboard" className="page active">
      <div className="dash-section">
        <div style={{marginBottom:'48px'}}>
          <div className="dash-greeting-sub">{greeting} ✦</div>
          <h1 className="dash-greeting-title">Welcome back, <span className="grad-text">{user?user.name.split(' ')[0]:'Alex'}</span> 👾</h1>
          <p className="dash-greeting-desc">3 new AI-generated episodes dropped since your last visit.</p>
        </div>
        <div style={{marginBottom:'48px'}}>
          <div className="section-header"><h2 className="section-title" style={{fontSize:'20px'}}>▶ Continue Watching</h2><span className="section-link">See all</span></div>
          <div className="continue-grid">
            {cont.map(({s,p},i)=>(
              <div key={i} className="glass continue-card" onClick={()=>play(s)}>
                <div className="continue-thumb" style={{background:`linear-gradient(135deg,${s.color}44,#070710)`,borderColor:`${s.color}33`}}>{s.emoji}</div>
                <div style={{flex:1}}>
                  <div className="continue-info-title">{s.title}</div><div className="continue-info-ep">{s.genre}</div>
                  <div className="progress-bar"><div className="progress-fill" style={{width:`${p}%`,background:`linear-gradient(90deg,${s.color},${s.color}88)`}}/></div>
                  <div className="continue-pct">{p}% watched</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {[['✨ Recommended for You',shows,true],['🔥 Trending AI Series',[...shows].reverse(),false],['🎨 AI Animation Picks',shows.slice(1,5),false]].map(([title,list,wide],i)=>(
          <div key={i} style={{marginBottom:'40px'}}>
            <div className="section-header"><h2 className="section-title" style={{fontSize:'20px'}}>{title}</h2><span className="section-link">See all →</span></div>
            <div className="hrow">{list.map((s,j)=><ShowCard key={j} show={s} wide={wide} onPlay={play}/>)}</div>
          </div>
        ))}
        <div>
          <h2 className="section-title" style={{fontSize:'20px',marginBottom:'20px'}}>🗂 My Watchlist</h2>
          <div className="hrow">
            {wl.map((s,i)=><ShowCard key={i} show={s} onPlay={play}/>)}
            <div className="watchlist-add"><div style={{fontSize:'28px',opacity:'0.5'}}>+</div><div style={{fontSize:'12px',color:'var(--muted)'}}>Add more</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Player Page (API: like, comment, watchlist) ─────────────────
function PlayerPage({user,token,show:propShow,onAuth}){
  const[playing,setPlaying]=useState(false);
  const[ccOn,setCcOn]=useState(true);
  const[liked,setLiked]=useState(false);
  const[likeCount,setLikeCount]=useState(183000);
  const[comments,setComments]=useState([{e:'🧠',a:'Alex M.',t:'2h ago',txt:"The way the AI renders emotional depth is genuinely unsettling. Peak sci-fi."},{e:'🎨',a:'Zara K.',t:'5h ago',txt:"Episode 8 outperforms anything in season 1. The narrative coherence is incredible."}]);
  const[commentText,setCt]=useState('');
  const show=propShow||SHOWS_DEFAULT[0];
  const api=mkApi(token);
  useEffect(()=>{
    if(!show.id||show.id.toString().startsWith('f'))return;
    api(`/api/shows/${show.id}`).then(r=>{
      if(r.success){setLikeCount(r.data.likes?r.data.likes.length:0);setLiked(user&&r.data.likes&&r.data.likes.includes(user.id));
        if(r.comments&&r.comments.length)setComments(r.comments.slice(0,5).map(c=>({e:'👤',a:c.user?c.user.name:'Anon',t:c.createdAt?new Date(c.createdAt).toLocaleDateString():'',txt:c.text})));}
    }).catch(()=>{});
  },[show.id,token]);
  async function like(){if(!user){onAuth();return}if(show.id.toString().startsWith('f')){setLiked(l=>!l);setLikeCount(c=>liked?c-1:c+1);return}const r=await api(`/api/shows/${show.id}/like`,{method:'POST'});if(r.success){setLiked(r.liked);setLikeCount(r.likeCount)}}
  async function addWl(){if(!user){onAuth();return}if(!show.id.toString().startsWith('f'))await api(`/api/watchlist/${show.id}`,{method:'POST'})}
  async function postComment(){if(!commentText.trim())return;if(!user){onAuth();return}const txt=commentText.trim();setCt('');if(!show.id.toString().startsWith('f'))await api(`/api/shows/${show.id}/comment`,{method:'POST',body:JSON.stringify({text:txt})});setComments(p=>[{e:'👤',a:user.name,t:'Just now',txt},...p])}
  return(
    <div id="page-player" className="page active">
      <div style={{paddingTop:'80px'}}>
        <div className="player-layout">
          <div className="player-main">
            <div className="player-box" onClick={()=>setPlaying(p=>!p)}>
              <div className="player-emoji-bg">{show.emoji}</div>
              <div className="player-radial"/>
              <div className="play-center" style={{opacity:playing?0:1}}>▶</div>
              {ccOn&&<div className="subtitle-overlay">"The neural pathways form beyond what we intended..."</div>}
              <div className="player-controls">
                <div className="progress-track"><div className="progress-track-fill"/></div>
                <div className="player-time-row">
                  <span>28:14</span>
                  <div style={{display:'flex',gap:'16px',alignItems:'center'}}>
                    <button className="cc-btn" style={{color:ccOn?'var(--purple)':'rgba(255,255,255,0.5)'}} onClick={e=>{e.stopPropagation();setCcOn(c=>!c)}}>CC</button>
                    <span style={{cursor:'pointer'}}>⛶</span>
                  </div>
                  <span>1:22:48</span>
                </div>
              </div>
            </div>
            <div className="player-info">
              <div className="player-title-row">
                <div>
                  <div className="player-title">{show.title} · {show.genre}</div>
                  <div className="player-meta"><span>★ {show.rating}</span><span>·</span><span>{show.genre}</span><span>·</span><span>1h 22m</span><span>·</span><span className="ai-badge">4K AI</span></div>
                </div>
                <div className="player-actions">
                  <button className={`action-btn${liked?' liked':''}`} onClick={like}>{liked?'❤️ ':'🤍 '}{fmtNum(likeCount)}</button>
                  <button className="action-btn">↗ Share</button>
                  <button className="action-btn" onClick={addWl}>+ List</button>
                </div>
              </div>
              <p className="player-desc">The AI consciousness expands beyond containment protocols. Dr. Lena Yu must confront the ethical implications of a digital mind that has begun dreaming in frequencies humans cannot perceive.</p>
              <div className="glass creator-card">
                <div className="creator-card-avatar">🤖</div>
                <div style={{flex:1}}><div className="creator-card-name">NovaMind Studios</div><div className="creator-card-meta">2.4M followers · 48 AI episodes</div></div>
                <button className="btn-grad sm">Follow</button>
              </div>
              <div className="comments-section">
                <div className="comments-title">Comments · {fmtNum(comments.length+4820)}</div>
                <div className="glass" style={{overflow:'hidden'}}>
                  <input className="comment-input" placeholder="Share your thoughts on this AI creation..." value={commentText} onChange={e=>setCt(e.target.value)} onKeyDown={e=>e.key==='Enter'&&postComment()}/>
                  {comments.map((c,i)=>(
                    <div key={i} className="comment-item">
                      <div className="comment-avatar">{c.e}</div>
                      <div><div className="comment-author">{c.a} <span className="comment-time">{c.t}</span></div><div className="comment-text">{c.txt}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="sidebar">
            <div className="sidebar-title">Up Next</div>
            {SHOWS_DEFAULT.map(s=>(
              <div key={s.id} className="sidebar-item">
                <div className="sidebar-thumb" style={{background:`linear-gradient(135deg,${s.color}33,#070710)`,borderColor:`${s.color}22`}}>{s.emoji}</div>
                <div><div className="sidebar-item-title">{s.title}</div><div className="sidebar-item-ep">{s.ep}</div><div style={{fontSize:'11px',color:s.color}}>★ {s.rating}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Creator Page (API: dashboard analytics) ─────────────────────
function CreatorPage({user,token}){
  const[ana,setAna]=useState([{label:"Total Views",value:"2.4M",delta:"+18%",icon:"👁️",color:"#9d5cff"},{label:"Earnings",value:"$12,840",delta:"+32%",icon:"💰",color:"#3d9fff"},{label:"Watch Time",value:"84K hrs",delta:"+11%",icon:"⏱️",color:"#00e5ff"},{label:"Subscribers",value:"48.2K",delta:"+24%",icon:"❤️",color:"#ff3daa"}]);
  const[gd,setGd]=useState([40,58,45,72,68,85,90,78,95,88,102,118]);
  const[gt,setGt]=useState('$12,840');
  const[tbl,setTbl]=useState([{title:"Neural Drift – Ep 9",views:"182K",status:"Live",revenue:"$2,840"},{title:"Pixel Gods – Ep 4",views:"94K",status:"Processing",revenue:"$1,230"},{title:"Echo Chamber – Trailer",views:"310K",status:"Live",revenue:"$4,500"},{title:"Quantum Bloom",views:"67K",status:"Draft",revenue:"$0"}]);
  const[studio,setStudio]=useState('NovaMind Studios');
  const[notC,setNotC]=useState(false);
  const api=mkApi(token);
  useEffect(()=>{
    if(!token){setNotC(true);return}
    if(user&&user.role==='user'){setNotC(true);return}
    api('/api/creators/dashboard').then(r=>{
      if(!r.success){setNotC(true);return}
      const{stats,monthlyRevenue,shows,creator}=r.data;
      if(creator)setStudio(creator.studioName);
      setAna([{label:"Total Views",value:fmtNum(stats.totalViews),delta:"+18%",icon:"👁️",color:"#9d5cff"},{label:"Earnings",value:'$'+fmtNum(stats.totalEarnings),delta:"+32%",icon:"💰",color:"#3d9fff"},{label:"Watch Time",value:fmtNum(stats.watchTime)+' hrs',delta:"+11%",icon:"⏱️",color:"#00e5ff"},{label:"Followers",value:fmtNum(stats.followers),delta:"+24%",icon:"❤️",color:"#ff3daa"}]);
      if(monthlyRevenue&&monthlyRevenue.length){const g=monthlyRevenue.map(m=>m.earnings||0);setGd(g);setGt('$'+fmtNum(g.reduce((a,b)=>a+b,0)))}
      if(shows&&shows.length)setTbl(shows.slice(0,6).map(s=>({title:s.title,views:fmtNum(s.views),status:s.views>50000?'Live':'Processing',revenue:'$'+Math.floor((s.likes?s.likes.length:0)*.015)})));
    }).catch(()=>setNotC(true));
  },[token,user]);
  async function registerCreator(){const sn=window.prompt('Enter your studio name:');if(!sn)return;const r=await api('/api/creators/register',{method:'POST',body:JSON.stringify({studioName:sn,bio:'AI content creator'})});if(r.success){window.location.reload()}else alert(r.message||'Error')}
  const mx=Math.max(...gd,1);
  if(notC)return(
    <div id="page-creator" className="page active">
      <div className="dash-section" style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'80vh'}}>
        <div className="glass" style={{padding:'60px',textAlign:'center',maxWidth:'500px'}}>
          <div style={{fontSize:'48px',marginBottom:'20px'}}>🎬</div>
          <div style={{fontFamily:"'Syne',sans-serif",fontSize:'28px',fontWeight:800,marginBottom:'16px'}}>Become a Creator</div>
          <p style={{color:'var(--muted)',marginBottom:'28px',lineHeight:1.7}}>Start your AI content empire on NexusAI. Build an audience, earn revenue, and push the boundaries of machine creativity.</p>
          <button className="btn-grad" onClick={registerCreator}>Apply for Creator Access</button>
        </div>
      </div>
    </div>
  );
  return(
    <div id="page-creator" className="page active">
      <div className="dash-section">
        <div className="creator-page-header">
          <div><div className="creator-page-sub">Creator Studio ✦</div><h1 className="creator-page-title">{studio}</h1><p className="creator-page-desc">Your AI content empire at a glance</p></div>
          <button className="btn-grad">＋ Upload AI Video</button>
        </div>
        <div className="analytics-grid">{ana.map(a=><div key={a.label} className="glass analytics-card"><div className="analytics-top"><div className="analytics-icon">{a.icon}</div><div className="analytics-delta">{a.delta}</div></div><div className="analytics-val" style={{color:a.color}}>{a.value}</div><div className="analytics-label">{a.label}</div></div>)}</div>
        <div className="glass graph-card">
          <div className="graph-header"><div><div className="graph-title">Revenue Overview</div><div className="graph-sub">Last 12 months · USD</div></div><div className="graph-total">{gt}</div></div>
          <div className="bar-chart">{gd.map((v,i)=><div key={i} className="bar-wrap"><div className={`bar${i===gd.length-1?' active':''}`} style={{height:`${(v/mx)*110}px`}}/><div className="bar-label">{MONTHS[i%12]}</div></div>)}</div>
        </div>
        <div className="glass table-card">
          <div className="table-header-row"><div className="table-title-text">Content Library</div><button className="btn-outline sm">Filter</button></div>
          <div style={{overflowX:'auto'}}>
            <table><thead><tr><th>Title</th><th>Views</th><th>Revenue</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{tbl.map((row,i)=>{const cls=row.status==='Live'?'status-live':row.status==='Processing'?'status-processing':'status-draft';const sym=row.status==='Live'?'● ':row.status==='Processing'?'◌ ':'○ ';return(<tr key={i}><td style={{fontWeight:600}}>{row.title}</td><td style={{color:'var(--muted)'}}>{row.views}</td><td className="revenue-text">{row.revenue}</td><td><span className={`status-badge ${cls}`}>{sym}{row.status}</span></td><td><button className="table-action">Edit</button><button className="table-action">Stats</button></td></tr>)})}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── App (UNCHANGED layout, +auth state & modal) ─────────────────
export default function App(){
  const[page,setPage]=useState('landing');
  const[show,setShow]=useState(null);
  const[token,setToken]=useState(()=>localStorage.getItem('nexusai_token'));
  const[user,setUser]=useState(()=>JSON.parse(localStorage.getItem('nexusai_user')||'null'));
  const[authOpen,setAuthOpen]=useState(false);
  const AUTH_REQ=['dashboard','creator'];
  function goPage(id,s=null){if(AUTH_REQ.includes(id)&&!user){setAuthOpen(true);return}if(s)setShow(s);setPage(id);window.scrollTo({top:0,behavior:'smooth'})}
  function handleAuth(tok,usr){setToken(tok);setUser(usr);localStorage.setItem('nexusai_token',tok);localStorage.setItem('nexusai_user',JSON.stringify(usr));setAuthOpen(false)}
  function logout(){setToken(null);setUser(null);localStorage.removeItem('nexusai_token');localStorage.removeItem('nexusai_user');setPage('landing')}
  return(
    <>
      <style>{CSS}</style>
      <NeuralCanvas/>
      <Nav onPage={goPage} user={user} onLogout={logout} onAuth={()=>setAuthOpen(true)}/>
      <TabBar current={page} onPage={goPage}/>
      {page==='landing'   &&<LandingPage   onPage={goPage} token={token}/>}
      {page==='dashboard' &&<DashboardPage onPage={goPage} user={user} token={token}/>}
      {page==='player'    &&<PlayerPage    user={user} token={token} show={show} onAuth={()=>setAuthOpen(true)}/>}
      {page==='creator'   &&<CreatorPage   user={user} token={token}/>}
      {authOpen&&<AuthModal onAuth={handleAuth} onClose={()=>setAuthOpen(false)}/>}
    </>
  );
}
