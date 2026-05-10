import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

async function getTeamData(slug: string) {
  const backendUrl = process.env.BACKEND_INTERNAL_URL || 'http://backend:8000';
  try {
    const res = await fetch(`${backendUrl}/api/v1/teams/${slug}`);
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch (err) {
    console.error("Error fetching team for OG:", err);
    return null;
  }
}

export default async function Image({ params }: { params: { slug: string; locale: string } }) {
  const team = await getTeamData(params.slug);
  
  const teamName = team?.name || 'Equipo';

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
          padding: '80px',
        }}
      >
        {/* Background Accents */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            left: '-50px',
            width: '300px',
            height: '300px',
            background: 'rgba(29, 158, 117, 0.08)',
            borderRadius: '50%',
            filter: 'blur(60px)',
          }}
        />

        {/* Team Logo / Name */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '40px',
          }}
        >
          {team?.logo_url ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={team.logo_url}
                alt={teamName}
                style={{
                  width: '220px',
                  height: '220px',
                  objectFit: 'contain',
                }}
              />
            </>
          ) : (
             <div style={{ fontSize: '140px' }}>⚽</div>
          )}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <div
              style={{
                fontSize: '96px',
                fontWeight: '900',
                color: 'white',
                textAlign: 'center',
                textTransform: 'uppercase',
                lineHeight: '0.9',
                letterSpacing: '-0.04em',
              }}
            >
              {teamName}
            </div>
            <div
              style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#1d9e75',
                textTransform: 'uppercase',
                letterSpacing: '0.5em',
              }}
            >
              PERFORMANCE_REPORT
            </div>
          </div>
        </div>

        {/* Footer Brand */}
        <div
          style={{
            position: 'absolute',
            bottom: '60px',
            left: '80px',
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
             background: 'rgba(29, 158, 117, 0.1)',
             padding: '8px 20px',
             borderRadius: '8px',
             fontSize: '14px',
             fontWeight: '800',
             color: '#1d9e75',
             textTransform: 'uppercase',
             letterSpacing: '0.1em',
           }}
        >
          HYBRID_ENGINE_SYNC
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
