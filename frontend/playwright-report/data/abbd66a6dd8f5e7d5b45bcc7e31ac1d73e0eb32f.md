# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: landing-flow.spec.ts >> 🎯 Landing Page - Flujo de Conversión >> ✅ LiveTicker contiene emojis deportivos
- Location: e2e\landing-flow.spec.ts:78:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.animate-marquee')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('.animate-marquee')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - main [ref=e2]:
    - main [ref=e4]:
      - generic [ref=e5]:
        - generic [ref=e6]:
          - generic [ref=e8]:
            - generic [ref=e9]:
              - img [ref=e10]
              - generic [ref=e12]: LIVE_FEED
            - generic [ref=e14]:
              - generic [ref=e15]:
                - generic [ref=e16]: PL
                - generic [ref=e17]:
                  - generic [ref=e18]: ARS
                  - generic [ref=e19]: "2 : 1"
                  - generic [ref=e20]: MCI
                - generic [ref=e23]: 82'
              - generic [ref=e24]:
                - generic [ref=e25]: LL
                - generic [ref=e26]:
                  - generic [ref=e27]: RMA
                  - generic [ref=e28]: "0 : 0"
                  - generic [ref=e29]: BAR
                - generic [ref=e32]: 12'
              - generic [ref=e33]:
                - generic [ref=e34]: SA
                - generic [ref=e35]:
                  - generic [ref=e36]: INT
                  - generic [ref=e37]: "1 : 1"
                  - generic [ref=e38]: JUV
              - generic [ref=e39]:
                - generic [ref=e40]: BL
                - generic [ref=e41]:
                  - generic [ref=e42]: BAY
                  - generic [ref=e43]: "3 : 0"
                  - generic [ref=e44]: DOR
                - generic [ref=e47]: 65'
              - generic [ref=e48]:
                - generic [ref=e49]: L1
                - generic [ref=e50]:
                  - generic [ref=e51]: PSG
                  - generic [ref=e52]: "2 : 0"
                  - generic [ref=e53]: MON
              - generic [ref=e54]:
                - generic [ref=e55]: PL
                - generic [ref=e56]:
                  - generic [ref=e57]: ARS
                  - generic [ref=e58]: "2 : 1"
                  - generic [ref=e59]: MCI
                - generic [ref=e62]: 82'
              - generic [ref=e63]:
                - generic [ref=e64]: LL
                - generic [ref=e65]:
                  - generic [ref=e66]: RMA
                  - generic [ref=e67]: "0 : 0"
                  - generic [ref=e68]: BAR
                - generic [ref=e71]: 12'
              - generic [ref=e72]:
                - generic [ref=e73]: SA
                - generic [ref=e74]:
                  - generic [ref=e75]: INT
                  - generic [ref=e76]: "1 : 1"
                  - generic [ref=e77]: JUV
              - generic [ref=e78]:
                - generic [ref=e79]: BL
                - generic [ref=e80]:
                  - generic [ref=e81]: BAY
                  - generic [ref=e82]: "3 : 0"
                  - generic [ref=e83]: DOR
                - generic [ref=e86]: 65'
              - generic [ref=e87]:
                - generic [ref=e88]: L1
                - generic [ref=e89]:
                  - generic [ref=e90]: PSG
                  - generic [ref=e91]: "2 : 0"
                  - generic [ref=e92]: MON
            - generic [ref=e94]:
              - generic [ref=e95]: SIGNAL_SYNC
              - generic [ref=e96]: OPERATIONAL
          - generic [ref=e98]:
            - link "OZMAR SPORT INSTITUTIONAL_ALPHA" [ref=e99] [cursor=pointer]:
              - /url: /es
              - img [ref=e101]
              - generic [ref=e103]:
                - heading "OZMAR SPORT" [level=1] [ref=e104]
                - generic [ref=e105]: INSTITUTIONAL_ALPHA
            - button [ref=e107] [cursor=pointer]:
              - img [ref=e108]
        - generic [ref=e113]:
          - generic [ref=e114]:
            - img "ALGORITMO_ALPHA_v5.0_LIVE" [ref=e116]
            - generic [ref=e120]:
              - generic [ref=e121]:
                - generic [ref=e122]: SYSTEM_UPDATE
                - generic [ref=e123]:
                  - img [ref=e124]
                  - text: SYSTEM SYNC ACTIVE
              - heading "ALGORITMO_ALPHA_v5.0_LIVE" [level=2] [ref=e126]:
                - generic [ref=e127]: ALGORITMO_ALPHA_v5.0_LIVE
              - paragraph [ref=e128]: NUESTRA RED NEURONAL HA SIDO ACTUALIZADA CON LOS ÚLTIMOS DATOS DE LA PREMIER LEAGUE. PRECISIÓN AUMENTADA EN UN 12.5% PARA EL TIER ELITE.
              - link "INICIAR_ANÁLISIS" [ref=e130] [cursor=pointer]:
                - /url: /dashboard/analytics
                - img [ref=e131]
                - text: INICIAR_ANÁLISIS
          - generic [ref=e134]:
            - generic [ref=e135]:
              - button [ref=e136] [cursor=pointer]:
                - img [ref=e137]
              - button [ref=e139] [cursor=pointer]:
                - img [ref=e140]
            - generic [ref=e142]:
              - generic [ref=e143]: "01"
              - generic [ref=e144]:
                - button [ref=e145] [cursor=pointer]
                - button [ref=e146] [cursor=pointer]
              - generic [ref=e147]: "02"
        - generic [ref=e148]:
          - 'heading "Ozmar Sport: La Plataforma Elite de Análisis Deportivo e Inteligencia Artificial" [level=1] [ref=e149]'
          - generic [ref=e150]:
            - generic [ref=e151]:
              - generic [ref=e153]:
                - img [ref=e155]
                - generic [ref=e157]: ALPHA_ENGINE_v5.0 — NEURAL_SPORTS_INTELLIGENCE
              - generic [ref=e158]:
                - heading "PRECISIÓN_EN CADA_MOVIMIENTO" [level=1] [ref=e159]:
                  - text: PRECISIÓN_EN
                  - text: CADA_MOVIMIENTO
                - paragraph [ref=e160]: INFRAESTRUCTURA DE DATOS ALPHA-GRADE PARA EL DOMINIO TOTAL DEL ANÁLISIS DEPORTIVO GLOBAL.
              - generic [ref=e161]:
                - link "INICIAR_OPERACIONES" [ref=e162] [cursor=pointer]:
                  - /url: /register
                  - text: INICIAR_OPERACIONES
                  - img [ref=e163]
                - generic [ref=e166]:
                  - generic [ref=e167]:
                    - generic [ref=e168]:
                      - img [ref=e169]
                      - generic [ref=e172]: 94.2%
                    - generic [ref=e173]: PRECISIÓN_ALPHA
                  - generic [ref=e174]:
                    - generic [ref=e175]:
                      - img [ref=e176]
                      - generic [ref=e178]: 2.5M+
                    - generic [ref=e179]: DATOS_X_SEGUNDO
            - generic:
              - generic:
                - generic: "GLOBAL_TERMINAL_SINCRO_OK: 51.5074° N, 0.1278° W"
              - generic: EST. 2024 — OZMAR_SPORT_INSTITUTIONAL
        - generic [ref=e181]:
          - generic [ref=e182]:
            - generic [ref=e185]: PREMIUM_INFRASTRUCTURE
            - heading "NUESTRA TECNOLOGÍA" [level=2] [ref=e186]
            - paragraph [ref=e187]: COMBINAMOS ESTADÍSTICA AVANZADA Y DEEP LEARNING PARA DOMINAR EL ANÁLISIS DEPORTIVO GLOBAL.
          - generic [ref=e190]:
            - generic [ref=e191]:
              - generic [ref=e192]:
                - img [ref=e194]
                - generic [ref=e203]:
                  - heading "Dixon-Coles Engine" [level=3] [ref=e204]
                  - paragraph [ref=e205]: Algoritmos estadísticos avanzados que modelan la fuerza ofensiva y defensiva de cada equipo.
              - generic [ref=e207]: CORE ENGINE
            - generic [ref=e211]:
              - generic [ref=e212]:
                - img [ref=e214]:
                  - generic [ref=e219]: xG
                - generic [ref=e220]:
                  - heading "Análisis de xG Pro" [level=3] [ref=e221]
                  - paragraph [ref=e222]: Goles esperados basados en la calidad de las ocasiones, no solo en la suerte del marcador.
              - generic [ref=e224]: PREMIUM DATA
            - generic [ref=e228]:
              - generic [ref=e229]:
                - img [ref=e231]
                - generic [ref=e239]:
                  - heading "+EV Alpha Strategy" [level=3] [ref=e240]
                  - paragraph [ref=e241]: Identificamos cuotas mal puestas comparando nuestra probabilidad interna vs el mercado.
              - generic [ref=e243]: PRO SIGNALS
            - generic [ref=e247]:
              - generic [ref=e248]:
                - img [ref=e250]
                - generic [ref=e256]:
                  - heading "Neural Sync Feed" [level=3] [ref=e257]
                  - paragraph [ref=e258]: Conexión directa con APIs de ultra-baja latencia para eventos en milisegundos.
              - generic [ref=e260]: HIGH VELOCITY
            - generic [ref=e264]:
              - generic [ref=e265]:
                - img [ref=e267]
                - generic [ref=e271]:
                  - heading "AI Telegram Bot" [level=3] [ref=e272]
                  - paragraph [ref=e273]: Recibe notificaciones inmediatas cuando la IA detecta una oportunidad de alto valor.
              - generic [ref=e275]: REAL-TIME BOT
            - generic [ref=e279]:
              - generic [ref=e280]:
                - img [ref=e282]
                - generic [ref=e285]:
                  - heading "Alpha Portfolio" [level=3] [ref=e286]
                  - paragraph [ref=e287]: Gestión automatizada de bankroll para asegurar la sostenibilidad de tus inversiones.
              - generic [ref=e289]: RISK MGMT
        - generic [ref=e294]:
          - generic [ref=e295]:
            - generic [ref=e296]:
              - generic [ref=e299]: LIVE_ANALYTICS_STREAM
              - heading "EVENTOS DESTACADOS" [level=2] [ref=e300]
            - link "VER_TODOS" [ref=e301] [cursor=pointer]:
              - /url: /dashboard
              - text: VER_TODOS
              - img [ref=e302]
          - generic [ref=e306]:
            - generic [ref=e307]:
              - generic [ref=e308]:
                - generic [ref=e311]: Alpha Engine v4.0
                - heading "REAL-TIME PICKS" [level=2] [ref=e312]
                - paragraph [ref=e313]:
                  - text: Institutional-grade analysis based on
                  - strong [ref=e314]: Dixon-Coles xG
                  - text: and neural volatility markers.
              - tablist [ref=e317]:
                - tab "ALL MARKETS" [selected] [ref=e318] [cursor=pointer]
                - tab "PREMIER" [ref=e319] [cursor=pointer]
                - tab "LA LIGA" [ref=e320] [cursor=pointer]
            - generic [ref=e321]:
              - article [ref=e322]:
                - generic [ref=e324]:
                  - generic [ref=e326]: J. League
                  - heading "FC Tokyo vs JEF United Chiba" [level=3] [ref=e328]
                - generic [ref=e329]:
                  - generic [ref=e332]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e333] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e334]: →
              - article [ref=e335]:
                - generic [ref=e337]:
                  - generic [ref=e339]: J. League 2
                  - heading "Blaublitz Akita vs SC Sagamihara" [level=3] [ref=e341]
                - generic [ref=e342]:
                  - generic [ref=e345]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e346] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e347]: →
              - article [ref=e348]:
                - generic [ref=e350]:
                  - generic [ref=e352]: J. League
                  - heading "Machida Zelvia vs Yokohama F.Marinos" [level=3] [ref=e354]
                - generic [ref=e355]:
                  - generic [ref=e358]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e359] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e360]: →
              - article [ref=e361]:
                - generic [ref=e363]:
                  - generic [ref=e365]: J. League
                  - heading "Kashima Antlers vs Mito Hollyhock" [level=3] [ref=e367]
                - generic [ref=e368]:
                  - generic [ref=e371]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e372] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e373]: →
              - article [ref=e374]:
                - generic [ref=e376]:
                  - generic [ref=e378]: J. League
                  - heading "Kawasaki Frontale vs Tokyo Verdy" [level=3] [ref=e380]
                - generic [ref=e381]:
                  - generic [ref=e384]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e385] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e386]: →
              - article [ref=e387]:
                - generic [ref=e389]:
                  - generic [ref=e391]: Club Teams Friendlies
                  - heading "Karvina II vs FC Vsetin" [level=3] [ref=e393]
                - generic [ref=e394]:
                  - generic [ref=e397]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e398] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e399]: →
              - article [ref=e400]:
                - generic [ref=e402]:
                  - generic [ref=e404]: Club Teams Friendlies
                  - heading "Gyirmot vs Slovan Bratislava B" [level=3] [ref=e406]
                - generic [ref=e407]:
                  - generic [ref=e410]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e411] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e412]: →
              - article [ref=e413]:
                - generic [ref=e415]:
                  - generic [ref=e417]: J. League 2
                  - heading "FC Gifu vs Matsumoto Yamaga" [level=3] [ref=e419]
                - generic [ref=e420]:
                  - generic [ref=e423]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e424] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e425]: →
              - article [ref=e426]:
                - generic [ref=e428]:
                  - generic [ref=e430]: J. League
                  - heading "Kashiwa Reysol vs Urawa Red Diamonds" [level=3] [ref=e432]
                - generic [ref=e433]:
                  - generic [ref=e436]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e437] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e438]: →
              - article [ref=e439]:
                - generic [ref=e441]:
                  - generic [ref=e443]: Club Teams Friendlies
                  - heading "Hranice vs Vratimov" [level=3] [ref=e445]
                - generic [ref=e446]:
                  - generic [ref=e449]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e450] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e451]: →
              - article [ref=e452]:
                - generic [ref=e454]:
                  - generic [ref=e456]: Club Teams Friendlies
                  - heading "Floridsdorfer AC vs Kapfenberger SV" [level=3] [ref=e458]
                - generic [ref=e459]:
                  - generic [ref=e462]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e463] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e464]: →
              - article [ref=e465]:
                - generic [ref=e467]:
                  - generic [ref=e469]: Club Teams Friendlies
                  - heading "Voitsberg vs Sturm Graz II" [level=3] [ref=e471]
                - generic [ref=e472]:
                  - generic [ref=e475]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e476] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e477]: →
              - article [ref=e478]:
                - generic [ref=e480]:
                  - generic [ref=e482]: Cup
                  - heading "Kuala Lumpur vs Terengganu" [level=3] [ref=e484]
                - generic [ref=e485]:
                  - generic [ref=e488]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e489] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e490]: →
              - article [ref=e491]:
                - generic [ref=e493]:
                  - generic [ref=e495]: Cup
                  - heading "Kuching FA vs Brunei DPMM" [level=3] [ref=e497]
                - generic [ref=e498]:
                  - generic [ref=e501]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e502] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e503]: →
              - article [ref=e504]:
                - generic [ref=e506]:
                  - generic [ref=e508]: Club Teams Friendlies
                  - heading "FC Nizhny Novgorod vs FC Yenisey Krasnoyarsk" [level=3] [ref=e510]
                - generic [ref=e511]:
                  - generic [ref=e514]: REAL-TIME SYNC
                  - button "DETALLES →" [ref=e515] [cursor=pointer]:
                    - text: DETALLES
                    - generic [ref=e516]: →
        - generic [ref=e522]:
          - generic [ref=e525]: MUNDIAL_2026_ALPHA_READY
          - heading "WORLD CUP" [level=2] [ref=e526]:
            - text: WORLD
            - text: CUP
          - paragraph [ref=e527]: ACCESO ANTICIPADO A LA INFRAESTRUCTURA DE QUINIELAS PRIVADAS Y PROYECCIONES IA PARA EL MÁXIMO EVENTO GLOBAL.
          - link "ENTRAR_A_LA_BÓVEDA" [ref=e528] [cursor=pointer]:
            - /url: /quinielas/mundial-2026
            - text: ENTRAR_A_LA_BÓVEDA
            - img [ref=e529]
        - generic [ref=e532]:
          - generic [ref=e533]:
            - generic [ref=e536]: ALPHA_SERVICE_PORTFOLIO
            - heading "SERVICIOS ÉLITE" [level=2] [ref=e537]
          - generic [ref=e539]:
            - generic [ref=e541]:
              - generic [ref=e542]:
                - img [ref=e543]
                - text: SOLUCIONES ALPHA v4.0
              - heading "HERRAMIENTAS DE PRECISIÓN PARA ANALISTAS" [level=2] [ref=e546]
            - generic [ref=e547]:
              - generic [ref=e548]:
                - img [ref=e550]
                - generic [ref=e558]:
                  - heading "PREDICCIONES IA" [level=3] [ref=e561]
                  - paragraph [ref=e562]: Algoritmos de Dixon-Coles procesando más de 50,000 puntos de datos por partido.
                  - list [ref=e565]:
                    - listitem [ref=e566]: XG REAL-TIME
                    - listitem [ref=e568]: PROBABILIDAD DE VALOR
                    - listitem [ref=e570]: OPTIMIZADOR DE CUOTAS
                - link "SOLICITAR ACCESO" [ref=e573] [cursor=pointer]:
                  - /url: /es/register?next=/dashboard/picks
                  - generic [ref=e574]:
                    - img [ref=e575]
                    - generic [ref=e577]: SOLICITAR ACCESO
                  - img [ref=e578]
              - generic [ref=e580]:
                - img [ref=e582]
                - generic [ref=e587]:
                  - generic [ref=e589]:
                    - heading "QUINIELAS PRO" [level=3] [ref=e590]
                    - generic [ref=e591]: ELITE ACCESS
                  - paragraph [ref=e592]: Crea y gestiona torneos privados con liquidación automática y estadísticas avanzadas.
                  - list [ref=e595]:
                    - listitem [ref=e596]: TORNEOS PRIVADOS
                    - listitem [ref=e598]: ESTADÍSTICAS EN VIVO
                    - listitem [ref=e600]: SISTEMA DE PUNTOS IA
                - link "SOLICITAR ACCESO" [ref=e603] [cursor=pointer]:
                  - /url: /es/register?next=/dashboard/mis-quinielas
                  - generic [ref=e604]:
                    - img [ref=e605]
                    - generic [ref=e608]: SOLICITAR ACCESO
                  - img [ref=e609]
              - generic [ref=e611]:
                - img [ref=e613]
                - generic [ref=e621]:
                  - generic [ref=e623]:
                    - heading "GESTIÓN DE BANKROLL" [level=3] [ref=e624]
                    - generic [ref=e625]: ELITE ACCESS
                  - paragraph [ref=e626]: Herramientas institucionales para el control de riesgo y maximización de beneficios.
                  - list [ref=e629]:
                    - listitem [ref=e630]: CRITERIO DE KELLY
                    - listitem [ref=e632]: CONTROL DE DRAWDOWN
                    - listitem [ref=e634]: REPORTES MENSUALES
                - link "SOLICITAR ACCESO" [ref=e637] [cursor=pointer]:
                  - /url: /es/register?next=/dashboard/settings/bankroll
                  - generic [ref=e638]:
                    - img [ref=e639]
                    - generic [ref=e642]: SOLICITAR ACCESO
                  - img [ref=e643]
            - generic [ref=e645]:
              - generic [ref=e646]:
                - generic [ref=e647]:
                  - generic [ref=e648]: ENCRYPTION PROTOCOL
                  - generic [ref=e649]: RSA-4096 / SHA-512 SYNC
                - generic [ref=e650]:
                  - generic [ref=e651]: GLOBAL NODES
                  - generic [ref=e652]: 12 EDGE LOCATIONS ACTIVE
              - paragraph [ref=e653]: OZMAR SPORT • INFRAESTRUCTURA DE ALTO RENDIMIENTO
        - generic [ref=e655]:
          - generic [ref=e656]:
            - heading "POSICIONES_GLOBALES" [level=3] [ref=e657]
            - paragraph [ref=e658]: SISTEMA_DE_ACTUALIZACIÓN_FRECUENCIA_ALTA
          - generic [ref=e660]:
            - generic [ref=e661]:
              - generic [ref=e662]:
                - heading "LIVE TABLES" [level=2] [ref=e663]:
                  - text: LIVE
                  - text: TABLES
                - tablist [ref=e665]:
                  - tab "PREMIER LEAGUE" [selected] [ref=e666] [cursor=pointer]
                  - tab "LA LIGA" [ref=e667] [cursor=pointer]
                  - tab "SERIE A" [ref=e668] [cursor=pointer]
                  - tab "BUNDESLIGA" [ref=e669] [cursor=pointer]
              - table [ref=e673]:
                - rowgroup [ref=e674]:
                  - row "# TEAM PJ W D L PTS" [ref=e675]:
                    - columnheader "#" [ref=e676]
                    - columnheader "TEAM" [ref=e677]
                    - columnheader "PJ" [ref=e678]
                    - columnheader "W" [ref=e679]
                    - columnheader "D" [ref=e680]
                    - columnheader "L" [ref=e681]
                    - columnheader "PTS" [ref=e682]
                - rowgroup [ref=e683]:
                  - row "1 🏙️ Manchester City 32 24 5 3 77" [ref=e684]:
                    - cell "1" [ref=e685]
                    - cell "🏙️ Manchester City" [ref=e686]:
                      - generic [ref=e687]:
                        - generic [ref=e688]: 🏙️
                        - generic [ref=e689]: Manchester City
                    - cell "32" [ref=e690]
                    - cell "24" [ref=e691]
                    - cell "5" [ref=e692]
                    - cell "3" [ref=e693]
                    - cell "77" [ref=e694]
                  - row "2 🔫 Arsenal 32 23 5 4 74" [ref=e695]:
                    - cell "2" [ref=e696]
                    - cell "🔫 Arsenal" [ref=e697]:
                      - generic [ref=e698]:
                        - generic [ref=e699]: 🔫
                        - generic [ref=e700]: Arsenal
                    - cell "32" [ref=e701]
                    - cell "23" [ref=e702]
                    - cell "5" [ref=e703]
                    - cell "4" [ref=e704]
                    - cell "74" [ref=e705]
                  - row "3 🔴 Liverpool 32 21 8 3 71" [ref=e706]:
                    - cell "3" [ref=e707]
                    - cell "🔴 Liverpool" [ref=e708]:
                      - generic [ref=e709]:
                        - generic [ref=e710]: 🔴
                        - generic [ref=e711]: Liverpool
                    - cell "32" [ref=e712]
                    - cell "21" [ref=e713]
                    - cell "8" [ref=e714]
                    - cell "3" [ref=e715]
                    - cell "71" [ref=e716]
                  - row "4 🦁 Aston Villa 32 18 6 8 60" [ref=e717]:
                    - cell "4" [ref=e718]
                    - cell "🦁 Aston Villa" [ref=e719]:
                      - generic [ref=e720]:
                        - generic [ref=e721]: 🦁
                        - generic [ref=e722]: Aston Villa
                    - cell "32" [ref=e723]
                    - cell "18" [ref=e724]
                    - cell "6" [ref=e725]
                    - cell "8" [ref=e726]
                    - cell "60" [ref=e727]
                  - row "5 🐓 Tottenham 31 18 6 7 60" [ref=e728]:
                    - cell "5" [ref=e729]
                    - cell "🐓 Tottenham" [ref=e730]:
                      - generic [ref=e731]:
                        - generic [ref=e732]: 🐓
                        - generic [ref=e733]: Tottenham
                    - cell "31" [ref=e734]
                    - cell "18" [ref=e735]
                    - cell "6" [ref=e736]
                    - cell "7" [ref=e737]
                    - cell "60" [ref=e738]
            - generic [ref=e739]:
              - generic [ref=e741]:
                - heading "TOP SCORERS" [level=3] [ref=e742]
                - generic [ref=e743]:
                  - generic [ref=e744]:
                    - generic [ref=e745]: Erling Haaland MCI
                    - generic [ref=e746]: "25"
                  - generic [ref=e747]:
                    - generic [ref=e748]: Ollie Watkins AVL
                    - generic [ref=e749]: "19"
                  - generic [ref=e750]:
                    - generic [ref=e751]: Mohamed Salah LIV
                    - generic [ref=e752]: "17"
              - generic [ref=e754]:
                - heading "ZONE MARKERS" [level=3] [ref=e755]
                - list [ref=e756]:
                  - listitem [ref=e757]: Champions League
                  - listitem [ref=e759]: Europa League
                  - listitem [ref=e761]: Relegation Zone
                - paragraph [ref=e766]: Neural Engine predicts an 89.2% probability of Manchester City retaining the title based on projected volatility markers.
        - generic [ref=e768]:
          - generic [ref=e769]:
            - generic [ref=e770]: ALPHA_LEVEL_ACCESS
            - heading "PLANES ÉLITE" [level=2] [ref=e771]
            - paragraph [ref=e772]: ELIGE TU NIVEL DE INTEGRACIÓN CON EL SISTEMA ALPHA.
          - generic [ref=e775]:
            - generic [ref=e776]:
              - generic [ref=e777]:
                - img [ref=e778]
                - text: SEGURIDAD ALPHA v4.0
              - heading "PLANES DE ALTO RENDIMIENTO." [level=2] [ref=e781]
              - paragraph [ref=e782]: Invierte en inteligencia algorítmica, no en el azar.
            - generic [ref=e783]:
              - generic [ref=e784]:
                - generic [ref=e785]:
                  - img [ref=e787]
                  - heading "FREE" [level=3] [ref=e790]
                  - generic [ref=e791]:
                    - generic [ref=e792]: $0
                    - generic [ref=e793]: /mes
                  - paragraph [ref=e794]: Para entusiastas que empiezan a explorar el motor Alpha.
                - generic [ref=e795]:
                  - generic [ref=e796]:
                    - img [ref=e797]
                    - generic [ref=e799]: Predicciones 1X2 diarias
                  - generic [ref=e800]:
                    - img [ref=e801]
                    - generic [ref=e803]: Marcadores en tiempo real
                  - generic [ref=e804]:
                    - img [ref=e805]
                    - generic [ref=e807]: Acceso al canal público
                  - generic [ref=e808]:
                    - img [ref=e809]
                    - generic [ref=e811]: Auditoría básica
                - link "REGÍSTRATE GRATIS" [ref=e812] [cursor=pointer]:
                  - /url: /register
                  - text: REGÍSTRATE GRATIS
                  - img
              - generic [ref=e813]:
                - generic [ref=e814]: MÁS SOLICITADO
                - generic [ref=e815]:
                  - img [ref=e817]
                  - heading "PRO" [level=3] [ref=e819]
                  - generic [ref=e820]:
                    - generic [ref=e821]: $19.99
                    - generic [ref=e822]: /mes
                  - paragraph [ref=e823]: El estándar de oro para apostadores serios.
                - generic [ref=e824]:
                  - generic [ref=e825]:
                    - img [ref=e826]
                    - generic [ref=e828]: Value Bets (+EV) en directo
                  - generic [ref=e829]:
                    - img [ref=e830]
                    - generic [ref=e832]: Análisis Dixon-Coles completo
                  - generic [ref=e833]:
                    - img [ref=e834]
                    - generic [ref=e836]: Alertas Neural Sync Telegram
                  - generic [ref=e837]:
                    - img [ref=e838]
                    - generic [ref=e840]: Top Picks de alta confianza
                  - generic [ref=e841]:
                    - img [ref=e842]
                    - generic [ref=e844]: Sin anuncios
                - link "EMPEZAR PLAN PRO" [ref=e845] [cursor=pointer]:
                  - /url: /register
                  - text: EMPEZAR PLAN PRO
                  - img
              - generic [ref=e846]:
                - generic [ref=e847]:
                  - img [ref=e849]
                  - heading "EXPERT" [level=3] [ref=e851]
                  - generic [ref=e852]:
                    - generic [ref=e853]: $49.99
                    - generic [ref=e854]: /mes
                  - paragraph [ref=e855]: Inversión deportiva de alto nivel y baja latencia.
                - generic [ref=e856]:
                  - generic [ref=e857]:
                    - img [ref=e858]
                    - generic [ref=e860]: Todo lo del Plan Pro
                  - generic [ref=e861]:
                    - img [ref=e862]
                    - generic [ref=e864]: Deep AI Analysis detallado
                  - generic [ref=e865]:
                    - img [ref=e866]
                    - generic [ref=e868]: API Access (Read-only)
                  - generic [ref=e869]:
                    - img [ref=e870]
                    - generic [ref=e872]: Historial completo CSV
                  - generic [ref=e873]:
                    - img [ref=e874]
                    - generic [ref=e876]: Soporte prioritario 24/7
                - link "SOLICITAR ACCESO" [ref=e877] [cursor=pointer]:
                  - /url: /register
                  - text: SOLICITAR ACCESO
                  - img
            - paragraph [ref=e879]: SISTEMA DE PAGO CIFRADO • GARANTÍA DE SATISFACCIÓN ALPHA • 256-BIT SSL
        - generic [ref=e885]:
          - generic [ref=e886]:
            - generic [ref=e887]:
              - generic [ref=e888]:
                - img [ref=e889]
                - text: AUDITORÍA INMUTABLE v4.0
              - heading "TRANSPARENCIA AL LÍMITE ALGORÍTMICO." [level=2] [ref=e892]:
                - text: TRANSPARENCIA
                - text: AL LÍMITE ALGORÍTMICO.
              - paragraph [ref=e893]: Cada predicción se registra en tiempo real. No borramos datos, no manipulamos historiales. Nuestra ventaja competitiva es la precisión estadística verificable.
            - generic [ref=e894]:
              - generic [ref=e895]:
                - img [ref=e897]
                - generic [ref=e900]:
                  - generic [ref=e901]: +0%
                  - generic [ref=e902]:
                    - img [ref=e903]
                    - text: ROI ACUMULADO (30D)
              - generic [ref=e905]:
                - img [ref=e907]
                - generic [ref=e911]:
                  - generic [ref=e912]: 0%
                  - generic [ref=e913]:
                    - img [ref=e914]
                    - text: WIN RATE 1X2
            - generic [ref=e916]:
              - img [ref=e917]
              - generic [ref=e926]:
                - generic [ref=e927]: HASH DE VERIFICACIÓN
                - generic [ref=e928]: "SHA-256: 0x9f8e7d6c5b4a3b2a1a0f9e8d7c6b5a4b3c2d1e0f"
          - generic [ref=e932]:
            - generic [ref=e933]:
              - generic [ref=e934]:
                - generic [ref=e935]: REAL-TIME DATA FEED
                - generic [ref=e936]: ALPHA ENGINE EVOLUTION
              - generic [ref=e937]:
                - generic [ref=e938]: "STATUS: SYNCED"
                - generic [ref=e939]: ● LIVE
            - img [ref=e943]
            - paragraph [ref=e945]: "SOURCE: OZMAR ALPHA DATABASE • AUDITED: 2026-04-27"
        - generic [ref=e952]:
          - generic [ref=e953]:
            - generic [ref=e954]:
              - img [ref=e955]
              - generic [ref=e958]: ELITE LEVEL AUTHENTICATION
            - heading "JOIN THE NETWORK" [level=3] [ref=e959]:
              - text: JOIN THE
              - text: NETWORK
            - paragraph [ref=e960]: Beta Access + Neural Engine v4.0 Validation
          - generic [ref=e961]:
            - generic [ref=e962]:
              - generic [ref=e963]:
                - generic [ref=e964]:
                  - img [ref=e965]
                  - text: Full Name
                - textbox "OPERATOR NAME" [ref=e968]
              - generic [ref=e969]:
                - generic [ref=e970]:
                  - img [ref=e971]
                  - text: Username
                - textbox "HANDLE_01" [ref=e974]
            - generic [ref=e975]:
              - generic [ref=e976]:
                - img [ref=e977]
                - text: Access Email
              - textbox "OPERATOR@ELITE.SYSTEM" [ref=e980]
            - generic [ref=e981]:
              - generic [ref=e982]:
                - generic [ref=e983]:
                  - img [ref=e984]
                  - text: Secret Key
                - textbox "********" [ref=e987]
              - generic [ref=e988]:
                - generic [ref=e989]:
                  - img [ref=e990]
                  - text: Confirm Key
                - textbox "********" [ref=e993]
            - button "INITIALIZE ACCESS" [ref=e995] [cursor=pointer]:
              - generic [ref=e996]:
                - text: INITIALIZE ACCESS
                - img [ref=e997]
            - paragraph [ref=e999]:
              - text: ALREADY DEPLOYED?
              - link "ESTABLISH SESSION" [ref=e1000] [cursor=pointer]:
                - /url: /login
        - generic [ref=e1002]:
          - generic [ref=e1003]:
            - generic [ref=e1004]:
              - link "OZMAR SPORT" [ref=e1005] [cursor=pointer]:
                - /url: /
                - img [ref=e1007]
                - text: OZMAR
                - generic [ref=e1009]: SPORT
              - paragraph [ref=e1010]: PREDICCIONES DEPORTIVAS CON INTELIGENCIA ARTIFICIAL
              - generic [ref=e1011]:
                - link "Follow us on https://t.me/ozmarsport" [ref=e1012] [cursor=pointer]:
                  - /url: https://t.me/ozmarsport
                  - img [ref=e1013]
                - link "Follow us on https://instagram.com/ozmarsport" [ref=e1016] [cursor=pointer]:
                  - /url: https://instagram.com/ozmarsport
                  - img [ref=e1017]
                - link "Follow us on https://x.com/ozmarsport" [ref=e1020] [cursor=pointer]:
                  - /url: https://x.com/ozmarsport
                  - img [ref=e1021]
                - link "Follow us on https://youtube.com/ozmarsport" [ref=e1024] [cursor=pointer]:
                  - /url: https://youtube.com/ozmarsport
                  - img [ref=e1025]
            - navigation "Nodos de Servicio" [ref=e1028]:
              - heading "NODOS_DE_SERVICIO" [level=4] [ref=e1029]
              - list [ref=e1030]:
                - listitem [ref=e1031] [cursor=pointer]:
                  - link "/ MUNDIAL_2026_ELITE" [ref=e1032]:
                    - /url: /quinielas/mundial-2026
                - listitem [ref=e1033] [cursor=pointer]:
                  - link "/ PREDICCIONES_ALPHA_IA" [ref=e1034]:
                    - /url: /dashboard/analytics
                - listitem [ref=e1035] [cursor=pointer]:
                  - link "/ ESTRATEGIA_DE_BANKROLL" [ref=e1036]:
                    - /url: /dashboard/settings/bankroll
                - listitem [ref=e1037] [cursor=pointer]:
                  - link "/ TERMINAL_VALUE_BETS" [ref=e1038]:
                    - /url: /dashboard/value-bets
            - generic [ref=e1039]:
              - heading "SOPORTE_TÉCNICO" [level=4] [ref=e1040]
              - list [ref=e1041]:
                - listitem [ref=e1042] [cursor=pointer]:
                  - img [ref=e1043]
                  - text: HELP@OZMAR-SPORT.COM
                - listitem [ref=e1046] [cursor=pointer]:
                  - img [ref=e1047]
                  - text: "@OZMARSPORTBOT"
            - generic [ref=e1049]:
              - heading "PROTOCOLO_LEGAL" [level=4] [ref=e1050]
              - list [ref=e1051]:
                - listitem [ref=e1052] [cursor=pointer]: TÉRMINOS_Y_CONDICIONES
                - listitem [ref=e1053] [cursor=pointer]: POLÍTICA_DE_PRIVACIDAD
                - listitem [ref=e1054] [cursor=pointer]: CUMPLIMIENTO_AES-256
          - generic [ref=e1055]:
            - paragraph [ref=e1056]: © 2026 OZMAR SPORT DEPORTES. INSTITUTIONAL GRADE ANALYSIS. ALL RIGHTS RESERVED.
            - generic [ref=e1058]: POWERED_BY_DIXON-COLES_v5.0
  - alert [ref=e1061]
