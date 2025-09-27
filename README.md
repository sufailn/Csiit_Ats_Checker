# ATS Checker.
A powerful Resume ATS (Applicant Tracking System) Checker built with Next.js 14, MongoDB, and AI-powered analysis.
## Features /

- 🎯 **ATS Score Analysis**: Get detailed scores on how well your resume matches job requirements.
- 📊 **Resume Analytics**: Comprehensive breakdown of resume performance metrics.
- 🔐 **User Authentication**: Secure login/signup system with NextAuth.js.
- 👑 **Admin Dashboard**: Advanced admin interface for managing users and analyzing data..
- 💾 **MongoDB Integration**: Cloud database with MongoDB Atlas.
- 🎨 **Modern UI**: Clean, responsive interface built with Tailwind CSS.

## Admin Credentials

- **Email**: `admin@ats-checker.com`
- **Password**: `admin123`

## Database Configuration  .

This application uses **MongoDB Atlas** for data storage
- **Connection**: MongoDB Atlas Cluster
- **Database**: `ats-checker`
- **Collections**: Users, Resumes, Sessions, Accounts

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB Atlas account .
- npm or yarn
-
### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
``

3. Set up environment variables in `.env`:

```env
DATABASE_URL="mongodb+srv://AtsChecker:Ats123@cluster0.5qoemdd.mongodb.net/ats-checker?retryWrites=true&w=majority&appName=Cluster0"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3001"
```

4. Generate Prisma client:

```bash
npx prisma generate
```

5. Push database schema:

```bash
npx prisma db push
`````

6. Seed the database:

```bash
npx tsx scripts/seed.ts
`````

7. Start the development server:

```bash
npm run dev
````

Open [http://localhost:3001](http://localhost:3001) to view the application..

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Database**: MongoDB Atlas with Prisma ORM
- **Authentication**: NextAuth.js v4
- **UI Components**: shadcn/ui + Tailwind CSS
- **TypeScript**: Full type safety
- **Icons**: Lucide React

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── admin/          # Admin dashboard
│   ├── auth/           # Authentication pages
│   ├── api/            # API routes
│   └── dashboard/      # User dashboard
├── components/         # Reusable UI components
├── lib/               # Utility libraries
└── scripts/           # Database seed scripts
```

## Admin Features

- **User Management**: View all registered users
- **Resume Analytics**: Analyze uploaded resumes and ATS scores  
- **Performance Metrics**: Track user engagement and success rates
- **Data Export**: Export user data to Excel
- **Search & Filter**: Find specific users quickly

## Development

To contribute to this project:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Deployment

The application can be deployed on Vercel, Netlify, or any Node.js hosting platform.

For MongoDB Atlas connection in production, ensure your IP is whitelisted and connection string is secure.

---

Built with ❤️ using Next.js and MongoDB Atlas
