import logging
import sys
import json
from pythonjsonlogger import jsonlogger
from app.config import settings

class CustomJsonFormatter(jsonlogger.JsonFormatter):
    """Añade campos contextuales a cada log: user_id, request_id, task_name."""
    
    def add_fields(self, log_record, record, message_dict):
        super().add_fields(log_record, record, message_dict)
        log_record["level"] = record.levelname
        log_record["logger"] = record.name
        log_record["timestamp"] = record.created

def setup_logging():
    """Configura handlers para desarrollo y producción."""
    dev_formatter = logging.Formatter(
        "%(asctime)s [%(levelname)s] %(name)s:%(lineno)d - %(message)s",
        datefmt="%H:%M:%S"
    )
    
    prod_formatter = CustomJsonFormatter(
        "%(timestamp)s %(level)s %(logger)s %(message)s"
    )
    
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(dev_formatter if settings.DEBUG else prod_formatter)
    
    logging.basicConfig(
        level=logging.DEBUG if settings.DEBUG else logging.INFO,
        handlers=[console_handler],
        force=True
    )
    
    return logging.getLogger
