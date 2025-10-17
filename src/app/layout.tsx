import TitleBar from '../components/TitleBar';
import Navigation from '../components/Navigation';
import './globals.css';
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="h-screen bg-background  bg-gradient-to-br from-secondary-50 to-primary-100 overflow-hidden text-gray-900 z-0">
          <TitleBar />
          <header className="flex justify-end items-center p-4 gap-4 h-16">
            <SignedOut>
              <SignInButton />
              <SignUpButton>
                <button className="bg-[#6c47ff] text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer">
                  Sign Up
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </header>
          <Navigation>
            {/* Main content area */}
            <main className="absolute self-start w-[90vw] justify-center p-4 left-20 z-5">{children}</main>
          </Navigation>
        </body>
      </html>
    </ClerkProvider>
  );
}

export const metadata = {
  title: 'Next.js Navigation App',
  description: 'A Next.js app with a collapsible sidebar',
};