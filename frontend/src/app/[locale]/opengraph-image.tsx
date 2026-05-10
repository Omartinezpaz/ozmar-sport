import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';

export const runtime = 'edge';

export const alt = 'Ozmar Sport - AI Powered Sports Analysis';
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function Image({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'common' });

  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(to bottom right, #080d12, #0f172a)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background Accents */}
        <div
          style={{
            position: 'absolute',
            top: '-200px',
            right: '-200px',
            width: '600px',
            height: '600px',
            background: 'rgba(29, 158, 117, 0.05)',
            borderRadius: '50%',
            filter: 'blur(100px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-200px',
            left: '-200px',
            width: '600px',
            height: '600px',
            background: 'rgba(59, 130, 246, 0.03)',
            borderRadius: '50%',
            filter: 'blur(100px)',
          }}
        />

        {/* Logo / Brand */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            marginBottom: '40px',
          }}
        >
          <div
            style={{
              width: '80px',
              height: '80px',
              background: '#1d9e75',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#080d12',
              fontSize: '48px',
              fontWeight: '900',
            }}
          >
            Z
          </div>
          <div
            style={{
              fontSize: '84px',
              fontWeight: '900',
              color: 'white',
              letterSpacing: '-0.05em',
              display: 'flex',
            }}
          >
            OZMAR<span style={{ color: '#1d9e75' }}>SPORT</span>
          </div>
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: '32px',
            fontWeight: '600',
            color: '#94a3b8',
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            marginBottom: '60px',
          }}
        >
          {t('app.tagline')}
        </div>

        {/* Badge */}
        <div
          style={{
            background: 'rgba(29, 158, 117, 0.1)',
            border: '1px solid rgba(29, 158, 117, 0.2)',
            padding: '12px 32px',
            borderRadius: '100px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '12px',
              height: '12px',
              background: '#1d9e75',
              borderRadius: '50%',
            }}
          />
          <div
            style={{
              fontSize: '18px',
              fontWeight: '800',
              color: '#1d9e75',
              letterSpacing: '0.1em',
            }}
          >
            AI_POWERED_PREDICTIONS_v5.0
          </div>
        </div>

        {/* Footer info */}
        <div
           style={{
             position: 'absolute',
             bottom: '40px',
             width: '100%',
             display: 'flex',
             justifyContent: 'center',
             gap: '40px',
             fontSize: '14px',
             fontWeight: '700',
             color: '#475569',
             textTransform: 'uppercase',
             letterSpacing: '0.1em',
           }}
        >
          <span>Value Bets</span>
          <span>•</span>
          <span>Hybrid Engine</span>
          <span>•</span>
          <span>Bankroll Management</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
