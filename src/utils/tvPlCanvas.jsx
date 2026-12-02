import React from 'react';
import { computeOzSessionStats } from './tvPlDefaults';

export function PlesivecCrestSvg({ className = 'w-6 h-7' }) {
  return (
    <svg
      viewBox="0 0 64 74"
      className={className}
      aria-label="Erb obce Plešivec"
      fill="none"
    >
      <path
        d="M6 4H58V44C58 58 32 70 32 70C32 70 6 58 6 44V4Z"
        fill="#d90429"
        stroke="#ffffff"
        strokeWidth="2.5"
      />
      <clipPath id="plesivec-shield-clip">
        <path d="M7.5 5.5H56.5V43.5C56.5 56.5 32 68 32 68C32 68 7.5 56.5 7.5 43.5V5.5Z" />
      </clipPath>
      <g clipPath="url(#plesivec-shield-clip)">
        <circle cx="18" cy="68" r="18" fill="#facc15" />
        <circle cx="32" cy="64" r="18" fill="#facc15" />
        <circle cx="46" cy="68" r="18" fill="#facc15" />
        {/* Double cross */}
        <rect x="20" y="16" width="4.5" height="36" fill="#ffffff" />
        <rect x="14" y="21" width="16.5" height="4.2" fill="#ffffff" />
        <rect x="12" y="30" width="20.5" height="4.2" fill="#ffffff" />
        {/* Sword */}
        <rect x="43" y="13" width="3.8" height="33" fill="#ffffff" />
        <rect x="37" y="38" width="15.8" height="3.8" fill="#ffffff" />
      </g>
    </svg>
  );
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const radius = Array.isArray(r) ? r[0] : r;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawCrestVector(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h * 0.6);
  ctx.quadraticCurveTo(x + w, y + h * 0.92, x + w * 0.5, y + h);
  ctx.quadraticCurveTo(x, y + h * 0.92, x, y + h * 0.6);
  ctx.closePath();
  ctx.fillStyle = '#d90429';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, w * 0.035);
  ctx.stroke();

  ctx.clip();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(x + w * 0.25, y + h * 0.95, w * 0.35, Math.PI, 0);
  ctx.arc(x + w * 0.5, y + h * 0.9, w * 0.35, Math.PI, 0);
  ctx.arc(x + w * 0.75, y + h * 0.95, w * 0.35, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * 0.29, y + h * 0.22, w * 0.08, h * 0.52);
  ctx.fillRect(x + w * 0.19, y + h * 0.3, w * 0.28, h * 0.07);
  ctx.fillRect(x + w * 0.17, y + h * 0.44, w * 0.32, h * 0.07);

  ctx.fillRect(x + w * 0.7, y + h * 0.18, w * 0.06, h * 0.48);
  ctx.fillRect(x + w * 0.6, y + h * 0.54, w * 0.26, h * 0.06);
  ctx.restore();
}

