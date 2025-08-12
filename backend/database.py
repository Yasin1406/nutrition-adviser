from sqlalchemy import create_engine, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta
import os

# SQLite database URL
SQLALCHEMY_DATABASE_URL = "sqlite:///./nutrition_advisor.db"

# Create engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

def get_db():
    """Database dependency"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database and create tables"""
    from models import User, FoodLog, NutrientAnalysis
    Base.metadata.create_all(bind=engine)
    
    # Set up automatic cleanup for 7-day TTL
    setup_ttl_cleanup()

def setup_ttl_cleanup():
    """Setup automatic cleanup of old data (7-day TTL)"""
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        # Enable foreign keys
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

def cleanup_old_data():
    """Clean up data older than 7 days"""
    from models import FoodLog, NutrientAnalysis
    
    db = SessionLocal()
    try:
        cutoff_date = datetime.now() - timedelta(days=7)
        
        # Delete old food logs
        old_food_logs = db.query(FoodLog).filter(
            FoodLog.created_at < cutoff_date
        ).delete()
        
        # Delete old analyses
        old_analyses = db.query(NutrientAnalysis).filter(
            NutrientAnalysis.created_at < cutoff_date
        ).delete()
        
        db.commit()
        print(f"Cleaned up {old_food_logs} food logs and {old_analyses} analyses")
        
    except Exception as e:
        print(f"Error during cleanup: {e}")
        db.rollback()
    finally:
        db.close()
