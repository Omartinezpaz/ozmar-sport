import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    // En producción: fetch de datos del partido por ID
    const homeTeam = 'Real Madrid';
    const awayTeam = 'Barcelona';
    const odds = '1.85';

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
            backgroundColor: '#020617',
            backgroundImage: 'radial-gradient(circle at 25% 25%, #1e293b 0%, transparent 50%), radial-gradient(circle at 75% 75%, #064e3b 0%, transparent 50%)',
            color: 'white',
            fontFamily: 'sans-serif',
            padding: '40px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
             <span style={{ fontSize: '24px', color: '#10b981', fontWeight: 'bold' }}>OZMAR SPORTS</span>
             <span style={{ fontSize: '24px', marginLeft: '10px', color: '#94a3b8' }}>· PREDICCIÓN IA</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '80%', marginBottom: '40px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
               <div style={{ width: '80px', height: '80px', backgroundColor: '#1e293b', borderRadius: '50%', marginBottom: '10px' }} />
               <span style={{ fontSize: '32px', fontWeight: 'bold' }}>{homeTeam}</span>
            </div>
            <span style={{ fontSize: '48px', color: '#475569' }}>VS</span>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
               <div style={{ width: '80px', height: '80px', backgroundColor: '#1e293b', borderRadius: '50%', marginBottom: '10px' }} />
               <span style={{ fontSize: '32px', fontWeight: 'bold' }}>{awayTeam}</span>
            </div>
          </div>

          <div style={{ display: 'flex', backgroundColor: '#10b981', padding: '15px 30px', borderRadius: '15px shadow-2xl' }}>
             <span style={{ fontSize: '36px', fontWeight: 'bold' }}>PICK: GANA LOCAL @{odds}</span>
          </div>
          
          <div style={{ marginTop: '20px', fontSize: '20px', color: '#94a3b8' }}>
            ozmar-sports.com/match/{id}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    return new Response(`Failed to generate image`, { status: 500 });
  }
}
