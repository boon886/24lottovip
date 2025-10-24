#!/bin/bash

# MGLotto Backup Script
# ===================

set -e  # Exit on error

echo "🚀 MGLotto Backup Script"
echo "========================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(dirname "$SCRIPT_DIR")"

echo -e "${BLUE}📁 Working directory: ${BACKEND_DIR}${NC}"

cd "$BACKEND_DIR"

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed or not in PATH${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js found: $(node --version)${NC}"

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
    
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install dependencies${NC}"
        exit 1
    fi
fi

# Check if required packages are installed
if [ ! -d "node_modules/googleapis" ]; then
    echo -e "${YELLOW}📦 Installing Google APIs...${NC}"
    npm install googleapis node-cron
fi

# Parse arguments
BACKUP_TYPE="full"
CLEANUP="true"
VERBOSE="false"

show_help() {
    echo "Usage: $0 [options]"
    echo ""
    echo "Options:"
    echo "  --users-only     Backup only users collection"
    echo "  --important-only Backup only important collections"
    echo "  --no-cleanup     Don't cleanup old backups"
    echo "  --list           List existing backups in Google Drive"
    echo "  --test           Run a test backup"
    echo "  --verbose        Show verbose output"
    echo "  --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                    # Full backup with cleanup"
    echo "  $0 --users-only       # Backup only users collection"
    echo "  $0 --list             # List existing backups"
    echo "  $0 --test             # Test backup functionality"
}

while [[ $# -gt 0 ]]; do
    case $1 in
        --users-only)
            BACKUP_TYPE="users"
            shift
            ;;
        --important-only)
            BACKUP_TYPE="important"
            shift
            ;;
        --no-cleanup)
            CLEANUP="false"
            shift
            ;;
        --list)
            BACKUP_TYPE="list"
            shift
            ;;
        --test)
            BACKUP_TYPE="test"
            shift
            ;;
        --verbose)
            VERBOSE="true"
            shift
            ;;
        --help)
            show_help
            exit 0
            ;;
        *)
            echo -e "${RED}❌ Unknown option: $1${NC}"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# Check if backup script exists
BACKUP_SCRIPT="scripts/backup-to-gdrive.js"
if [ ! -f "$BACKUP_SCRIPT" ]; then
    echo -e "${RED}❌ Backup script not found: $BACKUP_SCRIPT${NC}"
    exit 1
fi

# Check if Google API key exists
API_KEY_FILE="scripts/all-backup-db-mylot-502c68b88370.json"
if [ ! -f "$API_KEY_FILE" ]; then
    echo -e "${RED}❌ Google API key file not found: $API_KEY_FILE${NC}"
    echo -e "${YELLOW}Please make sure the API key file is in the correct location${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Google API key file found${NC}"

# Check if mongodump is available
if ! command -v mongodump &> /dev/null; then
    echo -e "${YELLOW}⚠️  mongodump not found in PATH${NC}"
    echo -e "${YELLOW}Please install MongoDB tools or ensure they are in your PATH${NC}"
    
    # Try to find mongodump in common locations
    COMMON_PATHS=(
        "/usr/bin/mongodump"
        "/usr/local/bin/mongodump"
        "/opt/homebrew/bin/mongodump"
        "$HOME/.local/bin/mongodump"
    )
    
    for path in "${COMMON_PATHS[@]}"; do
        if [ -f "$path" ]; then
            echo -e "${GREEN}✅ Found mongodump at: $path${NC}"
            export PATH="$(dirname $path):$PATH"
            break
        fi
    done
    
    # Final check
    if ! command -v mongodump &> /dev/null; then
        echo -e "${RED}❌ mongodump is required but not found${NC}"
        echo -e "${YELLOW}Install with: apt-get install mongodb-tools (Ubuntu/Debian)${NC}"
        echo -e "${YELLOW}            : brew install mongodb/brew/mongodb-database-tools (macOS)${NC}"
        exit 1
    fi
