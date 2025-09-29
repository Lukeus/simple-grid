# GitHub Copilot Instructions for Simple Grid

## Project Overview
This is a TypeScript React library for building Excel-like grid components with advanced features like cell editing, multi-selection, keyboard navigation, and clipboard operations.

## Development Guidelines

### Code Style & Standards
- **Language**: All new code should be written in TypeScript
- **Framework**: React with hooks and functional components
- **Styling**: SCSS with CSS modules pattern
- **Code Quality**: Maintain high quality - no shortcuts for speed
- **Architecture**: Follow existing repo architecture - don't change it

### Testing Strategy
- **Unit Tests**: Use Vitest for component and utility testing
- **E2E Tests**: Use Playwright for end-to-end testing
- **Coverage**: Maintain high test coverage
- **Quality Gates**: All lint issues must be fixed before deployment

### Key Features to Maintain
- Excel-like keyboard navigation (arrow keys, Ctrl+arrow for boundary jumping)
- Multi-cell selection with drag, Shift+Click, and keyboard
- Copy/paste/cut operations with Excel compatibility
- Cell editing with different data types
- Performance optimization for large datasets
- Accessibility compliance
- Cross-browser compatibility

### File Structure
```
src/
├── components/     # React components
├── hooks/         # Custom React hooks  
├── types/         # TypeScript type definitions
├── utils/         # Utility functions
└── styles/        # SCSS stylesheets
tests/
├── unit/          # Vitest unit tests
└── e2e/           # Playwright e2e tests
```

### Development Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run e2e tests
- `npm run lint` - Check code quality
- `npm run format` - Format code

### Deployment Rules
- **Never deploy without explicit confirmation**
- **Never deploy with lint errors**
- **All tests (unit + e2e) must pass**
- **Always run linting/formatting after building**

### Performance Considerations
- Grid should handle 10,000+ cells efficiently
- Virtualization for large datasets
- Optimized keyboard navigation
- Minimal re-renders during selection/editing

### Browser Support
- Chrome/Chromium (latest 2 versions)
- Firefox (latest 2 versions)  
- Safari (latest 2 versions)
- Edge (latest 2 versions)

### Accessibility Requirements
- Full keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Focus management
- ARIA attributes where appropriate

## When Contributing
1. Follow TypeScript strict mode
2. Add tests for new features
3. Update documentation
4. Ensure cross-browser compatibility
5. Maintain performance standards
6. Never compromise on code quality

## Common Patterns
- Use custom hooks for complex logic
- Implement proper error boundaries
- Use TypeScript interfaces for all data structures
- Follow React best practices (memo, callback, effect dependencies)
- Use CSS modules for styling isolation