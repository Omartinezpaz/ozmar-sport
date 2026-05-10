# backend/app/services/world_cup_bracket.py
from typing import List, Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)

class WorldCupBracketService:
    @staticmethod
    def calculate_group_standings(group_id: str, teams: List[Dict], predictions: List[Dict]) -> List[Dict]:
        """
        Calcula la tabla de posiciones de un grupo basada en predicciones, 
        siguiendo los criterios de desempate de la FIFA 2026 (Duelo Directo primero).
        """
        # 1. Inicializar estadísticas
        standings = {t['id']: {
            'id': t['id'],
            'name': t['name'],
            'pts': 0, 'pj': 0, 'pg': 0, 'pe': 0, 'pp': 0,
            'gf': 0, 'gc': 0, 'dg': 0
        } for t in teams}

        # Pre-procesar partidos para facilitar búsqueda por H2H
        match_map = {}

        for pred in predictions:
            h_id = pred.get('home_team_id')
            a_id = pred.get('away_team_id')
            h_score = pred.get('home_score')
            a_score = pred.get('away_score')

            if h_score is None or a_score is None:
                continue

            if h_id not in standings or a_id not in standings:
                continue

            # Guardar para H2H (ordenar IDs para llave única)
            m_key = tuple(sorted([h_id, a_id]))
            match_map[m_key] = pred

            # Actualizar stats generales
            standings[h_id]['pj'] += 1
            standings[a_id]['pj'] += 1
            standings[h_id]['gf'] += h_score
            standings[h_id]['gc'] += a_score
            standings[a_id]['gf'] += a_score
            standings[a_id]['gc'] += h_score

            if h_score > a_score:
                standings[h_id]['pts'] += 3
                standings[h_id]['pg'] += 1
                standings[a_id]['pp'] += 1
            elif h_score < a_score:
                standings[a_id]['pts'] += 3
                standings[a_id]['pg'] += 1
                standings[h_id]['pp'] += 1
            else:
                standings[h_id]['pts'] += 1
                standings[a_id]['pts'] += 1
                standings[h_id]['pe'] += 1
                standings[a_id]['pe'] += 1

        for s in standings.values():
            s['dg'] = s['gf'] - s['gc']

        # 2. Función auxiliar para calcular stats H2H entre un subconjunto de equipos
        def get_h2h_stats(subset_ids):
            h2h = {tid: {'pts': 0, 'dg': 0, 'gf': 0} for tid in subset_ids}
            for i, id1 in enumerate(subset_ids):
                for id2 in subset_ids[i+1:]:
                    m_key = tuple(sorted([id1, id2]))
                    pred = match_map.get(m_key)
                    if not pred: continue
                    
                    h_id = pred['home_team_id']
                    a_id = pred['away_team_id']
                    h_s = pred['home_score']
                    a_s = pred['away_score']
                    
                    # Solo sumar si ambos están en el subset
                    if h_id in h2h and a_id in h2h:
                        h2h[h_id]['gf'] += h_s
                        h2h[h_id]['dg'] += (h_s - a_s)
                        h2h[a_id]['gf'] += a_s
                        h2h[a_id]['dg'] += (a_s - h_s)
                        if h_s > a_s: h2h[h_id]['pts'] += 3
                        elif h_s < a_s: h2h[a_id]['pts'] += 3
                        else:
                            h2h[h_id]['pts'] += 1
                            h2h[a_id]['pts'] += 1
            return h2h

        # 3. Ordenamiento complejo
        standings_list = list(standings.values())
        
        # Agrupamos por puntos para aplicar H2H solo a los empatados
        from itertools import groupby
        sorted_by_pts = sorted(standings_list, key=lambda x: x['pts'], reverse=True)
        final_ordered = []

        for pts, group in groupby(sorted_by_pts, key=lambda x: x['pts']):
            tied_teams = list(group)
            if len(tied_teams) > 1:
                # Calcular H2H
                h2h_data = get_h2h_stats([t['id'] for t in tied_teams])
                # Ordenar el subgrupo: H2H Pts, H2H DG, H2H GF, Total DG, Total GF
                tied_teams.sort(key=lambda x: (
                    h2h_data[x['id']]['pts'],
                    h2h_data[x['id']]['dg'],
                    h2h_data[x['id']]['gf'],
                    x['dg'],
                    x['gf']
                ), reverse=True)
            
            final_ordered.extend(tied_teams)

        return final_ordered

    @staticmethod
    def get_best_third_placed_teams(all_standings: Dict[str, List[Dict]]) -> List[Dict]:
        """
        Identifica los 8 mejores terceros de entre los 12 grupos.
        all_standings: {'A': [...], 'B': [...], ...}
        """
        third_places = []
        for group_id, group_list in all_standings.items():
            if len(group_list) >= 3:
                third_team = group_list[2].copy()
                third_team['group'] = group_id
                third_places.append(third_team)

        # Ordenar terceros por: Puntos, DG, GF, PG
        # (Para los mejores terceros no aplica H2H ya que no juegan entre sí)
        third_places.sort(key=lambda x: (x['pts'], x['dg'], x['gf'], x['pg']), reverse=True)
        
        return third_places[:8]

    @staticmethod
    def get_round_of_32_matchups(group_standings: Dict[str, List[Dict]], best_thirds: List[Dict]) -> Dict[str, Any]:
        """
        Mapea los equipos clasificados a la ronda de 32 basándose en el bracket oficial FIFA 2026.
        """
        from .world_cup_annex_c import THIRD_PLACE_MAPPING

        mapping = {}
        for gid, teams in group_standings.items():
            if len(teams) >= 1: mapping[f"1{gid}"] = teams[0]
            if len(teams) >= 2: mapping[f"2{gid}"] = teams[1]

        # Identificar qué grupos tienen terceros que clasificaron
        qualified_groups = sorted([t['group'] for t in best_thirds])
        combo_key = "".join(qualified_groups)

        annex_c_assignment = THIRD_PLACE_MAPPING.get(combo_key)
        
        if annex_c_assignment:
            # Los slots de Annex C corresponden a enfrentamientos vs:
            # [1A, 1B, 1D, 1E, 1G, 1I, 1K, 1L]
            slots = [
                '3º C/E/F/H/I', # vs 1A
                '3º E/F/G/I/J', # vs 1B
                '3º B/E/F/I/J', # vs 1D
                '3º A/B/C/D/F', # vs 1E
                '3º A/E/H/I/J', # vs 1G
                '3º C/D/F/G/H', # vs 1I
                '3º D/E/I/J/L', # vs 1K
                '3º E/H/I/J/K'  # vs 1L
            ]
            
            for i, group_id in enumerate(annex_c_assignment):
                # Buscar el equipo del grupo asignado en la lista de mejores terceros
                team = next((t for t in best_thirds if t['group'] == group_id), None)
                if team:
                    mapping[slots[i]] = team
        else:
            # Fallback simple si no hay mapeo (ej: menos de 8 terceros o combo inválido)
            for i, team in enumerate(best_thirds):
                mapping[f"3BEST_{i+1}"] = team

        return mapping

