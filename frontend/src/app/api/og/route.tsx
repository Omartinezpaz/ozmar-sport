import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

// Font loading logic can be added here if needed, but standard sans-serif is used for speed.

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Core parameters
    const type = searchParams.get('type') || 'match'; // match, league, team, blog, general
    const title = searchParams.get('title') || 'OZMAR SPORT';
    const subtitle = searchParams.get('subtitle') || 'AI HYBRID PREDICTION ENGINE';
    const locale = searchParams.get('locale') || 'es';
    
    // Match specific
    const homeName = searchParams.get('home');
    const awayName = searchParams.get('away');
    const homeLogo = searchParams.get('homeLogo');
    const awayLogo = searchParams.get('awayLogo');
    const score = searchParams.get('score'); // e.g. "2 - 1"
    const prob = searchParams.get('prob'); // e.g. "78"
    const prediction = searchParams.get('prediction'); // e.g. "Gana Local"
    
    // League/Team specific
    const logo = searchParams.get('logo');
    const rank = searchParams.get('rank'); // e.g. "#1"
    
    // Aesthetic Tokens
    const colors = {
      bg: '#080d12',
      accent: '#10b981', // Emerald
      secondary: '#94a3b8', // Slate-400
      ai: 'linear-gradient(to right, #8b5cf6, #6366f1)', // Violet to Indigo
      card: 'rgba(30, 41, 59, 0.5)', // Slate-800 semi-transparent
    };

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.bg,
            backgroundImage: `radial-gradient(circle at 0% 0%, rgba(16, 185, 129, 0.15) 0%, transparent 50%), 
                              radial-gradient(circle at 100% 100%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)`,
            color: 'white',
            fontFamily: 'sans-serif',
            position: 'relative',
            padding: '60px',
          }}
        >
          {/* Elite Grid Pattern Overlay */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.05,
              backgroundImage: `linear-gradient(${colors.accent} 1px, transparent 1px), linear-gradient(90deg, ${colors.accent} 1px, transparent 1px)`,
              backgroundSize: '30px 30px',
            }}
          />

          {/* Top Header Section */}
          <div
            style={{
              position: 'absolute',
              top: '40px',
              left: '60px',
              right: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  width: '4px',
                  height: '32px',
                  backgroundColor: colors.accent,
                  marginRight: '12px',
                  borderRadius: '2px',
                }}
              />
              <span style={{ fontSize: '24px', fontWeight: '900', letterSpacing: '-0.02em' }}>
                OZMAR<span style={{ color: colors.accent }}>SPORT</span>
              </span>
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              backgroundColor: 'rgba(255,255,255,0.05)',
              padding: '6px 16px',
              borderRadius: '100px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{ width: '6px', height: '6px', backgroundColor: colors.accent, borderRadius: '50%' }} />
              <span style={{ fontSize: '12px', fontWeight: '800', color: colors.secondary, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                {type === 'match' ? 'Live_Prediction_Engine' : 'Elite_Intelligence'}
              </span>
            </div>
          </div>

          {/* Main Content Area */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              marginTop: '40px',
            }}
          >
            {type === 'match' && homeName && awayName ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '60px', marginBottom: '40px' }}>
                  {/* Home Team */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '280px' }}>
                    <div style={{ 
                      width: '180px', 
                      height: '180px', 
                      backgroundColor: colors.card, 
                      borderRadius: '32px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      border: '1px solid rgba(255,255,255,0.1)',
                      marginBottom: '24px',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
                    }}>
                      {homeLogo ? (
                        <img src={homeLogo} width="120" height="120" style={{ objectFit: 'contain' }} alt="Home Team Logo" />
                      ) : (
                        <div style={{ fontSize: '80px', fontWeight: '900', color: 'rgba(255,255,255,0.1)' }}>{homeName[0]}</div>
                      )}
                    </div>
                    <div style={{ fontSize: '32px', fontWeight: '900', textAlign: 'center', textTransform: 'uppercase', lineHeight: 1.1 }}>{homeName}</div>
                  </div>

                  {/* VS / Score Section */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    {score ? (
                      <div style={{ fontSize: '100px', fontWeight: '900', letterSpacing: '-0.05em', color: 'white' }}>{score}</div>
                    ) : (
                      <div style={{ 
                        fontSize: '40px', 
                        fontWeight: '900', 
                        color: colors.accent,
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: `2px solid ${colors.accent}`,
                        boxShadow: `0 0 30px ${colors.accent}44`
                      }}>VS</div>
                    )}
                  </div>

                  {/* Away Team */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '280px' }}>
                    <div style={{ 
                      width: '180px', 
                      height: '180px', 
                      backgroundColor: colors.card, 
                      borderRadius: '32px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      border: '1px solid rgba(255,255,255,0.1)',
                      marginBottom: '24px',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
                    }}>
                      {awayLogo ? (
                        <img src={awayLogo} width="120" height="120" style={{ objectFit: 'contain' }} alt="Away Team Logo" />
                      ) : (
                        <div style={{ fontSize: '80px', fontWeight: '900', color: 'rgba(255,255,255,0.1)' }}>{awayName[0]}</div>
                      )}
                    </div>
                    <div style={{ fontSize: '32px', fontWeight: '900', textAlign: 'center', textTransform: 'uppercase', lineHeight: 1.1 }}>{awayName}</div>
                  </div>
                </div>

                {prediction && (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '16px',
                    background: colors.ai,
                    padding: '12px 32px',
                    borderRadius: '16px',
                    boxShadow: '0 10px 30px rgba(139, 92, 246, 0.3)',
                  }}>
                    <span style={{ fontSize: '24px', fontWeight: '900', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      PICK: {prediction}
                    </span>
                    {prob && (
                      <div style={{ height: '24px', width: '2px', backgroundColor: 'rgba(255,255,255,0.3)' }} />
                    )}
                    {prob && (
                      <span style={{ fontSize: '24px', fontWeight: '900', color: 'white' }}>{prob}%</span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                {logo && (
                  <div style={{ 
                    width: '160px', 
                    height: '160px', 
                    backgroundColor: colors.card, 
                    borderRadius: '40px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    border: '1px solid rgba(255,255,255,0.1)',
                    marginBottom: '40px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
                  }}>
                    <img src={logo} width="110" height="110" style={{ objectFit: 'contain' }} alt="Entity Logo" />

                  </div>
                )}
                
                <div style={{ 
                  fontSize: '84px', 
                  fontWeight: '900', 
                  textAlign: 'center', 
                  maxWidth: '1000px', 
                  lineHeight: 1.1,
                  marginBottom: '24px',
                  textTransform: 'uppercase',
                  letterSpacing: '-0.02em',
                }}>
                  {title}
                </div>
                
                <div style={{ 
                  fontSize: '24px', 
                  fontWeight: '800', 
                  color: colors.accent, 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.3em',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  padding: '10px 24px',
                  borderRadius: '8px',
                  border: `1px solid ${colors.accent}44`
                }}>
                  {subtitle}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Branding & Stats */}
          <div
            style={{
              position: 'absolute',
              bottom: '50px',
              left: '60px',
              right: '60px',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', color: colors.secondary, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                Plataforma_Oficial
              </span>
              <span style={{ fontSize: '24px', fontWeight: '800' }}>ozmar-sports.com</span>
            </div>

            {rank && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontSize: '14px', color: colors.secondary, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                  Ranking_Mundial
                </span>
                <span style={{ fontSize: '48px', fontWeight: '900', color: colors.accent, lineHeight: 1 }}>{rank}</span>
              </div>
            )}
          </div>

          {/* Decorative Edge Glows */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '4px', background: `linear-gradient(90deg, transparent, ${colors.accent}, transparent)` }} />
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    console.error(`OG Generation Error: ${e.message}`);
    return new Response(`Failed to generate the image`, { status: 500 });
  }
}