```

# Test source

```ts
  1  | import { test, expect, Page } from '@playwright/test';
  2  | 
  3  | const fillRegistrationForm = async (page: Page, userData: {
  4  |   name: string;
  5  |   email: string;
  6  |   league: string;
  7  | }) => {
  8  |   await page.fill('input[name="full_name"]', userData.name);
  9  |   await page.fill('input[name="email"]', userData.email);
  10 |   await page.selectOption('select[name="favorite_league"]', userData.league);
  11 | };
  12 | 
  13 | test.describe('🎯 Landing Page - Flujo de Conversión', () => {
  14 |   
  15 |   test.beforeEach(async ({ page }) => {
  16 |     // Mock de estadísticas para el Hero
  17 |     await page.route('**/api/v1/stats/track-record/public', async route => {
  18 |       await route.fulfill({
  19 |         status: 200,
  20 |         contentType: 'application/json',
  21 |         body: JSON.stringify({
  22 |           data: {
  23 |             total_predictions: 150,
  24 |             win_rate: 68.5,
  25 |             roi: 12.4,
  26 |             current_streak: 5,
  27 |             recent_records: [
  28 |               { id: 1, team_home: 'Arsenal', team_away: 'Chelsea', pick: '1', result: 'win', status: 'settled' }
  29 |             ]
  30 |           }
  31 |         })
  32 |       });
  33 |     });
  34 | 
  35 |     await page.goto('/');
  36 |   });
  37 | 
  38 |   test('✅ Hero muestra estadísticas dinámicas del Proof Hub', async ({ page }) => {
  39 |     // KPI de Win Rate
  40 |     const winRate = page.locator('text=WIN RATE IA').locator('xpath=./preceding-sibling::div');
  41 |     await expect(winRate).toBeVisible();
  42 |     
  43 |     // KPI de Predicciones
  44 |     const predictions = page.locator('text=Predicciones').locator('xpath=./preceding-sibling::span');
  45 |     await expect(predictions).toContainText(/\d+/);
  46 |   });
  47 | 
  48 |   test('✅ Navegación a /track-record carga auditoría pública', async ({ page }) => {
  49 |     await page.getByRole('link', { name: /track record/i }).click();
  50 |     
  51 |     await expect(page).toHaveURL(/\/track-record/);
  52 |     await expect(page.locator('text=AUDITORÍA ELITE PRO')).toBeVisible();
  53 |     
  54 |     // Verificar tabla de auditoría con al menos una fila
  55 |     await expect(page.locator('tbody tr').first()).toBeVisible();
  56 |   });
  57 | 
  58 |   test('✅ Registro exitoso muestra mensaje de bienvenida', async ({ page }) => {
  59 |     const testUser = {
  60 |       name: `TestUser_${Date.now()}`,
  61 |       email: `test_${Date.now()}@ozmar-test.com`,
  62 |       league: 'premier-league'
  63 |     };
  64 | 
  65 |     await fillRegistrationForm(page, testUser);
  66 |     
  67 |     // Mock de la respuesta para evitar crear usuarios basura en cada test local
  68 |     await page.route('**/api/v1/auth/register', async route => {
  69 |       await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ message: "Success" }) });
  70 |     });
  71 | 
  72 |     await page.click('button[type="submit"]');
  73 |     
  74 |     await expect(page.locator('text=¡BIENVENIDO A ELITE!')).toBeVisible();
  75 |     await expect(page.locator('text=IR AL DASHBOARD')).toBeVisible();
  76 |   });
  77 | 
  78 |   test('✅ LiveTicker contiene emojis deportivos', async ({ page }) => {
  79 |     const ticker = page.locator('.animate-marquee');
> 80 |     await expect(ticker).toBeVisible();
     |                          ^ Error: expect(locator).toBeVisible() failed
  81 |     await expect(ticker).toContainText(/⚽|🏀|🎾/);
  82 |   });
  83 | });
  84 | 
```