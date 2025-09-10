#!/bin/bash

# EAS Build deployment script for GIST mobile app

echo "🚀 Starting EAS Build deployment..."

# Check if EAS CLI is installed
if ! command -v eas &> /dev/null; then
    echo "❌ EAS CLI is not installed. Installing..."
    npm install -g @expo/eas-cli
fi

# Check if logged in to EAS
if ! eas whoami &> /dev/null; then
    echo "❌ Not logged in to EAS. Please run 'eas login' first."
    exit 1
fi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to display usage
usage() {
    echo "Usage: $0 [platform] [profile]"
    echo "Platforms: android, ios, all"
    echo "Profiles: development, preview, production"
    echo ""
    echo "Examples:"
    echo "  $0 android production    # Build Android production"
    echo "  $0 ios preview          # Build iOS preview"
    echo "  $0 all production       # Build both platforms production"
    exit 1
}

# Check arguments
if [ $# -lt 2 ]; then
    usage
fi

PLATFORM=$1
PROFILE=$2

# Validate platform
if [[ "$PLATFORM" != "android" && "$PLATFORM" != "ios" && "$PLATFORM" != "all" ]]; then
    echo -e "${RED}❌ Invalid platform: $PLATFORM${NC}"
    usage
fi

# Validate profile
if [[ "$PROFILE" != "development" && "$PROFILE" != "preview" && "$PROFILE" != "production" ]]; then
    echo -e "${RED}❌ Invalid profile: $PROFILE${NC}"
    usage
fi

echo -e "${BLUE}📱 Building for platform: $PLATFORM${NC}"
echo -e "${BLUE}🔧 Using profile: $PROFILE${NC}"

# Build function
build_app() {
    local platform=$1
    echo -e "${YELLOW}🔨 Building $platform app...${NC}"

    if ! eas build --platform $platform --profile $PROFILE --non-interactive; then
        echo -e "${RED}❌ Build failed for $platform${NC}"
        return 1
    fi

    echo -e "${GREEN}✅ Build completed for $platform${NC}"
    return 0
}

# Submit function (for production builds)
submit_app() {
    local platform=$1
    echo -e "${YELLOW}📤 Submitting $platform app to stores...${NC}"

    if ! eas submit --platform $platform --profile $PROFILE --non-interactive; then
        echo -e "${RED}❌ Submit failed for $platform${NC}"
        return 1
    fi

    echo -e "${GREEN}✅ Submit completed for $platform${NC}"
    return 0
}

# Main build logic
if [ "$PLATFORM" = "all" ]; then
    echo -e "${BLUE}🔄 Building for both Android and iOS...${NC}"

    # Build Android
    if build_app android; then
        if [ "$PROFILE" = "production" ]; then
            submit_app android
        fi
    fi

    # Build iOS
    if build_app ios; then
        if [ "$PROFILE" = "production" ]; then
            submit_app ios
        fi
    fi

else
    # Build single platform
    if build_app $PLATFORM; then
        if [ "$PROFILE" = "production" ]; then
            submit_app $PLATFORM
        fi
    fi
fi

echo -e "${GREEN}🎉 Deployment process completed!${NC}"
echo -e "${BLUE}📋 Check your EAS dashboard for build status and download links.${NC}"