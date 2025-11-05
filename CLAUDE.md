# AI Life Coach - Claude Code Documentation

## Project Overview

This is an AI-powered life coaching platform built with Next.js 14, providing personalized guidance across 5 specialized scenarios. The application uses Google Gemini AI for chat responses and mood analysis, with client-side data persistence using localStorage.

### Key Features
- **5 AI Coaching Scenarios**: General, Career, Emotional, Goal-setting, Habit formation
- **Streaming AI Responses**: Real-time chat with Google Gemini API
- **Mood Analysis**: 8-dimensional emotion tracking with visual charts
- **Data Persistence**: localStorage-based conversation and mood history
- **Responsive Design**: Tailwind CSS with mobile-first approach
- **No Authentication**: Simplified approach using only localStorage

## Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **AI Integration**: Google Gemini API (gemini-2.0-flash model)
- **Data Storage**: Browser localStorage
- **Development**: ESLint, TypeScript strict mode

## Project Structure

```
ai-life-coach/
├── app/
│   ├── api/
│   │   ├── chat/route.ts           # Streaming chat API
│   │   └── mood-analysis/route.ts  # Mood analysis API
│   ├── globals.css                 # Global styles
│   ├── layout.tsx                  # Root layout with metadata
│   └── page.tsx                    # Home page
├── components/
│   ├── ChatInterface.tsx           # Main chat interface
│   ├── MessageInput.tsx            # Message input component
│   ├── MessageItem.tsx             # Individual message display
│   ├── MessageList.tsx             # Message list container
│   ├── MoodChart.tsx               # Mood visualization charts
│   ├── MoodSidebar.tsx             # Mood analysis sidebar
│   └── ScenarioSelector.tsx        # Scenario switching component
├── lib/
│   ├── prompts.ts                  # AI prompt templates
│   ├── storage.ts                  # localStorage utilities
│   └── utils.ts                    # General utilities
├── types/
│   └── index.ts                    # TypeScript type definitions
├── package.json                    # Dependencies and scripts
├── tailwind.config.js             # Tailwind configuration
├── tsconfig.json                   # TypeScript configuration
└── README.md                       # Comprehensive project docs
```

## Key Components & Architecture

### 1. Core Types (`types/index.ts`)
- **Message**: Chat message structure with mood analysis
- **Conversation**: Session-based conversation storage
- **ScenarioType**: 5 coaching scenarios (general, career, emotional, goal, habit)
- **MoodAnalysis**: 8-dimensional emotion analysis
- **MoodDimension**: happiness, sadness, anxiety, anger, stress, confidence, energy, motivation

### 2. AI Integration

#### Chat API (`app/api/chat/route.ts`)
- Streaming responses using Server-Sent Events
- Google Gemini gemini-2.0-flash model
- Scenario-specific prompt engineering
- Error handling and timeout management

#### Mood Analysis API (`app/api/mood-analysis/route.ts`)
- Analyzes user messages for emotional content
- Returns 8-dimensional mood scores (0-100)
- Includes dominant mood and summary text
- Stores analysis linked to specific messages

### 3. Data Management (`lib/storage.ts`)
- **Conversations**: Save/load chat sessions by scenario
- **Mood Analysis**: Historical emotion tracking
- **Session Management**: Current conversation state
- **Statistics**: Mood trends and averages
- All data persists in browser localStorage

### 4. UI Components

#### ChatInterface (`components/ChatInterface.tsx`)
- Main application container
- Manages conversation state and scenario switching
- Integrates mood analysis workflow
- Handles streaming message updates

#### MoodSidebar (`components/MoodSidebar.tsx`)
- Toggleable emotion analysis panel
- Time range filtering (week/month/all)
- Chart type selection (line/radar/bar)
- Historical mood records display

#### MoodChart (`components/MoodChart.tsx`)
- Custom SVG-based charts (no external chart library)
- Line chart: emotion trends over time
- Radar chart: current emotional state overview
- Bar chart: latest emotion breakdown

## Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Environment Setup

### Required Environment Variables
```bash
GEMINI_API_KEY=your_google_gemini_api_key_here
```

Add this to `.env.local` file in the project root.

### API Key Setup
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add to `.env.local` as shown above

## Development Workflow

### Adding New Scenarios
1. Update `ScenarioType` in `types/index.ts`
2. Add scenario config to `SCENARIOS` array
3. Create prompt template in `lib/prompts.ts`
4. Update scenario selector UI

### Modifying Mood Analysis
1. Adjust dimensions in `MoodDimension` type
2. Update analysis prompt in `mood-analysis/route.ts`
3. Modify chart components for new dimensions
4. Update storage functions for new data structure

