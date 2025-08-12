from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from database import cleanup_old_data
import atexit

def start_scheduler():
    """Start the background scheduler for data cleanup"""
    scheduler = BackgroundScheduler()
    
    # Schedule cleanup every day at 2 AM
    scheduler.add_job(
        func=cleanup_old_data,
        trigger=CronTrigger(hour=2, minute=0),
        id='cleanup_old_data',
        name='Clean up data older than 7 days',
        replace_existing=True
    )
    
    scheduler.start()
    
    # Shut down the scheduler when exiting the app
    atexit.register(lambda: scheduler.shutdown())
    
    print("Data cleanup scheduler started - runs daily at 2 AM")

if __name__ == "__main__":
    start_scheduler()
