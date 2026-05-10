# backend/app/models/__init__.py
from app.models.user import User, UserTierUsage
from app.models.country import Country
from app.models.federation import Federation
from app.models.team import Team
from app.models.match import Match
from app.models.player import Player, TeamSquad, TopScorer
from app.models.event import MatchEvent
from app.models.standing import Standing, DisciplineStanding
from app.models.admin import AdminSetting, ApiSyncLog
from app.models.admin_content import AdminContentBlock, AdSlot, UserComment
from app.models.seo import SEOMetadata
from app.models.h2h import HeadToHead
from app.models.statistic import MatchStatistic
from app.models.lineup import MatchLineup
from app.models.competition import Competition, CompetitionSeason, CompetitionGroup
from app.models.quiniela import Quiniela, QuinielaEntry, QuinielaMatch
from app.models.payment import SubscriptionPlan, UserSubscription
from app.models.prediction import Prediction
from app.models.telegram import TelegramUser
from app.models.odds import MatchOdds
from app.models.prediction_record import PredictionRecord
from app.models.email import UserEmailPrefs
from app.models.gamification import UserLevel, UserStreak
from app.models.leaderboard import UserBadge, LeaderboardSnapshot
from app.models.notification import UserNotificationPref, PushSubscription, NotificationEvent
from app.models.prompt import PromptVersion, ExplanationRating, ABTest
from app.models.world_cup import WorldCupPool, WorldCupPoolMember, WorldCupPrediction
from app.models.prediction_analysis import PredictionAnalysis
from app.models.value_bet import ValueBetScan, DetectedValueBet
from app.models.advanced_metrics import PlayerXGStats, ConfirmedLineup, InjuryReport

from app.models.analytics import PlayerPerformance, GoalEvent, MatchCommentary
from app.models.betting import BettingSlip, BettingPick
from app.models.bankroll import UserBankrollSettings
from app.models.blog import BlogPost

# Exportar todos para Alembic y resolución de imports
__all__ = [
    "User", "Country", "Federation", "Team", "Match", "Player", "TeamSquad",
    "TopScorer", "MatchEvent", "Standing", "AdminSetting", "AdSlot", "AdminContentBlock", 
    "UserComment", "SEOMetadata", "ApiSyncLog", "MatchStatistic", "MatchLineup", "Competition", 
    "CompetitionSeason", "CompetitionGroup", "Quiniela", "QuinielaMatch",
    "QuinielaEntry", "SubscriptionPlan", "UserSubscription", "Prediction",
    "TelegramUser", "HeadToHead", "DisciplineStanding", "MatchOdds", "PredictionRecord",
    "UserEmailPrefs", "UserBadge", "UserLevel", "UserStreak", "LeaderboardSnapshot",
    "UserNotificationPref", "PushSubscription", "NotificationEvent", "PromptVersion", 
    "ExplanationRating", "ABTest", "UserTierUsage",
    "PlayerPerformance", "GoalEvent", "MatchCommentary", "BettingSlip", "BettingPick",
    "UserBankrollSettings", "WorldCupPool", "WorldCupPoolMember", "WorldCupPrediction",
    "PredictionAnalysis", "ValueBetScan", "DetectedValueBet",
    "PlayerXGStats", "ConfirmedLineup", "InjuryReport", "BlogPost"
]