export function drawTvPlLogo(ctx, x, y, scale = 1.0, opacity = 0.95) {
  ctx.save();
  ctx.globalAlpha = opacity;
  const w = 150 * scale;
  const h = 48 * scale;

  ctx.fillStyle = 'rgba(10, 15, 30, 0.78)';
  drawRoundedRect(ctx, x - 6, y - 6, w + 12, h + 12, 8 * scale);
  ctx.fill();

  const gradient = ctx.createLinearGradient(x, y, x + 72 * scale, y + h);
  gradient.addColorStop(0, '#e11d48');
  gradient.addColorStop(1, '#be123c');
  ctx.fillStyle = gradient;
  drawRoundedRect(ctx, x, y, 76 * scale, h, 6 * scale);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${24 * scale}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TV PL', x + 8 * scale, y + 24 * scale);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${11 * scale}px sans-serif`;
  ctx.fillText('PLEŠIVEC', x + 84 * scale, y + 17 * scale);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = `700 ${9 * scale}px sans-serif`;
  ctx.fillText('OZ • ŠTÚDIO', x + 84 * scale, y + 32 * scale);

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(x + w - 4 * scale, y + 12 * scale, 3.5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPlesivecCrest(ctx, x, y, scale = 1.0, opacity = 0.95) {
  ctx.save();
  ctx.globalAlpha = opacity;
  const boxW = 64 * scale;
  const boxH = 74 * scale;

  ctx.fillStyle = 'rgba(10, 15, 30, 0.78)';
  drawRoundedRect(ctx, x - 6, y - 6, boxW + 12, boxH + 12, 8 * scale);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const crestW = 48 * scale;
  const crestH = 55 * scale;
  const crestX = x + (boxW - crestW) / 2;
  const crestY = y + 2 * scale;
  drawCrestVector(ctx, crestX, crestY, crestW, crestH);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = `800 ${8.5 * scale}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PLEŠIVEC', x + boxW / 2, y + boxH - 6 * scale);
  ctx.restore();
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines.slice(0, 2);
}

export function drawOzPresentationOverlay(ctx, width, height, session) {
  ctx.save();
  const stats = computeOzSessionStats(session);
  const s = Math.min(1.15, width / 1280);

  const panelW = Math.min(width - 40 * s, 960 * s);
  const panelH = Math.min(height - 140 * s, 450 * s);
  const panelX = (width - panelW) / 2;
  const panelY = Math.max(96 * s, (height - panelH) / 2 - 8 * s);

  ctx.fillStyle = 'rgba(9, 14, 28, 0.94)';
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 14 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.85)';
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  const headerH = 74 * s;
  const headerGrad = ctx.createLinearGradient(panelX, panelY, panelX + panelW, panelY + headerH);
  headerGrad.addColorStop(0, '#9f1239');
  headerGrad.addColorStop(0.6, '#be123c');
  headerGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = headerGrad;
  drawRoundedRect(ctx, panelX, panelY, panelW, headerH, [14 * s, 14 * s, 0, 0]);
  ctx.fill();

  drawCrestVector(ctx, panelX + 20 * s, panelY + (headerH - 48 * s) / 2, 42 * s, 48 * s);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${21 * s}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('PREZENTÁCIA POSLANCOV • OZ PLEŠIVEC', panelX + 76 * s, panelY + 14 * s);

  ctx.fillStyle = '#fecdd3';
  ctx.font = `600 ${13 * s}px sans-serif`;
  ctx.fillText(
    `${session.sessionTitle} · ${session.sessionDate || '18.11.2026'}`,
    panelX + 76 * s,
    panelY + 43 * s
  );

  const quorumLabel = stats.quorumMet ? 'UZNÁŠANIASCHOPNÉ' : 'NEUZNÁŠANIASCHOPNÉ';
  const badgeW = 195 * s;
  const badgeH = 34 * s;
  const badgeX = panelX + panelW - badgeW - 18 * s;
  const badgeY = panelY + (headerH - badgeH) / 2;
  ctx.fillStyle = stats.quorumMet ? '#059669' : '#b91c1c';
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${12 * s}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(quorumLabel, badgeX + badgeW / 2, badgeY + badgeH / 2);

  const summaryY = panelY + headerH + 16 * s;
  const summaryH = 68 * s;
  const innerPad = 20 * s;
  const boxGap = 12 * s;
  const colW = (panelW - innerPad * 2 - boxGap * 2) / 3;

  const summaryItems = [
    { label: 'PRÍTOMNÍ POSLANCI', value: `${stats.presentCount} / 9`, color: '#10b981', bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.45)' },
    { label: 'NEPRÍTOMNÍ', value: `${stats.absentCount} / 9`, color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.12)', border: 'rgba(244, 63, 94, 0.40)' },
    { label: 'CELKOVÝ POČET MANDÁTOV', value: '9 POSLANCOV', color: '#e2e8f0', bg: 'rgba(30, 41, 59, 0.7)', border: 'rgba(100, 116, 139, 0.4)' },
  ];

  summaryItems.forEach((item, idx) => {
    const bx = panelX + innerPad + idx * (colW + boxGap);
    ctx.fillStyle = item.bg;
    drawRoundedRect(ctx, bx, summaryY, colW, summaryH, 8 * s);
    ctx.fill();
    ctx.strokeStyle = item.border;
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 ${10.5 * s}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(item.label, bx + colW / 2, summaryY + 11 * s);

    ctx.fillStyle = item.color;
    ctx.font = `800 ${24 * s}px monospace`;
    ctx.fillText(item.value, bx + colW / 2, summaryY + 31 * s);
  });

  const gridTop = summaryY + summaryH + 16 * s;
  const gridH = panelY + panelH - gridTop - 18 * s;
  const cellW = (panelW - innerPad * 2 - boxGap * 2) / 3;
  const cellH = (gridH - boxGap * 2) / 3;

  for (let i = 0; i < 9; i++) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const cx = panelX + innerPad + col * (cellW + boxGap);
    const cy = gridTop + row * (cellH + boxGap);
    const councillor = session.councillors[i];
    const isPresent = session.useManualCounts ? i < stats.presentCount : councillor?.present ?? false;
    const displayName = session.useManualCounts
      ? `${i + 1}. Poslanec OZ`
      : councillor?.name || `Poslanec OZ ${i + 1}`;

    ctx.fillStyle = isPresent ? 'rgba(6, 78, 59, 0.55)' : 'rgba(30, 41, 59, 0.72)';
    drawRoundedRect(ctx, cx, cy, cellW, cellH, 8 * s);
    ctx.fill();
    ctx.strokeStyle = isPresent ? 'rgba(16, 185, 129, 0.55)' : 'rgba(71, 85, 105, 0.5)';
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();

    ctx.fillStyle = isPresent ? '#10b981' : '#475569';
    drawRoundedRect(ctx, cx + 10 * s, cy + (cellH - 28 * s) / 2, 28 * s, 28 * s, 6 * s);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${13 * s}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${i + 1}`, cx + 24 * s, cy + cellH / 2);

    ctx.fillStyle = isPresent ? '#ffffff' : '#94a3b8';
    ctx.font = `700 ${13 * s}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    let trimmedName = displayName;
    const maxNameW = cellW - 52 * s;
    while (ctx.measureText(trimmedName).width > maxNameW && trimmedName.length > 3) {
      trimmedName = `${trimmedName.slice(0, -2)}…`;
    }
    ctx.fillText(trimmedName, cx + 46 * s, cy + 12 * s);

    ctx.fillStyle = isPresent ? '#6ee7b7' : '#fda4af';
    ctx.font = `800 ${10.5 * s}px sans-serif`;
    ctx.fillText(isPresent ? 'PRÍTOMNÝ' : 'NEPRÍTOMNÝ', cx + 46 * s, cy + 32 * s);
  }
  ctx.restore();
}

export function drawOzVotingOverlay(ctx, width, height, session) {
  ctx.save();
  const stats = computeOzSessionStats(session);
  const s = Math.min(1.15, width / 1280);

  const panelW = Math.min(width - 40 * s, 980 * s);
  const panelH = Math.min(height - 140 * s, 430 * s);
  const panelX = (width - panelW) / 2;
  const panelY = Math.max(96 * s, (height - panelH) / 2 - 8 * s);

  ctx.fillStyle = 'rgba(9, 14, 28, 0.94)';
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 14 * s);
  ctx.fill();

  ctx.strokeStyle =
    stats.result === 'approved'
      ? 'rgba(16, 185, 129, 0.85)'
      : stats.result === 'rejected'
      ? 'rgba(244, 63, 94, 0.85)'
      : 'rgba(245, 158, 11, 0.85)';
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  const headerH = 66 * s;
  ctx.fillStyle = '#0f172a';
  drawRoundedRect(ctx, panelX, panelY, panelW, headerH, [14 * s, 14 * s, 0, 0]);
  ctx.fill();

  drawCrestVector(ctx, panelX + 18 * s, panelY + (headerH - 42 * s) / 2, 36 * s, 42 * s);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${19 * s}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('HLASOVANIE • OBECNÉ ZASTUPITEĽSTVO PLEŠIVEC', panelX + 66 * s, panelY + 13 * s);

  ctx.fillStyle = '#94a3b8';
  ctx.font = `600 ${12 * s}px sans-serif`;
  ctx.fillText(
    `Počet poslancov OZ: 9 · ${session.sessionDate || '18.11.2026'} · Verejný prehľad hlasovania`,
    panelX + 66 * s,
    panelY + 38 * s
  );

  const resText =
    stats.result === 'approved'
      ? 'NÁVRH SCHVÁLENÝ'
      : stats.result === 'rejected'
      ? 'NÁVRH NESCHVÁLENÝ'
      : 'PREBIEHA HLASOVANIE';
  const resBg =
    stats.result === 'approved'
      ? '#059669'
      : stats.result === 'rejected'
      ? '#be123c'
      : '#d97706';
  const resW = 200 * s;
  const resH = 34 * s;
  const resX = panelX + panelW - resW - 18 * s;
  const resY = panelY + (headerH - resH) / 2;

  ctx.fillStyle = resBg;
  drawRoundedRect(ctx, resX, resY, resW, resH, 6 * s);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${12 * s}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(resText, resX + resW / 2, resY + resH / 2);

  const padX = 20 * s;
  const agendaY = panelY + headerH + 14 * s;
  const agendaH = 66 * s;
  const innerW = panelW - padX * 2;

  ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
  drawRoundedRect(ctx, panelX + padX, agendaY, innerW, agendaH, 8 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.55)';
  ctx.lineWidth = 1.5 * s;
  ctx.stroke();

  const numBoxW = 92 * s;
  ctx.fillStyle = '#e11d48';
  drawRoundedRect(ctx, panelX + padX, agendaY, numBoxW, agendaH, [8 * s, 0, 0, 8 * s]);
  ctx.fill();

  ctx.fillStyle = '#fecdd3';
  ctx.font = `700 ${10 * s}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('BOD Č.', panelX + padX + numBoxW / 2, agendaY + 11 * s);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${26 * s}px monospace`;
  ctx.fillText(`${session.currentAgendaNumber}`, panelX + padX + numBoxW / 2, agendaY + 26 * s);

  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${15.5 * s}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const lines = wrapCanvasText(ctx, session.currentAgendaTitle || 'Bez názvu bodu', innerW - numBoxW - 28 * s);
  if (lines.length === 1) {
    ctx.fillText(lines[0], panelX + padX + numBoxW + 16 * s, agendaY + 22 * s);
  } else {
    ctx.fillText(lines[0], panelX + padX + numBoxW + 16 * s, agendaY + 10 * s);
    ctx.fillText(lines[1], panelX + padX + numBoxW + 16 * s, agendaY + 33 * s);
  }

  const metricsY = agendaY + agendaH + 14 * s;
  const metricsH = 86 * s;
  const mGap = 10 * s;
  const mW = (innerW - mGap * 4) / 5;

  const metrics = [
    { label: 'PRÍTOMNÍ', val: `${stats.presentCount} / 9`, color: '#38bdf8', bg: 'rgba(14, 165, 233, 0.14)', border: 'rgba(56, 189, 248, 0.45)' },
    { label: 'HLASOVALO', val: `${stats.votedCount}`, color: '#f8fafc', bg: 'rgba(51, 65, 85, 0.55)', border: 'rgba(148, 163, 184, 0.45)' },
    { label: 'ZA', val: `${stats.forCount}`, color: '#10b981', bg: 'rgba(16, 185, 129, 0.16)', border: 'rgba(16, 185, 129, 0.5)' },
    { label: 'PROTI', val: `${stats.againstCount}`, color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.15)', border: 'rgba(244, 63, 94, 0.5)' },
    { label: 'ZDRŽALO SA', val: `${stats.abstainCount}`, color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(251, 191, 36, 0.5)' },
  ];

  metrics.forEach((m, idx) => {
    const mx = panelX + padX + idx * (mW + mGap);
    ctx.fillStyle = m.bg;
    drawRoundedRect(ctx, mx, metricsY, mW, metricsH, 8 * s);
    ctx.fill();
    ctx.strokeStyle = m.border;
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = `800 ${11 * s}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.label, mx + mW / 2, metricsY + 12 * s);

    ctx.fillStyle = m.color;
    ctx.font = `800 ${32 * s}px monospace`;
    ctx.fillText(m.val, mx + mW / 2, metricsY + 34 * s);
  });

  const stripY = metricsY + metricsH + 14 * s;
  const stripH = panelY + panelH - stripY - 16 * s;
  const cGap = 8 * s;
  const cW = (innerW - cGap * 8) / 9;

  for (let i = 0; i < 9; i++) {
    const cx = panelX + padX + i * (cW + cGap);
    const councillor = session.councillors[i];
    const present = session.useManualCounts ? i < stats.presentCount : councillor?.present ?? false;
    const vote = councillor?.vote ?? 'none';

    let cellBg = 'rgba(30, 41, 59, 0.8)';
    let cellBorder = 'rgba(71, 85, 105, 0.5)';
    let voteLabel = 'NEHLAS.';
    let voteColor = '#94a3b8';

    if (!present) {
      cellBg = 'rgba(15, 23, 42, 0.65)';
      cellBorder = 'rgba(51, 65, 85, 0.4)';
      voteLabel = 'NEPRÍT.';
      voteColor = '#64748b';
    } else if (!session.useManualCounts) {
      if (vote === 'for') {
        cellBg = 'rgba(6, 95, 70, 0.72)';
        cellBorder = 'rgba(16, 185, 129, 0.65)';
        voteLabel = 'ZA';
        voteColor = '#6ee7b7';
      } else if (vote === 'against') {
        cellBg = 'rgba(136, 19, 55, 0.72)';
        cellBorder = 'rgba(244, 63, 94, 0.65)';
        voteLabel = 'PROTI';
        voteColor = '#fda4af';
      } else if (vote === 'abstain') {
        cellBg = 'rgba(120, 53, 15, 0.72)';
        cellBorder = 'rgba(251, 191, 36, 0.65)';
        voteLabel = 'ZDRŽAL';
        voteColor = '#fde68a';
      }
    } else {
      if (i < stats.forCount) {
        cellBg = 'rgba(6, 95, 70, 0.72)';
        cellBorder = 'rgba(16, 185, 129, 0.65)';
        voteLabel = 'ZA';
        voteColor = '#6ee7b7';
      } else if (i < stats.forCount + stats.againstCount) {
        cellBg = 'rgba(136, 19, 55, 0.72)';
        cellBorder = 'rgba(244, 63, 94, 0.65)';
        voteLabel = 'PROTI';
        voteColor = '#fda4af';
      } else if (i < stats.forCount + stats.againstCount + stats.abstainCount) {
        cellBg = 'rgba(120, 53, 15, 0.72)';
        cellBorder = 'rgba(251, 191, 36, 0.65)';
        voteLabel = 'ZDRŽAL';
        voteColor = '#fde68a';
      }
    }

    ctx.fillStyle = cellBg;
    drawRoundedRect(ctx, cx, stripY, cW, stripH, 6 * s);
    ctx.fill();
    ctx.strokeStyle = cellBorder;
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = `700 ${11 * s}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`#${i + 1}`, cx + cW / 2, stripY + 10 * s);

    ctx.fillStyle = voteColor;
    ctx.font = `800 ${10.5 * s}px sans-serif`;
    ctx.fillText(voteLabel, cx + cW / 2, stripY + Math.max(36 * s, stripH - 22 * s));
  }
  ctx.restore();
}

