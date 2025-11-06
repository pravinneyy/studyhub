import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes"; // <-- Re-add the theme import

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StudyHub",
  description: "Your AI-powered study community.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      // --- ADD THIS BACK ---
      appearance={{
        baseTheme: dark, // Use the default dark theme as a base
        variables: {
          colorPrimary: "#3B82F6", // Your app's blue color
          colorBackground: "#111827", // A dark gray, close to your app
        },
        elements: {
          card: {
            backgroundColor: "#1F2937", // Dark card background
            border: "1px solid #374151",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
            // The gradient you wanted
            backgroundImage: "linear-gradient(to bottom, #374151, #1F2937)",
          },
          userButtonPopoverCard: {
            backgroundColor: "#1F2937",
            border: "1px solid #374151",
            // The gradient you wanted
            backgroundImage: "linear-gradient(to bottom, #374151, #1F2937)",
          },
          // --- FIX: This targets the white box ---
          userButtonPopoverActions: {
            backgroundColor: "transparent", // <-- ADDED THIS
          },
          // --- END FIX ---
          userButtonPopoverActionButton: {
            backgroundColor: "transparent", // <-- ADDED THIS to fix the white background
            color: "#E5E7EB", // Light text for "Manage account", "Sign out"
            "&:hover": {
              backgroundColor: "#374151", // Dark hover background
            },
          },
          userButtonPopoverActionButton__icon: {
            color: "#9CA3AF", // Lighter icon color
          },
          userButtonPopoverFooter: {
            backgroundColor: "transparent", // <-- UPDATED THIS
            color: "#9CA3AF", // "Secured by Clerk" text color
          },
          // --- END FIX ---
          headerTitle: {
            color: "#FFFFFF",
          },
          headerSubtitle: {
            color: "#D1D5DB",
          },
          bodyText: {
            color: "#D1D5DB",
          },
          formFieldLabel: {
            color: "#E5E7EB",
          },
          formFieldInput: {
            backgroundColor: "#374151",
            color: "#FFFFFF",
            borderColor: "#4B5563",
          },
          formButtonPrimary: {
            backgroundColor: "#3B82F6",
            "&:hover": {
              backgroundColor: "#2563EB",
            },
          },
          footerActionText: {
            color: "#D1D5DB",
          },
          footerActionLink: {
            color: "#60A5FA",
            "&:hover": {
              color: "#93C5FD",
            },
          },
          // --- FIX FOR SOCIAL BUTTONS ---
          // This makes the icons visible
          socialButtonsBlockButton: {
            backgroundColor: "#FFFFFF", // Give them a light background
            color: "#1F2937", // Use dark text
            "&:hover": {
              backgroundColor: "#E5E7EB", // A light hover
            },
          },
          dividerText: {
            color: "#9CA3AF",
          },
          dividerLine: {
            backgroundColor: "#4B5563",
          },
        },
      }}
      // --- END OF THEME ---
    >
      <html lang="en">
        <body className={inter.className}>{children}</body>
      </html>
    </ClerkProvider>
  );
}