fi

echo -e "${GREEN}✅ mongodump found: $(mongodump --version | head -1)${NC}"

# Create log file
LOG_DIR="logs"
mkdir -p "$LOG_DIR"
LOG_FILE="$LOG_DIR/backup-$(date +%Y%m%d-%H%M%S).log"

echo -e "${BLUE}📝 Log file: $LOG_FILE${NC}"

# Function to run command with logging
run_with_log() {
    local cmd="$1"
    echo -e "${BLUE}🔄 Running: $cmd${NC}"
    
    if [ "$VERBOSE" = "true" ]; then
        eval "$cmd" 2>&1 | tee -a "$LOG_FILE"
    else
        eval "$cmd" >> "$LOG_FILE" 2>&1
    fi
    
    local exit_code=${PIPESTATUS[0]}
    
    if [ $exit_code -eq 0 ]; then
        echo -e "${GREEN}✅ Command completed successfully${NC}"
    else
        echo -e "${RED}❌ Command failed with exit code: $exit_code${NC}"
        echo -e "${YELLOW}Check log file for details: $LOG_FILE${NC}"
        return $exit_code
    fi
}

# Main backup execution
echo -e "${BLUE}🔄 Starting backup process...${NC}"
echo "$(date): Starting backup type: $BACKUP_TYPE" >> "$LOG_FILE"

case "$BACKUP_TYPE" in
    "list")
        run_with_log "node $BACKUP_SCRIPT --list"
        ;;
        
    "users")
        if [ "$CLEANUP" = "false" ]; then
            run_with_log "node $BACKUP_SCRIPT --users-only --no-cleanup"
        else
            run_with_log "node $BACKUP_SCRIPT --users-only"
        fi
        ;;
        
    "important")
        if [ "$CLEANUP" = "false" ]; then
            run_with_log "node $BACKUP_SCRIPT --important-only --no-cleanup"
        else
            run_with_log "node $BACKUP_SCRIPT --important-only"
        fi
        ;;
        
    "test")
        echo -e "${YELLOW}🧪 Running test backup...${NC}"
        run_with_log "node scripts/auto-backup-gdrive.js --test"
        ;;
        
    "full")
        if [ "$CLEANUP" = "false" ]; then
            run_with_log "node $BACKUP_SCRIPT --no-cleanup"
        else
            run_with_log "node $BACKUP_SCRIPT"
        fi
        ;;
        
    *)
        echo -e "${RED}❌ Unknown backup type: $BACKUP_TYPE${NC}"
        exit 1
        ;;
esac

BACKUP_EXIT_CODE=$?

# Summary
echo ""
echo -e "${BLUE}📊 Backup Summary${NC}"
echo "=================="
echo "$(date): Backup completed" >> "$LOG_FILE"

if [ $BACKUP_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}✅ Backup completed successfully${NC}"
    echo "Result: SUCCESS" >> "$LOG_FILE"
else
    echo -e "${RED}❌ Backup failed${NC}"
    echo "Result: FAILED" >> "$LOG_FILE"
    echo -e "${YELLOW}📝 Check the log file for details: $LOG_FILE${NC}"
fi

echo -e "${BLUE}📅 Date: $(date)${NC}"
echo -e "${BLUE}📁 Log: $LOG_FILE${NC}"
echo -e "${BLUE}🏷️  Type: $BACKUP_TYPE${NC}"

# Show recent log entries if backup failed
if [ $BACKUP_EXIT_CODE -ne 0 ] && [ "$VERBOSE" != "true" ]; then
    echo ""
    echo -e "${YELLOW}📄 Last 20 lines from log:${NC}"
    echo "-----------------------------------"
    tail -20 "$LOG_FILE"
fi

echo ""
echo -e "${GREEN}✅ Backup script completed${NC}"

exit $BACKUP_EXIT_CODE