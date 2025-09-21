# Next.js 15 Multi-Organization Starter

A modern, production-ready Next.js 15 starter template with comprehensive multi-organization support, Firebase authentication, and AI-powered features.

## 🚀 Features

- **Next.js 15** with Turbopack for blazing-fast development
- **Multi-Organization Architecture** with complete data isolation
- **Firebase Authentication** with magic link support
- **Role-based Access Control** (owner, admin, manager, member, viewer)
- **Shadcn/ui Components** with beautiful, accessible UI
- **TypeScript** with strict mode enabled
- **Testing Setup** with Jest and Playwright
- **Code Quality** with Biome (linting & formatting)
- **CI/CD** with GitHub Actions
- **Tailwind CSS** with custom configuration

## 🏗️ Architecture

### Authentication & Authorization
- Firebase authentication with service worker sync
- Server-side authentication handling
- Protected routes with automatic redirects

### State Management
- React Context for user and organization state
- Real-time auth state synchronization
- Comprehensive error handling

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS + Shadcn/ui
- **Authentication**: Firebase Auth
- **Database**: Firestore (ready for organization-scoped data)
- **TypeScript**: Full type safety
- **Testing**: Jest + Testing Library + Playwright
- **Linting**: Biome
- **Package Manager**: pnpm

## 📦 Getting Started

### Prerequisites

- Node.js ≥20.0.0
- pnpm ≥8.0.0

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd your-project-name
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.template .env.local
   ```

   Fill in your Firebase configuration:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
   NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
   # ... other Firebase config
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Visit [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

### Unit Tests (Jest)
```bash
pnpm test                 # Run unit tests
pnpm test -- --coverage  # Run with coverage
```

### E2E Tests (Playwright)
```bash
pnpm test:e2e            # Run e2e tests
```

## 🔧 Development

### Code Quality
```bash
pnpm lint                # Check code quality
pnpm format              # Format code
```

### Build
```bash
pnpm build               # Build for production
pnpm start               # Start production server
```

## 📁 Project Structure

```
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── (app)/          # Protected app routes
│   │   └── auth/           # Authentication pages
│   ├── components/         # Reusable components
│   │   └── ui/            # Shadcn/ui components
│   ├── context/           # React contexts
│   ├── hooks/             # Custom hooks
│   └── lib/               # Utilities and configs
│       └── firebase/      # Firebase configuration
├── tests/
│   └── e2e/              # Playwright tests
├── public/               # Static assets
└── docs/                 # Documentation
```

## 🔐 Firebase Setup

1. Create a new Firebase project
2. Enable Authentication with Email/Link provider
3. Create Firestore database
4. Set up security rules for organization-based access
5. Copy configuration to `.env.local`

## 🚀 Deployment

### Firebase App Hosting (Recommended)
1. Connect your repository to App Hosting
3. Deploy automatically on push

### Other Platforms
This project supports deployment on any platform that supports Node.js applications.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

MIT License - see [LICENSE](LICENSE) for details.

## 🆘 Support

- Check the [GitHub Issues](../../issues) for common problems
- Review the [CLAUDE.md](CLAUDE.md) for AI assistant guidance
- Consult the [Next.js Documentation](https://nextjs.org/docs)

## 🎯 Roadmap

- [ ] Add more authentication providers
- [ ] Create CLI for project scaffolding
- [ ] Add more UI component examples
