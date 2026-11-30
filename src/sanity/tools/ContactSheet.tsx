'use client';

/**
 * Studio tool "Bảng liên hệ": every /collaborate inquiry as one spreadsheet.
 * Search, filter by status / topic, sort by any column, change status inline, open the document, export CSV.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useClient } from 'sanity';
import { useRouter } from 'sanity/router';
import { Box, Button, Card, Flex, Select, Text, TextInput } from '@sanity/ui';

type Row = { _id: string; email?: string; facebookUrl?: string; topic?: string; note?: string; language?: string; submittedAt?: string; status?: string };
type Key = 'submittedAt' | 'email' | 'topic' | 'status' | 'language';

const TOPIC: Record<string, string> = { photography: 'Nhiếp ảnh', brand: 'Thương hiệu / Truyền thông', youth: 'Thanh niên & Quốc tế', academic: 'NCKH & Học thuật', other: 'Khác' };
const STATUS: Record<string, string> = { moi: 'Mới', daTraLoi: 'Đã trả lời', luuTru: 'Lưu trữ' };
const QUERY = `*[_type == "loiMoiHopTac"] | order(submittedAt desc) { _id, email, facebookUrl, topic, note, language, submittedAt, status }`;

const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' }) : '-');
const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

const th: React.CSSProperties = { position: 'sticky', top: 0, zIndex: 1, background: 'var(--card-bg-color)', textAlign: 'left', padding: '10px 12px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', borderBottom: '1px solid var(--card-border-color)', cursor: 'pointer', userSelect: 'none' };
const td: React.CSSProperties = { padding: '9px 12px', fontSize: 13, verticalAlign: 'top', borderBottom: '1px solid var(--card-border-color)' };

export function ContactSheet() {
  const client = useClient({ apiVersion: '2026-11-01' });
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [topic, setTopic] = useState('all');
  const [sort, setSort] = useState<{ k: Key; dir: 1 | -1 }>({ k: 'submittedAt', dir: -1 });

  const load = useCallback(async () => {
    setLoading(true);
    const r = await client.fetch<Row[]>(QUERY, {}, { perspective: 'raw' });
    // drafts and published copies share one row: keep the draft (newest edit)
    const byId = new Map<string, Row>();
    for (const x of r) {
      const id = x._id.replace(/^drafts\./, '');
      if (!byId.has(id) || x._id.startsWith('drafts.')) byId.set(id, { ...x, _id: id });
    }
    setRows([...byId.values()]);
    setLoading(false);
  }, [client]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    const sub = client.listen(QUERY).subscribe(() => void load());
    return () => { clearTimeout(t); sub.unsubscribe(); };
  }, [client, load]);

  const view = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows
      .filter((r) => (status === 'all' ? true : (r.status ?? 'moi') === status))
      .filter((r) => (topic === 'all' ? true : (r.topic ?? 'other') === topic))
      .filter((r) => !s || [r.email, r.facebookUrl, r.note].some((v) => v?.toLowerCase().includes(s)))
      .sort((a, b) => String(a[sort.k] ?? '').localeCompare(String(b[sort.k] ?? '')) * sort.dir);
  }, [rows, q, status, topic, sort]);

  const setRowStatus = async (id: string, v: string) => {
    setRows((rs) => rs.map((r) => (r._id === id ? { ...r, status: v } : r)));
    await client.patch(id).set({ status: v }).commit();
  };

  const exportCsv = () => {
    const head = ['Gửi lúc', 'Email', 'Facebook', 'Chủ đề', 'Ghi chú', 'Ngôn ngữ', 'Trạng thái'];
    const body = view.map((r) => [fmt(r.submittedAt), r.email, r.facebookUrl, TOPIC[r.topic ?? 'other'] ?? r.topic, r.note, (r.language ?? '').toUpperCase(), STATUS[r.status ?? 'moi']].map(csvCell).join(','));
    const blob = new Blob(['﻿' + [head.map(csvCell).join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `lien-he-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const head = (k: Key, label: string) => (
    <th style={th} onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : 1 }))}>
      {label} {sort.k === k ? (sort.dir === 1 ? '↑' : '↓') : ''}
    </th>
  );
  const counts = useMemo(() => ({ all: rows.length, moi: rows.filter((r) => (r.status ?? 'moi') === 'moi').length }), [rows]);

  return (
    <Card height="fill" overflow="auto" padding={4}>
      <Flex direction="column" gap={4}>
        <Flex align="center" gap={3} wrap="wrap">
          <Box flex={1}>
            <Text size={3} weight="semibold">Bảng liên hệ</Text>
            <Box paddingTop={2}><Text size={1} muted>{counts.all} lời mời · {counts.moi} chưa trả lời · cập nhật trực tiếp</Text></Box>
          </Box>
          <Button text="Tải CSV (Excel / Google Sheets)" mode="ghost" onClick={exportCsv} disabled={!view.length} />
          <Button text="Làm mới" mode="bleed" onClick={() => void load()} />
        </Flex>
        <Flex gap={2} wrap="wrap">
          <Box flex={1} style={{ minWidth: 220 }}><TextInput placeholder="Tìm email, Facebook, ghi chú..." value={q} onChange={(e) => setQ(e.currentTarget.value)} /></Box>
          <Select value={status} onChange={(e) => setStatus(e.currentTarget.value)} style={{ minWidth: 160 }}>
            <option value="all">Mọi trạng thái</option>
            {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <Select value={topic} onChange={(e) => setTopic(e.currentTarget.value)} style={{ minWidth: 200 }}>
            <option value="all">Mọi chủ đề</option>
            {Object.entries(TOPIC).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Flex>
        <Card radius={2} border overflow="auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {head('submittedAt', 'Gửi lúc')}
                {head('email', 'Email')}
                <th style={{ ...th, cursor: 'default' }}>Facebook</th>
                {head('topic', 'Chủ đề')}
                <th style={{ ...th, cursor: 'default' }}>Ghi chú</th>
                {head('language', 'NN')}
                {head('status', 'Trạng thái')}
                <th style={{ ...th, cursor: 'default' }} />
              </tr>
            </thead>
            <tbody>
              {view.map((r) => (
                <tr key={r._id} style={{ background: (r.status ?? 'moi') === 'moi' ? 'color-mix(in srgb, var(--card-bg-color) 92%, #38bdf8)' : undefined }}>
                  <td style={{ ...td, whiteSpace: 'nowrap' }}>{fmt(r.submittedAt)}</td>
                  <td style={td}><a href={`mailto:${r.email}`}>{r.email}</a></td>
                  <td style={{ ...td, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.facebookUrl ? <a href={r.facebookUrl} target="_blank" rel="noreferrer">{r.facebookUrl.replace(/^https?:\/\/(www\.)?/, '')}</a> : '-'}</td>
                  <td style={{ ...td, whiteSpace: 'nowrap' }}>{TOPIC[r.topic ?? 'other'] ?? r.topic}</td>
                  <td style={{ ...td, minWidth: 220 }}>{r.note || '-'}</td>
                  <td style={td}>{(r.language ?? '').toUpperCase()}</td>
                  <td style={td}>
                    <select value={r.status ?? 'moi'} onChange={(e) => void setRowStatus(r._id, e.currentTarget.value)} style={{ font: 'inherit', padding: '4px 6px', borderRadius: 6 }}>
                      {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </td>
                  <td style={td}><Button text="Mở" mode="bleed" fontSize={1} padding={2} onClick={() => router.navigateIntent('edit', { id: r._id, type: 'loiMoiHopTac' })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !view.length && <Box padding={5}><Text align="center" muted>{rows.length ? 'Không có lời mời khớp bộ lọc.' : 'Chưa có lời mời nào. Khi khách gửi form /collaborate, họ sẽ hiện ở đây.'}</Text></Box>}
          {loading && <Box padding={5}><Text align="center" muted>Đang tải...</Text></Box>}
        </Card>
      </Flex>
    </Card>
  );
}
