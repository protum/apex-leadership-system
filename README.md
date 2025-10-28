# Apex Leadership System

> AI-powered leadership development platform for leaders in Uganda

An innovative leadership development application that combines world-class leadership principles with AI-powered insights, specifically tailored for the Ugandan business context.

## Features

### Core Modules

- **Hiring Hub** - Master the "Who" method for hiring A-Players
  - AI-generated interview questions
  - Scorecard creation and review
  - Interview practice with feedback

- **Priorities Planner** - Strategic priority management using Power Score methodology
  - Task tracking (To Do, In Progress, Done)
  - AI-powered brainstorming questions

- **CEO Self-Assessment** - Leadership competency evaluation
  - 4 key behaviors assessment
  - AI-powered feedback and coaching

- **Financials Hub** - Financial health analysis based on "Simple Numbers" principles
  - Revenue, cost, and profit analysis
  - Direct Labor Efficiency Ratio (DLER) calculations
  - Cash flow analysis (4 Forces framework)

- **KPI Tracker** - Performance metrics management
  - Custom KPI tracking
  - AI-suggested KPIs

- **Relationship Builder** - Stakeholder mapping and management

### Additional Features

- Gamification system with achievements and levels
- Responsive design (mobile & desktop)
- Offline data persistence via LocalStorage
- Error boundaries for graceful error handling

## Tech Stack

- **Frontend**: React 19.1.1 + TypeScript 5.8.2
- **Build Tool**: Vite 6.2.0
- **AI Integration**: Google Gemini 2.5-flash
- **Validation**: Zod for runtime type checking
- **Testing**: Vitest + React Testing Library
- **Linting**: ESLint + Prettier

## Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd apex-leadership-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Gemini API key:

```
GEMINI_API_KEY=your_actual_api_key_here
```

### 4. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Available Scripts

| Script                  | Description                   |
| ----------------------- | ----------------------------- |
| `npm run dev`           | Start development server      |
| `npm run build`         | Build for production          |
| `npm run preview`       | Preview production build      |
| `npm test`              | Run tests in watch mode       |
| `npm run test:ui`       | Run tests with UI             |
| `npm run test:coverage` | Generate test coverage report |
| `npm run lint`          | Lint code                     |
| `npm run lint:fix`      | Lint and auto-fix issues      |
| `npm run format`        | Format code with Prettier     |
| `npm run format:check`  | Check code formatting         |

## Project Structure

```
apex-leadership-system/
├── components/          # React components
│   ├── Dashboard.tsx
│   ├── HiringHub.tsx
│   ├── ErrorBoundary.tsx
│   └── ...
├── context/            # React Context providers
│   └── GamificationContext.tsx
├── services/           # API services
│   └── geminiService.ts
├── utils/             # Utility functions
│   ├── validation.ts
│   └── env.ts
├── types.ts           # TypeScript type definitions
├── constants.tsx      # Constants and config
├── App.tsx            # Main app component
├── index.tsx          # App entry point
└── vite.config.ts     # Vite configuration
```

## Development Guidelines

### Code Style

This project uses ESLint and Prettier for code consistency:

```bash
# Format code
npm run format

# Check for linting errors
npm run lint

# Auto-fix linting issues
npm run lint:fix
```

### TypeScript

The project uses TypeScript in strict mode. Key configurations:

- `strict: true`
- `noImplicitAny: true`
- `strictNullChecks: true`
- All additional strict checks enabled

### Testing

Write tests for:

- Utility functions
- React components (critical paths)
- API service functions

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests with UI
npm run test:ui
```

### Input Validation

All user inputs are validated using the utilities in `utils/validation.ts`:

```typescript
import { validateInput, validateStringArray, validateNumber } from './utils/validation';

// Validate a string
const name = validateInput(userInput, 100, 'Name');

// Validate an array
const items = validateStringArray(userItems, 200, 1, 10, 'Items');

// Validate a number
const value = validateNumber(userValue, 0, 1000, 'Value');
```

### API Response Validation

All API responses are validated with Zod schemas:

```typescript
import { parseAndValidate, StringArraySchema } from './utils/validation';

const data = parseAndValidate(jsonString, StringArraySchema);
```

## Security Best Practices

1. **Environment Variables**: Never commit `.env.local` or API keys
2. **Input Validation**: All user inputs are sanitized and validated
3. **Error Handling**: Errors are caught and logged, never exposing sensitive data
4. **LocalStorage**: Handles quota errors gracefully
5. **XSS Protection**: React's built-in escaping + input sanitization

## Performance Optimizations

- Code splitting with React.lazy()
- Memoization with React.memo, useCallback, useMemo
- Debouncing on expensive operations
- Lazy loading of page components

## Error Handling

The app includes:

- Global Error Boundary component
- Try-catch blocks around API calls
- LocalStorage quota error handling
- Proper timeout cleanup

## Troubleshooting

### "API Key not configured" error

Make sure you've created `.env.local` with your Gemini API key:

```bash
GEMINI_API_KEY=your_key_here
```

Then restart the dev server.

### LocalStorage quota exceeded

Clear your browser's LocalStorage:

```javascript
localStorage.clear();
```

### Build errors

Try clearing node_modules and reinstalling:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Commit Message Format

Follow conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

## License

[License information to be added]

## Acknowledgments

Based on the leadership principles from:

- "Who: The A Method for Hiring" by Geoff Smart
- "Simple Numbers, Straight Talk, Big Profits!" by Gregory Crabtree
- "Power Score" methodology

## Support

For issues, questions, or suggestions:

- Open an issue on GitHub
- Contact: [Contact information to be added]

---

Built with ❤️ for leaders in Uganda