### Styling Guidelines
- Uses Tailwind CSS utility classes
- Color scheme: Blue/purple gradient theme
- Responsive design with mobile-first approach
- Custom CSS variables for dynamic colors

## Known Issues & Debugging

### Common Errors
1. **Gemini API 404**: Ensure using `gemini-2.0-flash` model name
2. **localStorage Issues**: Check browser storage limits and permissions
3. **Streaming Timeouts**: Adjust timeout settings in chat API
4. **JSX Syntax Errors**: Verify proper JSX formatting in components

### Debugging Tips
- Check browser console for client-side errors
- Monitor Network tab for API request/response issues
- Use React DevTools for component state inspection
- Check localStorage in Browser DevTools for data persistence

## Testing Strategy

### Manual Testing
- Test all 5 scenarios with different message types
- Verify mood analysis accuracy and storage
- Check responsive design on different screen sizes
- Test conversation persistence across browser sessions

### Key Test Cases
1. Scenario switching preserves separate conversation histories
2. Mood analysis triggers after user messages (1-second delay)
3. Charts update correctly with new mood data
4. localStorage handles large conversation histories
5. Streaming responses work with slow network connections

## Performance Considerations

### Optimization Areas
- **Lazy Loading**: Consider lazy loading of mood chart components
- **Data Limits**: Implement conversation history limits
- **Chart Rendering**: Optimize SVG rendering for large datasets
- **Memory Management**: Clean up old conversations and mood data

### Current Limitations
- localStorage size limits (typically 5-10MB per domain)
- No data sync across devices
- Client-side only - no server-side persistence
- Single-user design (no multi-user support)

## Future Enhancements

### Planned Features
1. **Export Functionality**: Export conversations and mood data
2. **Advanced Analytics**: Mood pattern recognition and insights
3. **Customizable Scenarios**: User-defined coaching scenarios
4. **Voice Input**: Speech-to-text integration
5. **Progressive Web App**: Offline functionality

### Technical Improvements
1. **Database Integration**: Replace localStorage with proper database
2. **Authentication**: User accounts and data sync
3. **Real-time Updates**: WebSocket-based real-time features
4. **AI Model Switching**: Support for multiple AI providers
5. **Advanced Charts**: Interactive charts with zooming/filtering

## API Documentation

### Chat API Endpoint
```
POST /api/chat
Content-Type: application/json

{
  "message": "User message text",
  "scenario": "general" | "career" | "emotional" | "goal" | "habit",
  "sessionId": "unique_session_identifier"
}

Response: Server-Sent Events stream
data: {"type": "content", "content": "partial text"}
data: {"type": "done"}
data: {"type": "error", "error": "error message"}
```

### Mood Analysis API Endpoint
```
POST /api/mood-analysis
Content-Type: application/json

{
  "message": "User message to analyze",
  "scenario": "current_scenario",
  "sessionId": "session_id",
  "messageId": "message_id"
}

Response:
{
  "analysis": {
    "id": "unique_id",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "dimensions": {
      "happiness": 75,
      "sadness": 20,
      "anxiety": 30,
      "anger": 10,
      "stress": 40,
      "confidence": 80,
      "energy": 70,
      "motivation": 85
    },
    "dominantMood": "积极乐观",
    "summary": "用户表现出积极的态度和较高的动力水平"
  }
}
```

## Deployment

### Vercel Deployment (Recommended)
1. Connect GitHub repository to Vercel
2. Add `GEMINI_API_KEY` environment variable
3. Deploy automatically on push to main branch

### Manual Deployment
1. Run `npm run build`
2. Deploy `.next` folder contents to static hosting
3. Ensure environment variables are configured
4. Set up proper routing for Next.js App Router

## Troubleshooting

### Environment Issues
- Verify Node.js version compatibility (18+ recommended)
- Check package-lock.json for dependency conflicts
- Clear `.next` cache if build issues occur

### API Issues
- Validate Gemini API key permissions
- Check API usage limits and quotas
- Monitor API response times for timeout issues

### Storage Issues
- Check browser localStorage quota
- Implement data cleanup for large datasets
- Handle storage quota exceeded errors

## Contributing Guidelines

### Code Style
- Use TypeScript strict mode
- Follow ESLint configuration
- Use meaningful component and function names
- Add JSDoc comments for complex functions

### File Organization
- Components in `/components` directory
- Utilities in `/lib` directory
- Types in `/types` directory
- API routes in `/app/api` directory

### Commit Guidelines
- Use descriptive commit messages
- Group related changes in single commits
- Test changes before committing
- Update documentation for new features

---

**Last Updated**: 2024-11-05
**Claude Version**: This documentation is optimized for Claude Code usage
**Project Status**: Active Development