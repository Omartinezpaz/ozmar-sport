import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

async function getLeagueData(slug: string) {
  const backendUrl = process.env.BACKEND_INTERNAL_URL || 'http://backend:8000';
  try {
    const res = await fetch(`${backendUrl}/api/v1/competitions`);
    if (!res.ok) return null;
    const json = await res.json();
    const competitions = json.data;
    
    return competitions.find((c: any) => 
      c.slug === slug || 
      c.id.toString() === slug
    );
  } catch (err) {
    console.error("Error fetching competition for OG:", err);
    return null;
  }
}

export default async function Image({ params }: { params: { slug: string; locale: string } }) {
  const competition = await getLeagueData(params.slug);
  
  const leagueName = competition?.name || 'Competición';
  const countryName = competition?.country?.name || 'Internacional';

  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(to bottom right, #080d12, #1e293b)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          padding: '80px',
        }}
      >
        {/* Background Accents */}
        <div
          style={{
            position: 'absolute',
            top: '-100px',
            right: '-100px',
            width: '400px',
            height: '400px',
            background: 'rgba(29, 158, 117, 0.1)',
            borderRadius: '50%',
            filter: 'blur(80px)',
          }}
        />

        {/* Competition Badge */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '32px',
          }}
        >
          {competition?.logo_url ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={competition.logo_url}
                alt={leagueName}
                style={{
                  width: '180px',
                  height: '180px',
                  objectFit: 'contain',
                }}
              />
            </>
          ) : (
             <div style={{ fontSize: '120px' }}>🏆</div>
          )}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                fontSize: '20px',
                fontWeight: '900',
                color: '#1d9e75',
                textTransform: 'uppercase',
                letterSpacing: '0.4em',
              }}
            >
              {countryName}
            </div>
            <div
              style={{
                fontSize: '84px',
                fontWeight: '900',
                color: 'white',
                textAlign: 'center',
                textTransform: 'uppercase',
                lineHeight: '1',
              }}
            >
              {leagueName}
            </div>
          </div>
        </div>

        {/* Footer Brand */}
        <div
          style={{
            position: 'absolute',
            bottom: '60px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              background: '#1d9e75',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#080d12',
              fontSize: '24px',
              fontWeight: '900',
            }}
          >
            Z
          </div>
          <div
            style={{
              fontSize: '32px',
              fontWeight: '900',
              color: 'white',
              letterSpacing: '-0.02em',
            }}
          >
            OZMAR<span style={{ color: '#1d9e75' }}>SPORT</span>
          </div>
        </div>

        <div
           style={{
             position: 'absolute',
             bottom: '60px',
             right: '80px',
             fontSize: '14px',
             fontWeight: '700',
             color: '#64748b',
             textTransform: 'uppercase',
             letterSpacing: '0.2em',
           }}
        >
          AI_ANALYTICS_V5
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
