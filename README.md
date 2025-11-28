# Gift List App

A modern web application for creating and sharing gift lists. Share your wishlist with friends and family, and let them claim gifts directly.

## Features

- ✅ Create and manage gift lists
- ✅ Share lists with unique URLs
- ✅ Auto-fill product information from links
- ✅ Claim/unclaim gifts
- ✅ User authentication
- ✅ Price sorting
- ✅ Modern SaaS-style UI

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
.
├── app/              # Next.js app directory
│   ├── admin/       # Admin panel (protected)
│   ├── login/       # Login page
│   ├── signup/      # Signup page
│   ├── list/        # Shared list pages
│   └── layout.tsx   # Root layout
├── components/      # React components
├── lib/             # Utility functions
└── types/           # TypeScript types
```

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **localStorage** - Client-side storage (development)

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

**Quick Deploy:**
1. Push code to GitHub
2. Deploy to [Vercel](https://vercel.com) (recommended)
3. Your app is live!

## Important Notes

⚠️ **Current Setup**: This app uses localStorage for data storage, which means:
- Data is stored in the user's browser only
- Not suitable for production with multiple users
- For production, you'll need to add a database

See DEPLOYMENT.md for production considerations.

## License

MIT
