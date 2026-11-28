import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #4c0519 0%, #7f1d1d 50%, #1c1917 100%)',
          color: '#fef3c7',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 140, marginBottom: 24 }}>🎁</div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            textAlign: 'center',
          }}
        >
          Calendario dell&apos;Avvento
        </div>
        <div
          style={{
            fontSize: 30,
            color: '#fcd34d',
            marginTop: 16,
          }}
        >
          Apri una sorpresa ogni giorno ✨
        </div>
      </div>
    ),
    { ...size }
  );
}