export function drawOzProgramOverlay(ctx, width, height, session) {
  ctx.save();
  const s = Math.min(1.15, width / 1280);
  const panelW = Math.min(width - 36 * s, 1040 * s);
  const panelH = Math.min(height - 130 * s, 470 * s);
  const panelX = (width - panelW) / 2;
  const panelY = Math.max(92 * s, (height - panelH) / 2 - 6 * s);

  ctx.fillStyle = 'rgba(9, 14, 28, 0.95)';
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 14 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.85)';
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  const headerH = 66 * s;
  const headerGrad = ctx.createLinearGradient(panelX, panelY, panelX + panelW, panelY + headerH);
  headerGrad.addColorStop(0, '#9f1239');
  headerGrad.addColorStop(0.6, '#be123c');
  headerGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = headerGrad;
  drawRoundedRect(ctx, panelX, panelY, panelW, headerH, [14 * s, 14 * s, 0, 0]);
  ctx.fill();

  drawCrestVector(ctx, panelX + 18 * s, panelY + (headerH - 42 * s) / 2, 36 * s, 42 * s);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${19 * s}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('PROGRAM ZASADNUTIA • OZ PLEŠIVEC', panelX + 66 * s, panelY + 12 * s);

  ctx.fillStyle = '#fecdd3';
  ctx.font = `600 ${12 * s}px sans-serif`;
  ctx.fillText(
    `${session.sessionTitle} · Informácia pre verejnosť`,
    panelX + 66 * s,
    panelY + 37 * s
  );

  const items = session.agendaItems || [];
  const padX = 18 * s;
  const listTop = panelY + headerH + 14 * s;
  const listH = panelY + panelH - listTop - 16 * s;
  const cols = 2;
  const colGap = 14 * s;
  const colW = (panelW - padX * 2 - colGap) / cols;
  const rowsPerCol = Math.ceil(items.length / cols);
  const rowGap = 7 * s;
  const rh = (listH - rowGap * Math.max(0, rowsPerCol - 1)) / Math.max(1, rowsPerCol);

  items.forEach((item, index) => {
    const colIdx = index < rowsPerCol ? 0 : 1;
    const rowIdx = index < rowsPerCol ? index : index - rowsPerCol;
    const rx = panelX + padX + colIdx * (colW + colGap);
    const ry = listTop + rowIdx * (rh + rowGap);
    const isActive = item.number === session.currentAgendaNumber;
    const snap = session.agendaVotes?.[item.number];
    const hasVotes = Boolean(snap && snap.votedCount > 0);

    ctx.fillStyle = isActive
      ? 'rgba(225, 29, 72, 0.24)'
      : hasVotes
      ? 'rgba(16, 185, 129, 0.12)'
      : 'rgba(30, 41, 59, 0.68)';
    drawRoundedRect(ctx, rx, ry, colW, rh, 7 * s);
    ctx.fill();

    ctx.strokeStyle = isActive
      ? 'rgba(244, 63, 94, 0.9)'
      : hasVotes
      ? 'rgba(16, 185, 129, 0.45)'
      : 'rgba(71, 85, 105, 0.45)';
    ctx.lineWidth = isActive ? 1.8 * s : 1 * s;
    ctx.stroke();

    const numSize = Math.min(28 * s, rh - 10 * s);
    ctx.fillStyle = isActive ? '#e11d48' : hasVotes ? '#059669' : '#334155';
    drawRoundedRect(ctx, rx + 8 * s, ry + (rh - numSize) / 2, numSize, numSize, 5 * s);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${12 * s}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${item.number}`, rx + 8 * s + numSize / 2, ry + rh / 2);

    ctx.fillStyle = isActive ? '#ffffff' : '#e2e8f0';
    ctx.font = `700 ${12 * s}px sans-serif`;
    ctx.textAlign = 'left';
    let t = item.title;
    const maxW = colW - (24 * s + numSize);
    while (ctx.measureText(t).width > maxW && t.length > 4) {
      t = `${t.slice(0, -2)}…`;
    }
    ctx.fillText(t, rx + 14 * s + numSize, ry + rh / 2);
  });
  ctx.restore();
}

export function drawRespondentLowerThird(ctx, width, height, name, role, topic, scale = 1.0) {
  ctx.save();
  const padX = 24 * scale;
  const boxY = height - 120 * scale;
  const boxW = Math.min(width - padX * 2, 540 * scale);
  const boxH = 68 * scale;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  drawRoundedRect(ctx, padX, boxY, boxW, boxH, 8 * scale);
  ctx.fill();

  ctx.fillStyle = '#e11d48';
  drawRoundedRect(ctx, padX, boxY, 8 * scale, boxH, [8 * scale, 0, 0, 8 * scale]);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${20 * scale}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText((name || '').toUpperCase(), padX + 22 * scale, boxY + 10 * scale);

  ctx.fillStyle = '#f43f5e';
  ctx.font = `700 ${12 * scale}px sans-serif`;
  ctx.fillText(role || '', padX + 22 * scale, boxY + 35 * scale);

  if (topic && topic.trim().length > 0) {
    const topicY = boxY + boxH + 6 * scale;
    const topicW = Math.min(width - padX * 2, 480 * scale);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    drawRoundedRect(ctx, padX, topicY, topicW, 26 * scale, 4 * scale);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = `600 ${11 * scale}px sans-serif`;
    ctx.fillText(`TÉMA: ${topic}`, padX + 14 * scale, topicY + 6 * scale);
  }
  ctx.restore();
}

let cachedTickerKey = '';
let cachedTickerTextW = 400;

export function drawNewsTicker(ctx, width, height, text, offset = 0, scale = 1.0) {
  ctx.save();
  const tickerH = 32 * scale;
  const y = height - tickerH;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
  ctx.fillRect(0, y, width, tickerH);

  const badgeW = 112 * scale;
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(0, y, badgeW, tickerH);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${12 * scale}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('OZ PLEŠIVEC', 12 * scale, y + tickerH / 2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(badgeW + 12 * scale, y, width - badgeW - 12 * scale, tickerH);
  ctx.clip();

  ctx.fillStyle = '#f8fafc';
  const tickerFont = `600 ${12 * scale}px sans-serif`;
  ctx.font = tickerFont;

  const key = `${tickerFont}|${text}`;
  if (key !== cachedTickerKey) {
    cachedTickerKey = key;
    cachedTickerTextW = Math.max(80, ctx.measureText(text).width + 60 * scale);
  }
  const textW = cachedTickerTextW;
  const startX = badgeW + 16 * scale - (offset % textW);

  ctx.fillText(text, startX, y + tickerH / 2);
  ctx.fillText(text, startX + textW, y + tickerH / 2);
  ctx.restore();
  ctx.restore();
}

export function drawVirtualStudio(ctx, width, height) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#090d16');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const panelW = width * 0.7;
  const panelH = height * 0.38;
  const panelX = (width - panelW) / 2;
  const panelY = height * 0.16;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = '#e11d48';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OBECNÉ ZASTUPITEĽSTVO PLEŠIVEC', width / 2, panelY + panelH * 0.35);

  ctx.fillStyle = '#e11d48';
  ctx.font = '700 14px sans-serif';
  ctx.fillText('TV PL PLEŠIVEC SK • OFICIÁLNY PRENOS Z ROKOVANIA OZ', width / 2, panelY + panelH * 0.65);

  const deskGrad = ctx.createLinearGradient(0, height * 0.65, 0, height);
  deskGrad.addColorStop(0, '#1e293b');
  deskGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = deskGrad;
  ctx.beginPath();
  ctx.ellipse(width / 2, height * 0.88, width * 0.45, height * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px sans-serif';
  ctx.fillText('TV PL • OZ PLEŠIVEC SK', width / 2, height * 0.78);
  ctx.restore();
}

export function drawTestPattern(ctx, width, height) {
  ctx.save();
  const colors = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
  const colW = width / colors.length;
  const barH = height * 0.75;

  colors.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.fillRect(idx * colW, 0, colW + 1, barH);
  });

  ctx.fillStyle = '#00214c';
  ctx.fillRect(0, barH, width * 0.17, height - barH);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(width * 0.17, barH, width * 0.17, height - barH);
  ctx.fillStyle = '#32006a';
  ctx.fillRect(width * 0.34, barH, width * 0.17, height - barH);
  ctx.fillStyle = '#000000';
  ctx.fillRect(width * 0.51, barH, width * 0.49, height - barH);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillRect(width / 2 - 180, height / 2 - 35, 360, 70);
  ctx.strokeStyle = '#e11d48';
  ctx.lineWidth = 2;
  ctx.strokeRect(width / 2 - 180, height / 2 - 35, 360, 70);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TV PL • OZ PLEŠIVEC SK', width / 2, height / 2 - 6);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '12px monospace';
  ctx.fillText('SMPTE COLOR BARS • 1080p 60FPS', width / 2, height / 2 + 18);
  ctx.restore();
}

export function renderBroadcastFrame(ctx, w, h, state, refs, tickerOffset) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  const {
    source,
    mirrorSelfie,
    watermarks,
    ozSession,
    respondent,
    showTicker,
    tickerText,
  } = state;

  if (source === 'studio') {
    drawVirtualStudio(ctx, w, h);
  } else if (source === 'testpattern') {
    drawTestPattern(ctx, w, h);
  } else if (source === 'blackout') {
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, w, h);
  } else if (source === 'camera' && refs.cameraVideo && refs.cameraVideo.readyState >= 2) {
    const vid = refs.cameraVideo;
    const vw = vid.videoWidth || w;
    const vh = vid.videoHeight || h;
    const scale = Math.max(w / vw, h / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;
    ctx.save();
    if (mirrorSelfie) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(vid, dx, dy, dw, dh);
    ctx.restore();
  } else if (source === 'disk_video') {
    if (refs.diskVideo && refs.diskVideo.readyState >= 2) {
      const vid = refs.diskVideo;
      const vw = vid.videoWidth || w;
      const vh = vid.videoHeight || h;
      const scale = Math.min(w / vw, h / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(vid, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      drawVirtualStudio(ctx, w, h);
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
      ctx.fillRect(w / 2 - 220, h / 2 - 26, 440, 52);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('NAČÍTAVAM VIDEO ZO SÚBORU...', w / 2, h / 2);
      ctx.restore();
    }
  } else {
    drawVirtualStudio(ctx, w, h);
  }

  if (watermarks.showTvLogo) {
    drawTvPlLogo(ctx, 22, 18, watermarks.tvLogoScale, watermarks.opacity);
  }
  if (watermarks.showMunicipalCrest) {
    const crestW = 64 * watermarks.municipalCrestScale;
    drawPlesivecCrest(ctx, w - crestW - 22, 18, watermarks.municipalCrestScale, watermarks.opacity);
  }

  if (ozSession.overlayMode === 'presentation') {
    drawOzPresentationOverlay(ctx, w, h, ozSession);
  } else if (ozSession.overlayMode === 'voting') {
    drawOzVotingOverlay(ctx, w, h, ozSession);
  } else if (ozSession.overlayMode === 'program') {
    drawOzProgramOverlay(ctx, w, h, ozSession);
  }

  if (respondent.active) {
    drawRespondentLowerThird(
      ctx,
      w,
      h,
      respondent.name,
      respondent.role,
      respondent.topic,
      1.0
    );
  }

  if (showTicker && tickerText.trim().length > 0) {
    drawNewsTicker(ctx, w, h, tickerText, tickerOffset, 1.0);
  }
}
