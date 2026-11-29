import { ImageResponse } from 'next/og';

export const alt = 'Brian. - Nguyễn Nhật Minh, visual storyteller and International Economics student';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Social card in the Nocturnal Steel palette. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'radial-gradient(60% 70% at 78% 30%, rgba(56,189,248,0.18), rgba(7,13,20,0) 70%), linear-gradient(160deg, #04070D 0%, #070D14 60%, #04070D 100%)',
          color: '#F4F7FA',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, letterSpacing: 4, color: '#8FA3B8', fontFamily: 'sans-serif' }}>
          <span>(00) PORTFOLIO 2026</span>
          <span>@_WANDERGRAPH_</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 168, lineHeight: 1, letterSpacing: -4 }}>
            Brian<span style={{ color: '#8FA3B8' }}>.</span>
          </div>
          <div style={{ fontSize: 44, fontStyle: 'italic', color: '#B8CEE0', marginTop: 12 }}>Nguyen Nhat Minh</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontFamily: 'sans-serif' }}>
          <span style={{ fontSize: 26, color: '#E2EDF5' }}>Analytical Mind x Visual Storytelling</span>
          <span style={{ display: 'flex', height: 1, width: 220, background: 'rgba(255,255,255,0.25)' }} />
        </div>
      </div>
    ),
    size,
  );
}
